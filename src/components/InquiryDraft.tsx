import { Mail, Download } from 'lucide-react';
import { downloadInquiry, inquiryEmail } from './dialogUtils';

interface InquiryDraftProps {
  recipient?: string;
  subject: string;
  body: string;
  filename: string;
  onEdit?: () => void;
}

/** A reviewable client-side draft; it never claims a message has been delivered. */
export function InquiryDraft({ recipient = 'connect@progrowfoundation.com', subject, body, filename, onEdit }: InquiryDraftProps) {
  return <div className="space-y-5" role="status">
    <div className="flex items-center gap-3"><Mail className="text-emerald-brand" size={24} /><h3 className="text-2xl font-bold text-forest">Your inquiry is ready</h3></div>
    <p className="text-sm leading-relaxed text-charcoal-muted">Review your draft below, then open it in your email app and press Send. Nothing has been sent yet.</p>
    <div className="bg-ivory rounded-2xl border border-sage p-5 text-sm space-y-3">
      <p className="break-all"><strong>To:</strong> {recipient}</p><p><strong>Subject:</strong> {subject}</p>
      <pre className="whitespace-pre-wrap break-words font-body text-charcoal-muted leading-relaxed max-h-64 overflow-y-auto">{body}</pre>
    </div>
    <div className="flex flex-wrap gap-3">
      <a href={inquiryEmail(recipient, subject, body)} className="rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white">Open email draft</a>
      <button type="button" onClick={() => downloadInquiry(filename, recipient, subject, body)} className="rounded-full border border-sage px-6 py-3 text-sm font-semibold text-forest flex items-center gap-2"><Download size={16} />Save my draft</button>
    </div>
    <p className="text-xs leading-relaxed text-charcoal-muted">No email app configured? Save your draft and paste it into your webmail.</p>
    {onEdit && <button type="button" onClick={onEdit} className="text-sm font-semibold underline underline-offset-4 text-forest">Edit my details</button>}
  </div>;
}
