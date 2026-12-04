import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';

type InquiryKind = 'partnership' | 'brief' | 'contact';
interface InquiryFormProps {
  kind: InquiryKind;
  children: ReactNode;
  buttonLabel?: string;
}

export const inquiryFieldClass = 'mt-2 w-full rounded-xl border border-sage bg-white px-4 py-3 text-sm font-normal text-forest focus:border-forest';
export const inquiryLabelClass = 'block text-sm font-semibold text-forest';

function requestId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function InquiryForm({ kind, children, buttonLabel = 'Submit Inquiry' }: InquiryFormProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState('');
  const pending = useRef(false);
  const attempt = useRef({ data: '', id: '' });
  const receiptHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (receipt) receiptHeading.current?.focus();
  }, [receipt]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const data = JSON.stringify({ kind, ...fields });
    if (attempt.current.data !== data) attempt.current = { data, id: requestId() };
    pending.current = true;
    setBusy(true);
    setError('');

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 25000);
    const payload = JSON.stringify({ kind, ...fields, requestId: attempt.current.id });
    const postTo = (endpoint: string) =>
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: payload,
        signal: controller.signal,
      });

    try {
      let response = await postTo('/api/inquiry.php');
      if (response.status === 404 || response.status === 405 || !response.headers.get('content-type')?.includes('application/json')) {
        response = await postTo('/api/inquiry');
      }
      const result = response.headers.get('content-type')?.includes('application/json') ? await response.json() : null;
      if (!response.ok || result?.ok !== true || typeof result.reference !== 'string') {
        setError(result?.error || 'We could not confirm your submission. Your details are still here. Please try again.');
        return;
      }
      setReceipt(result.reference);
    } catch {
      setError('We could not confirm your submission. Check your connection and try again with the same details.');
    } finally {
      window.clearTimeout(timer);
      pending.current = false;
      setBusy(false);
    }
  }

  if (receipt) return <section className="rounded-2xl border border-sage bg-ivory p-6">
    <CheckCircle2 aria-hidden="true" size={30} className="text-emerald-brand mb-4" />
    <h3 ref={receiptHeading} tabIndex={-1} className="text-2xl font-bold text-forest">Thank you for your enquiry.</h3>
    <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">The Foundation has received your details. Your enquiry reference is <strong>{receipt}</strong>.</p>
    <button type="button" className="mt-5 text-sm font-semibold text-forest underline underline-offset-4" onClick={() => { attempt.current = { data: '', id: '' }; setReceipt(''); }}>Start another enquiry</button>
  </section>;

  return <form onSubmit={submit} aria-busy={busy}>
    <fieldset disabled={busy} className="m-0 min-w-0 space-y-5 border-0 p-0">
      {children}
      <div aria-hidden="true" hidden><label>Website<input name="website" autoComplete="off" tabIndex={-1} /></label></div>
      {error && <p role="alert" className="rounded-xl bg-ivory px-4 py-3 text-sm font-semibold text-forest">{error}</p>}
      <button type="submit" className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-forest px-7 py-3 text-sm font-semibold text-white disabled:opacity-60">{busy ? 'Submitting…' : buttonLabel}</button>
    </fieldset>
  </form>;
}
