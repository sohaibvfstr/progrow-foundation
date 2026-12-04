import { get, put } from '@vercel/blob';

const LIMITS = {
  name: 120,
  email: 254,
  phone: 40,
  organisation: 180,
  desk: 20,
  subject: 180,
  pillar: 200,
  budget: 120,
  location: 180,
  message: 6000,
};

const REQUIRED_BY_KIND = {
  contact: ['name', 'email', 'desk', 'subject', 'message'],
  partnership: ['name', 'email', 'organisation', 'pillar'],
  brief: ['email', 'pillar'],
};

const DESKS = {
  general: 'connect@progrowfoundation.com',
  trustees: 'trustee@progrowfoundation.com',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function configuredEndpoint() {
  try {
    const url = new URL(process.env.PROGROW_INQUIRY_ENDPOINT || '');
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !url.pathname.endsWith('/api/inquiry.php')
    ) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

async function readStreamText(stream) {
  return await new Response(stream).text();
}

function sameDetails(a, b) {
  const keysA = Object.keys(a).sort();
  const keysB = Object.keys(b).sort();
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k, i) => k === keysB[i] && a[k] === b[k]);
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

  if (req.headers.origin) {
    try {
      if (new URL(req.headers.origin).host !== req.headers.host) {
        return fail(403, 'Please submit your details from the Foundation website.');
      }
    } catch {
      return fail(403, 'Please submit your details from the Foundation website.');
    }
  }

  if (String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase() !== 'application/json') {
    return fail(415, 'Please submit your details using the website form.');
  }

  const rawPayload = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? '');
  if (!rawPayload) {
    return fail(400, 'Your form could not be read. Refresh the page and try again.');
  }
  if (Buffer.byteLength(rawPayload) > 65536) {
    return fail(413, 'Please shorten your message and try again.');
  }

  // Optional relay mode if an external PHP endpoint is explicitly configured
  const endpoint = configuredEndpoint();
  if (endpoint && !req.headers['x-progrow-relay'] && endpoint.host !== req.headers.host) {
    try {
      const upstream = await fetch(endpoint, {
        method: 'POST',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-ProGrow-Relay': '1' },
        body: rawPayload,
        signal: AbortSignal.timeout(18000),
      });
      const result = await upstream.json();
      if ([200, 201].includes(upstream.status) && result?.ok === true && /^PG-[A-F0-9]{12}$/.test(result.reference)) {
        return res.status(upstream.status).json({ ok: true, reference: result.reference });
      }
      if (upstream.status >= 400 && upstream.status < 500 && typeof result?.error === 'string') {
        return fail(upstream.status, result.error);
      }
    } catch {
      return fail(503, 'We could not confirm your submission. Please try again with the same details.');
    }
  }

  // Native Vercel Blob inbox storage mode
  let input;
  try {
    input = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return fail(400, 'Your form could not be read. Refresh the page and try again.');
  }

  if (!input || typeof input !== 'object' || typeof input.requestId !== 'string' || !/^[a-f0-9]{32}$/.test(input.requestId)) {
    return fail(400, 'Your form could not be read. Refresh the page and try again.');
  }

  if (input.website) {
    return fail(422, 'Please check your form details and try again.');
  }

  const kind = input.kind;
  if (typeof kind !== 'string' || !Object.prototype.hasOwnProperty.call(REQUIRED_BY_KIND, kind)) {
    return fail(422, 'Choose a valid enquiry form.');
  }

  const fields = {};
  for (const [key, limit] of Object.entries(LIMITS)) {
    const rawValue = input[key] ?? '';
    if (typeof rawValue !== 'string') {
      return fail(422, `Check the ${key} field and try again.`);
    }
    const value = rawValue.replace(/\r\n|\r/g, '\n').trim();
    if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(value) || (key !== 'message' && /[\n\t]/.test(value))) {
      return fail(422, `Check the ${key} field and try again.`);
    }
    if ([...value].length > limit) {
      return fail(422, `Please shorten the ${key} field.`);
    }
    if (value !== '') {
      fields[key] = value;
    }
  }

  for (const requiredKey of REQUIRED_BY_KIND[kind]) {
    if (!fields[requiredKey]) {
      return fail(422, `Please complete the ${requiredKey} field.`);
    }
  }

  if (!EMAIL_REGEX.test(fields.email)) {
    return fail(422, 'Enter a valid email address.');
  }

  if (fields.phone && (!/^[0-9+().\-\s]+$/.test(fields.phone) || fields.phone.replace(/\D/g, '').length < 5)) {
    return fail(422, 'Enter a phone number including the area or country code, or leave it blank.');
  }

  const desk = kind === 'contact' ? fields.desk : 'general';
  if (!DESKS[desk]) {
    return fail(422, 'Choose a contact team from the list.');
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return fail(503, 'The enquiry service is temporarily unavailable. Please try again shortly.');
  }

  const id = input.requestId;
  const reference = 'PG-' + id.slice(0, 12).toUpperCase();
  const blobPath = `inquiries/${id}.json`;

  try {
    const existing = await get(blobPath, { access: 'private', useCache: false });
    if (existing && existing.statusCode === 200 && existing.stream) {
      const prev = JSON.parse(await readStreamText(existing.stream));
      if (!prev || prev.kind !== kind || !sameDetails(prev.details || {}, fields)) {
        return fail(409, 'These details have changed. Please start a new enquiry.');
      }
      return res.status(200).json({ ok: true, reference });
    }
  } catch {
    // Blob does not exist yet; proceed to create it.
  }

  const record = {
    reference,
    receivedUtc: new Date().toISOString(),
    kind,
    recipient: DESKS[desk],
    details: fields,
  };

  try {
    await put(blobPath, JSON.stringify(record, null, 2) + '\n', {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: 'application/json; charset=utf-8',
    });
    return res.status(201).json({ ok: true, reference });
  } catch (err) {
    console.error('ProGrow enquiry blob write failed:', err?.message || err);
    return fail(503, 'We could not confirm your submission. Please try again with the same details.');
  }
}
