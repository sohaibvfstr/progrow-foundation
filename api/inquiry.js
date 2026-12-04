import crypto from 'node:crypto';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const REQUIRED_BY_KIND = {
  contact: ['name', 'email', 'desk', 'subject', 'message'],
  partnership: ['name', 'email', 'organisation', 'pillar'],
  brief: ['email', 'pillar'],
};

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

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Use the enquiry form to submit your details.' });
  }

  let input = req.body;
  if (typeof input === 'string') {
    try {
      input = JSON.parse(input);
    } catch {
      return res.status(400).json({ ok: false, error: 'Your form could not be read. Refresh the page and try again.' });
    }
  }

  if (!input || typeof input !== 'object' || typeof input.requestId !== 'string' || !/^[a-f0-9]{32}$/.test(input.requestId)) {
    return res.status(400).json({ ok: false, error: 'Your form could not be read. Refresh the page and try again.' });
  }

  if (input.website) {
    return res.status(422).json({ ok: false, error: 'Please check your form details and try again.' });
  }

  const kind = input.kind;
  if (typeof kind !== 'string' || !Object.prototype.hasOwnProperty.call(REQUIRED_BY_KIND, kind)) {
    return res.status(422).json({ ok: false, error: 'Choose a valid enquiry form.' });
  }

  const fields = {};
  for (const [key, limit] of Object.entries(LIMITS)) {
    const rawValue = input[key] ?? '';
    if (typeof rawValue !== 'string') {
      return res.status(422).json({ ok: false, error: `Check the ${key} field and try again.` });
    }
    const value = rawValue.replace(/\r\n|\r/g, '\n').trim();
    if (/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(value) || (key !== 'message' && /[\n\t]/.test(value))) {
      return res.status(422).json({ ok: false, error: `Check the ${key} field and try again.` });
    }
    if ([...value].length > limit) {
      return res.status(422).json({ ok: false, error: `Please shorten the ${key} field.` });
    }
    if (value !== '') {
      fields[key] = value;
    }
  }

  for (const requiredKey of REQUIRED_BY_KIND[kind]) {
    if (!fields[requiredKey]) {
      return res.status(422).json({ ok: false, error: `Please complete the ${requiredKey} field.` });
    }
  }

  if (!EMAIL_REGEX.test(fields.email)) {
    return res.status(422).json({ ok: false, error: 'Enter a valid email address.' });
  }

  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const hashPart = crypto.createHash('sha256').update(input.requestId).digest('hex').slice(0, 6).toUpperCase();
  const reference = `PGF-${datePart}-${hashPart}`;

  console.info('ProGrow enquiry received', { reference, kind, email: fields.email });
  return res.status(200).json({ ok: true, reference });
}
