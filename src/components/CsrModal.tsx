import { useRef } from 'react';
import { X } from 'lucide-react';
import { useDialogAccessibility } from './dialogUtils';
import { InquiryForm, inquiryFieldClass as field, inquiryLabelClass as label } from './InquiryForm';

interface CsrModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFocusArea?: string;
}
const focusOptions = ['Learn — Education and Skills', 'Earn — Livelihoods and Women’s Enterprise', 'Thrive — Health and Well-being', 'Uplift — Communities and Defence Families', 'A custom partnership'];

export function CsrModal({ isOpen, onClose, initialFocusArea }: CsrModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogAccessibility(isOpen, onClose, dialogRef);
  if (!isOpen) return null;
  const focus = initialFocusArea || focusOptions[0];

  return <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/80 backdrop-blur-sm animate-fade-in">
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="csr-dialog-title" tabIndex={-1} onClick={event => event.stopPropagation()} className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-elevated border border-sage p-6 sm:p-9 relative">
      <button onClick={onClose} aria-label="Close partnership inquiry" className="absolute top-5 right-5 p-2 rounded-full bg-ivory text-forest"><X size={21} /></button>
      <div className="pr-10 mb-7">
        <p className="text-xs uppercase tracking-widest text-emerald-brand font-semibold mb-3">Let’s build impact together</p>
        <h2 id="csr-dialog-title" className="text-2xl sm:text-3xl font-bold text-forest">Start a partnership conversation</h2>
        <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">Share your goals for education, livelihoods, health, communities or defence families.</p>
      </div>
      <InquiryForm kind="partnership" buttonLabel="Submit">
        <div className="grid sm:grid-cols-2 gap-4">
          <label className={label}>Organisation<input name="organisation" data-initial-focus required maxLength={180} autoComplete="organization" className={field} /></label>
          <label className={label}>Your name<input name="name" required maxLength={120} autoComplete="name" className={field} /></label>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className={label}>Email address<input name="email" required type="email" maxLength={254} autoComplete="email" className={field} /></label>
          <label className={label}>Phone number (optional)<input name="phone" type="tel" maxLength={40} autoComplete="tel" className={field} /></label>
        </div>
        <label className={label}>Pillar or programme<select name="pillar" defaultValue={focus} className={field}>
          {!focusOptions.includes(focus) && <option>{focus}</option>}
          {focusOptions.map(option => <option key={option}>{option}</option>)}
        </select></label>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className={label}>Indicative budget (optional)<input name="budget" maxLength={120} placeholder="To be discussed" className={field} /></label>
          <label className={label}>Preferred location (optional)<input name="location" maxLength={180} placeholder="Community, district or region" className={field} /></label>
        </div>
        <label className={label}>Your goals<textarea name="message" rows={3} maxLength={6000} placeholder="Who would you like to support? What would you like to achieve?" className={field} /></label>
      </InquiryForm>
    </div>
  </div>;
}
