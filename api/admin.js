import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { get, list } from '@vercel/blob';

const TYPES = {
  contact: 'Contact enquiry',
  partnership: 'Partnership enquiry',
  brief: 'Partnership brief',
};

const PLURAL_TYPES = {
  contact: 'Contact enquiries',
  partnership: 'Partnership enquiries',
  brief: 'Partnership briefs',
};

const DETAIL_LABELS = [
  ['name', 'Name'],
  ['email', 'Email address'],
  ['phone', 'Phone number'],
  ['organisation', 'Organisation'],
  ['pillar', 'Area of interest'],
  ['budget', 'Indicative budget'],
  ['location', 'Preferred location'],
];

const SESSION_COOKIE = 'progrow_admin';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function h(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSecret() {
  return process.env.PROGROW_SESSION_SECRET || process.env.BLOB_READ_WRITE_TOKEN || '';
}

function getAdminAccount() {
  const username = process.env.PROGROW_ADMIN_USERNAME || 'progrow.admin';
  const hash = process.env.PROGROW_ADMIN_HASH || '';
  return { username, hash };
}

function signValue(payload, secret) {
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}

function timingEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

function verifySession(req, account) {
  const secret = getSecret();
  if (!secret || !account.hash) return null;
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!timingEqual(sig, signValue(encoded, secret))) return null;
  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    const hashTag = crypto.createHash('sha256').update(account.hash).digest('hex').slice(0, 16);
    if (!data || data.u !== account.username || data.h !== hashTag || typeof data.exp !== 'number' || Date.now() > data.exp) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function makeSessionCookie(account, isSecure) {
  const secret = getSecret();
  const hashTag = crypto.createHash('sha256').update(account.hash).digest('hex').slice(0, 16);
  const payload = Buffer.from(JSON.stringify({
    u: account.username,
    h: hashTag,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
  })).toString('base64url');
  const token = `${payload}.${signValue(payload, secret)}`;
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/admin; HttpOnly; SameSite=Strict${isSecure ? '; Secure' : ''}`;
}

function clearSessionCookie(isSecure) {
  return `${SESSION_COOKIE}=; Path=/admin; Max-Age=0; HttpOnly; SameSite=Strict${isSecure ? '; Secure' : ''}`;
}

function makeCsrfToken(sessionTag) {
  const secret = getSecret();
  const ts = String(Date.now());
  const nonce = crypto.randomBytes(16).toString('hex');
  const body = `${ts}.${nonce}.${sessionTag}`;
  const sig = signValue(body, secret);
  return `${ts}.${nonce}.${sig}`;
}

function verifyCsrfToken(token, sessionTag) {
  const secret = getSecret();
  if (!secret || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [ts, nonce, sig] = parts;
  if (!/^\d+$/.test(ts) || !/^[a-f0-9]{32}$/.test(nonce)) return false;
  const age = Date.now() - Number(ts);
  if (age < 0 || age > SESSION_TTL_MS) return false;
  const expected = signValue(`${ts}.${nonce}.${sessionTag}`, secret);
  return timingEqual(sig, expected);
}

function parseFormBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    return Object.fromEntries(new URLSearchParams(req.body));
  }
  return {};
}

function receivedDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
  return `${formatted} IST`;
}

async function readBlobRecord(pathname) {
  const result = await get(pathname, { access: 'private', useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const text = await new Response(result.stream).text();
  const record = JSON.parse(text);
  if (!record || typeof record !== 'object' || !record.details || typeof record.kind !== 'string' || typeof record.reference !== 'string' || typeof record.receivedUtc !== 'string') {
    return null;
  }
  return record;
}

async function loadAllEnquiries() {
  const listed = await list({ prefix: 'inquiries/', limit: 1000 });
  const records = [];
  let hasUnreadable = false;

  const blobs = listed.blobs.filter((b) => /^inquiries\/([a-f0-9]{32})\.json$/.test(b.pathname));
  const settled = await Promise.allSettled(
    blobs.map(async (b) => {
      const idMatch = b.pathname.match(/^inquiries\/([a-f0-9]{32})\.json$/);
      const record = await readBlobRecord(b.pathname);
      if (!record || !TYPES[record.kind]) return null;
      return { id: idMatch[1], record };
    })
  );

  for (const item of settled) {
    if (item.status === 'fulfilled' && item.value) {
      records.push(item.value);
    } else {
      hasUnreadable = true;
    }
  }
  return { records, hasUnreadable };
}

function renderPage({ signedIn, csrf, error, detailRequested, detail, counts, rows, query, kindFilter, page, pages, resultCount, hasUnreadable }) {
  const title = signedIn ? 'Enquiry inbox' : 'Administrator sign-in';
  const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);

  let bodyHtml = '';
  if (!signedIn) {
    bodyHtml = `
  <div class="signin"><section class="signin-card">
    <p class="eyebrow">Foundation team</p>
    <h1>Sign in</h1><p>Access the Foundation’s enquiry inbox.</p>
    ${error ? `<p class="error" role="alert">${h(error)}</p>` : ''}
    <form method="post" action="/admin/">
      <input type="hidden" name="csrf" value="${h(csrf)}">
      <label>Username<input name="username" autocomplete="username" maxlength="120" required autocapitalize="none" spellcheck="false"></label>
      <label>Password<input type="password" name="password" autocomplete="current-password" maxlength="512" required></label>
      <button type="submit" name="action" value="login" class="primary">Sign in</button>
    </form>
  </section></div>`;
  } else if (detailRequested) {
    let detailHtml = '';
    if (detail) {
      const fields = detail.details || {};
      const dlItems = DETAIL_LABELS
        .filter(([k]) => fields[k] !== undefined && fields[k] !== '')
        .map(([k, lbl]) => `<div><dt>${h(lbl)}</dt><dd>${h(fields[k])}</dd></div>`)
        .join('');
      detailHtml = `
      <article class="detail">
        <p class="eyebrow">${h(TYPES[detail.kind] || 'Enquiry')}</p>
        <h1>${h(fields.subject || fields.pillar || 'Enquiry details')}</h1>
        <p class="ref">${h(detail.reference)}</p>
        <dl class="details-grid">
          <div><dt>Received</dt><dd>${h(receivedDate(detail.receivedUtc))}</dd></div>
          ${dlItems}
          <div><dt>Sent to</dt><dd>${h(detail.recipient || 'connect@progrowfoundation.com')}</dd></div>
        </dl>
        ${fields.message ? `<h2>Message</h2><p class="message">${h(fields.message)}</p>` : ''}
      </article>`;
    } else {
      detailHtml = `<section class="detail"><h1>Enquiry unavailable</h1><p>This reference could not be found in the inbox.</p></section>`;
    }
    bodyHtml = `
    ${error ? `<p class="error" role="alert">${h(error)}</p>` : ''}
    <a href="/admin/" class="back">← Back to inbox</a>
    ${detailHtml}`;
  } else {
    const statCards = Object.entries(PLURAL_TYPES)
      .map(([k, lbl]) => `<div class="stat"><span>${h(lbl)}</span><strong>${counts[k] || 0}</strong></div>`)
      .join('');
    const kindOptions = Object.entries(TYPES)
      .map(([k, lbl]) => `<option value="${h(k)}" ${kindFilter === k ? 'selected' : ''}>${h(lbl)}</option>`)
      .join('');
    const tableContent = rows.length
      ? `<table class="request-table"><caption class="sr-only">Enquiries, newest first</caption>
        <thead><tr><th scope="col">Received</th><th scope="col">From</th><th scope="col">Subject</th><th scope="col">Type</th></tr></thead>
        <tbody>${rows.map((row) => `<tr>
          <td data-label="Received"><time datetime="${h(row.received)}">${h(receivedDate(row.received))}</time></td>
          <td data-label="From"><span>${h(row.sender)}</span>${row.organisation ? `<small>${h(row.organisation)}</small>` : ''}</td>
          <td data-label="Subject"><a href="/admin/?id=${h(row.id)}">${h(row.subject)}</a><small class="ref">${h(row.reference)}</small></td>
          <td data-label="Type"><span class="kind">${h(TYPES[row.kind])}</span></td>
        </tr>`).join('')}</tbody>
      </table>`
      : `<p class="empty">${totalCount === 0 ? 'Your inbox is empty. New website enquiries will appear here.' : 'No enquiries match these filters.'}</p>`;

    const filterSuffix = `${query ? `&q=${encodeURIComponent(query)}` : ''}${kindFilter ? `&kind=${encodeURIComponent(kindFilter)}` : ''}`;
    const paginationHtml = pages > 1
      ? `<nav class="pagination" aria-label="Enquiry pages">
        ${page > 1 ? `<a href="/admin/?page=${page - 1}${filterSuffix}">Previous</a>` : ''}
        <span>Page ${page} of ${pages}</span>
        ${page < pages ? `<a href="/admin/?page=${page + 1}${filterSuffix}">Next</a>` : ''}
      </nav>`
      : '';

    bodyHtml = `
    ${error ? `<p class="error" role="alert">${h(error)}</p>` : ''}
    <div class="intro"><p class="eyebrow">Foundation team</p><h1>Enquiry inbox</h1><p>Review messages and partnership requests received through the website.</p></div>
    <section class="stats" aria-label="Enquiry totals">
      <div class="stat"><span>All enquiries</span><strong>${totalCount}</strong></div>
      ${statCards}
    </section>
    ${hasUnreadable ? '<p class="notice">An enquiry record could not be read. Check the private storage bucket.</p>' : ''}
    <form class="filters" method="get" action="/admin/">
      <label>Search enquiries<input name="q" type="search" placeholder="Name, email, organisation or reference" maxlength="200" value="${h(query)}"></label>
      <label>Enquiry type<select name="kind"><option value="">All types</option>${kindOptions}</select></label>
      <button class="primary" type="submit">Apply filters</button>
      ${query !== '' || kindFilter !== '' ? '<a class="secondary" href="/admin/">Clear filters</a>' : ''}
    </form>
    <div class="toolbar"><h2>${query !== '' || kindFilter !== '' ? 'Filtered enquiries' : 'Latest enquiries'}</h2><p>${resultCount} ${resultCount === 1 ? 'request' : 'requests'}</p></div>
    <div class="table-wrap">${tableContent}</div>
    ${paginationHtml}`;
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${h(title)} | ProGrow Foundation</title>
  <link rel="icon" href="/assets/progrow-favicon.png"><link rel="stylesheet" href="/admin/dashboard.css">
</head>
<body>
<header class="masthead">
  <a class="brand" href="/" aria-label="ProGrow Foundation home"><img src="/assets/progrow-logo.webp" alt="ProGrow Foundation" width="874" height="368"></a>
  <span class="admin-badge">Administration</span>
  ${signedIn ? `<form method="post" action="/admin/" class="signout"><input type="hidden" name="csrf" value="${h(csrf)}"><button type="submit" name="action" value="logout">Sign out</button></form>` : ''}
</header>
<main class="admin-shell">
${bodyHtml}
</main>
</body>
</html>`;
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, private');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
  );

  const isSecure = req.headers['x-forwarded-proto'] === 'https' || process.env.VERCEL === '1';
  const account = getAdminAccount();

  if (!account.hash || !getSecret() || !process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(503).send('The administrator inbox is temporarily unavailable. Check Vercel environment variables and Blob storage.');
    return;
  }

  let session = verifySession(req, account);
  let signedIn = Boolean(session);
  let sessionTag = session ? String(session.iat) : 'anon';
  let error = '';

  if (req.method === 'POST') {
    const body = parseFormBody(req);
    const csrfValid = verifyCsrfToken(body.csrf, sessionTag);
    if (!csrfValid) {
      res.status(403);
      error = 'Your form expired. Please try again.';
    } else if (body.action === 'login' && !signedIn) {
      const username = typeof body.username === 'string' ? body.username : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const normalizedHash = account.hash.replace(/^\$2y\$/, '$2a$');
      const passwordOk = password.length <= 512 && !password.includes('\0') && await bcrypt.compare(password, normalizedHash);
      if (passwordOk && timingEqual(account.username, username)) {
        res.setHeader('Set-Cookie', makeSessionCookie(account, isSecure));
        res.writeHead(303, { Location: '/admin/' });
        res.end();
        return;
      }
      res.status(401);
      error = 'The username or password is incorrect.';
    } else if (signedIn && body.action === 'logout') {
      res.setHeader('Set-Cookie', clearSessionCookie(isSecure));
      res.writeHead(303, { Location: '/admin/' });
      res.end();
      return;
    }
  } else if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, POST');
    res.status(405).end();
    return;
  }

  const reqUrl = new URL(req.url || '/admin/', 'https://progrow-foundation.vercel.app');
  const query = String(reqUrl.searchParams.get('q') || '').trim().slice(0, 200);
  const rawKind = String(reqUrl.searchParams.get('kind') || '');
  const kindFilter = TYPES[rawKind] ? rawKind : '';
  const idParam = reqUrl.searchParams.get('id');
  const detailRequested = idParam !== null;

  let detail = null;
  let hasUnreadable = false;
  const counts = { contact: 0, partnership: 0, brief: 0 };
  let rows = [];
  let resultCount = 0;
  let pages = 1;
  let page = 1;

  if (signedIn) {
    try {
      if (detailRequested) {
        if (/^[a-f0-9]{32}$/.test(idParam)) {
          detail = await readBlobRecord(`inquiries/${idParam}.json`);
        }
        if (!detail) res.status(404);
      } else {
        const loaded = await loadAllEnquiries();
        hasUnreadable = loaded.hasUnreadable;
        for (const { id, record } of loaded.records) {
          counts[record.kind]++;
          if (kindFilter && record.kind !== kindFilter) continue;
          const fields = record.details || {};
          const sender = fields.name || fields.email || 'Sender';
          const subject = fields.subject || fields.pillar || TYPES[record.kind];
          const searchable = [record.reference, sender, subject, fields.email || '', fields.organisation || ''].join(' ').toLowerCase();
          if (query && !searchable.includes(query.toLowerCase())) continue;
          rows.push({
            id,
            reference: record.reference,
            received: record.receivedUtc,
            kind: record.kind,
            sender,
            organisation: fields.organisation || '',
            subject,
          });
        }
        rows.sort((a, b) => b.received.localeCompare(a.received) || b.id.localeCompare(a.id));
        resultCount = rows.length;
        pages = Math.max(1, Math.ceil(resultCount / 20));
        const requestedPage = Number.parseInt(reqUrl.searchParams.get('page') || '1', 10);
        page = Math.min(pages, Math.max(1, Number.isFinite(requestedPage) ? requestedPage : 1));
        rows = rows.slice((page - 1) * 20, page * 20);
      }
    } catch (err) {
      console.error('ProGrow admin load error:', err?.message || err);
      res.status(503);
      error = 'Unable to read enquiries from storage right now.';
    }
  }

  const csrf = makeCsrfToken(sessionTag);
  const html = renderPage({
    signedIn,
    csrf,
    error,
    detailRequested,
    detail,
    counts,
    rows,
    query,
    kindFilter,
    page,
    pages,
    resultCount,
    hasUnreadable,
  });
  res.send(html);
}
