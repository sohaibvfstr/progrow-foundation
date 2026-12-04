// The PHP endpoint owns the durable inbox and issues all receipt numbers.
function configuredEndpoint() {
  try {
    const url = new URL(process.env.PROGROW_INQUIRY_ENDPOINT || '');
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || !url.pathname.endsWith('/api/inquiry.php')) return null;
    return url;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const fail = (status, error) => res.status(status).json({ ok: false, error });

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return fail(405, 'Use the enquiry form to submit your details.');
  }
  const endpoint = configuredEndpoint();
  if (!endpoint || req.headers['x-progrow-relay'] || endpoint.host === req.headers.host) {
    return fail(503, 'The enquiry inbox is unavailable on this deployment. Please contact the Foundation through its Get in Touch page.');
  }
  if (req.headers.origin) {
    try {
      if (new URL(req.headers.origin).host !== req.headers.host) return fail(403, 'Please submit your details from the Foundation website.');
    } catch {
      return fail(403, 'Please submit your details from the Foundation website.');
    }
  }
  if (String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase() !== 'application/json') {
    return fail(415, 'Please submit your details using the website form.');
  }
  const payload = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
  if (!payload) return fail(400, 'Your form could not be read. Refresh the page and try again.');
  if (Buffer.byteLength(payload) > 65536) return fail(413, 'Please shorten your message and try again.');

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-ProGrow-Relay': '1' },
      body: payload,
      signal: AbortSignal.timeout(18000),
    });
    const result = await upstream.json();
    if ([200, 201].includes(upstream.status) && result?.ok === true && /^PG-[A-F0-9]{12}$/.test(result.reference)) {
      return res.status(upstream.status).json({ ok: true, reference: result.reference });
    }
    if (upstream.status >= 400 && upstream.status < 500 && typeof result?.error === 'string') {
      if (upstream.status === 429) {
        const retryAfter = upstream.headers.get('retry-after');
        if (/^\d+$/.test(retryAfter || '')) res.setHeader('Retry-After', retryAfter);
      }
      return fail(upstream.status, result.error);
    }
  } catch {
    // Preserve the visitor’s fields and request ID so an uncertain delivery can be safely retried.
  }
  return fail(503, 'We could not confirm your submission. Please try again with the same details.');
}
