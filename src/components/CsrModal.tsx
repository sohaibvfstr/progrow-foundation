import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useDialogAccessibility } from './dialogUtils';
import { InquiryDraft } from './InquiryDraft';
import type { ImpactModel } from './ImpactEstimator';

interface CsrModalProps { isOpen: boolean; onClose: () => void; initialFocusArea?: string; initialModel?: ImpactModel; }
const focusOptions = ['Learn — Education and Skills', 'Earn — Livelihoods and Women’s Enterprise', 'Thrive — Health and Well-being', 'Uplift — Communities and Defence Families', 'A custom partnership'];
const fieldClass = 'w-full mt-2 px-4 py-3 text-sm font-normal border border-sage rounded-xl bg-ivory focus:border-forest';

export function CsrModal({ isOpen, onClose, initialFocusArea, initialModel }: CsrModalProps) {
  const [formData, setFormData] = useState({ companyName: '', contactName: '', email: '', phone: '', budget: '', focusArea: initialFocusArea || focusOptions[0], geography: '', projectScope: '' });
  const [submitted, setSubmitted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogAccessibility(isOpen, onClose, dialogRef);
  useEffect(() => {
    if (!isOpen) return;
    setSubmitted(false);
    if (initialModel) setFormData(previous => ({ ...previous, focusArea: initialModel.pillar, budget: initialModel.budget, geography: initialModel.geography, projectScope: initialModel.projectScope }));
    else if (initialFocusArea) setFormData(previous => ({ ...previous, focusArea: initialFocusArea }));
  }, [isOpen, initialFocusArea, initialModel]);
  if (!isOpen) return null;
  const subject = `Partnership inquiry — ${formData.companyName || formData.contactName}`;
  const body = [`Hello ProGrow Foundation,`, '', `Organisation: ${formData.companyName}`, `Contact: ${formData.contactName}`, `Email: ${formData.email}`, `Phone: ${formData.phone || 'Not provided'}`, `Pillar or programme: ${formData.focusArea}`, `Indicative budget: ${formData.budget || 'To be discussed'}`, `Preferred location: ${formData.geography || 'To be discussed'}`, '', 'Our goals:', formData.projectScope || 'I would like to explore a partnership.'].join('\n');

  return <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/80 backdrop-blur-sm animate-fade-in">
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="csr-dialog-title" tabIndex={-1} onClick={event => event.stopPropagation()} className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-elevated border border-sage p-6 sm:p-9 relative">
      <button onClick={onClose} aria-label="Close partnership inquiry" className="absolute top-5 right-5 p-2 rounded-full bg-ivory text-forest"><X size={21} /></button>
      <div className="pr-10 mb-7"><p className="text-xs uppercase tracking-widest text-emerald-brand font-semibold mb-3">Let’s build impact together</p><h2 id="csr-dialog-title" className="text-2xl sm:text-3xl font-bold text-forest">Start a partnership conversation</h2><p className="mt-3 text-sm leading-relaxed text-charcoal-muted">Share your goals for education, livelihoods, health, communities or defence families.</p></div>
      {submitted ? <InquiryDraft subject={subject} body={body} filename="progrow-partnership-inquiry.txt" onEdit={() => setSubmitted(false)} /> : <form onSubmit={event => { event.preventDefault(); setSubmitted(true); }} className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-4"><label className="text-sm font-semibold text-forest">Organisation<input data-initial-focus required autoComplete="organization" value={formData.companyName} onChange={event => setFormData({ ...formData, companyName: event.target.value })} className={fieldClass} /></label><label className="text-sm font-semibold text-forest">Your name<input required autoComplete="name" value={formData.contactName} onChange={event => setFormData({ ...formData, contactName: event.target.value })} className={fieldClass} /></label></div>
        <div className="grid sm:grid-cols-2 gap-4"><label className="text-sm font-semibold text-forest">Email address<input required type="email" autoComplete="email" value={formData.email} onChange={event => setFormData({ ...formData, email: event.target.value })} className={fieldClass} /></label><label className="text-sm font-semibold text-forest">Phone (optional)<input type="tel" autoComplete="tel" value={formData.phone} onChange={event => setFormData({ ...formData, phone: event.target.value })} className={fieldClass} /></label></div>
        <label className="block text-sm font-semibold text-forest">Pillar or programme<select value={formData.focusArea} onChange={event => setFormData({ ...formData, focusArea: event.target.value })} className={fieldClass}>{!focusOptions.includes(formData.focusArea) && <option>{formData.focusArea}</option>}{focusOptions.map(option => <option key={option}>{option}</option>)}</select></label>
        <div className="grid sm:grid-cols-2 gap-4"><label className="text-sm font-semibold text-forest">Indicative budget (optional)<input value={formData.budget} onChange={event => setFormData({ ...formData, budget: event.target.value })} placeholder="To be discussed" className={fieldClass} /></label><label className="text-sm font-semibold text-forest">Preferred location (optional)<input value={formData.geography} onChange={event => setFormData({ ...formData, geography: event.target.value })} placeholder="Community, district or region" className={fieldClass} /></label></div>
        <label className="block text-sm font-semibold text-forest">Your goals<textarea rows={3} value={formData.projectScope} onChange={event => setFormData({ ...formData, projectScope: event.target.value })} placeholder="Who would you like to support? What would you like to achieve?" className={fieldClass} /></label>
        <p className="text-xs leading-relaxed text-charcoal-muted">This form prepares a draft for connect@progrowfoundation.com. You review and send it through your email app; nothing is sent automatically.</p>
        <button type="submit" className="w-full py-3 rounded-full bg-forest text-white text-sm font-semibold">Prepare partnership inquiry</button>
      </form>}
    </div>
  </div>;
}
