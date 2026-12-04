import { useState } from 'react';
import { BookOpen, BriefcaseBusiness, HeartPulse, Handshake } from 'lucide-react';
import { InquiryForm, inquiryFieldClass as field, inquiryLabelClass as label } from './InquiryForm';

const pillars = [
  { name: 'Learn — Education and Skills', short: 'Learn', description: 'Education and job-ready skills for underserved students, youth and women.', icon: BookOpen },
  { name: 'Earn — Livelihoods and Women’s Enterprise', short: 'Earn', description: 'Sustainable livelihoods and support for women starting and growing businesses.', icon: BriefcaseBusiness },
  { name: 'Thrive — Health and Well-being', short: 'Thrive', description: 'Maternity kits, health camps and dental camps that bring care closer.', icon: HeartPulse },
  { name: 'Uplift — Communities and Defence Families', short: 'Uplift', description: 'Dedicated projects with partners for communities and defence families.', icon: Handshake },
];

export function ImpactEstimator() {
  const [selected, setSelected] = useState(0);
  return <div className="bg-white rounded-3xl border border-sage overflow-hidden">
    <div className="bg-forest px-6 py-7 sm:px-8 text-white"><p className="text-xs uppercase tracking-widest text-gold mb-2">Start with an idea</p><h3 className="text-2xl sm:text-3xl font-bold text-white">Shape your partnership brief</h3><p className="text-sm text-white/75 mt-3 max-w-2xl">Choose a pillar and share what you have in mind. Together, we can discuss the scope, budget and outcomes.</p></div>
    <div className="p-6 sm:p-8">
      <InquiryForm kind="brief">
        <fieldset><legend className="text-sm font-bold text-forest mb-3">Which pillar would you like to support?</legend><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{pillars.map((pillar, index) => <label key={pillar.short} className={`flex gap-3 cursor-pointer p-4 border rounded-2xl transition-colors ${selected === index ? 'bg-sage/40 border-forest' : 'border-sage hover:bg-ivory'}`}><input type="radio" name="pillar" value={pillar.name} checked={selected === index} onChange={() => setSelected(index)} className="mt-1 accent-forest" /><div><span className="flex items-center gap-2 font-bold text-forest"><pillar.icon size={18} aria-hidden="true" />{pillar.short}</span><span className="block text-sm text-charcoal-muted mt-2 leading-relaxed">{pillar.description}</span></div></label>)}</div></fieldset>
        <div className="grid sm:grid-cols-2 gap-5">
          <label className={label}>Email address<input name="email" required type="email" autoComplete="email" maxLength={254} className={field} /></label>
          <label className={label}>Phone number (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40} className={field} /></label>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          <label className={label}>Indicative budget, if known<input name="budget" maxLength={120} placeholder="e.g. ₹5 lakh" className={field} /></label>
          <label className={label}>Preferred location<input name="location" maxLength={180} placeholder="Your community, district or region" className={field} /></label>
        </div>
        <label className={label}>What would you like this programme to achieve?<textarea name="message" rows={3} maxLength={6000} placeholder="Tell us about the people you want to reach, your goals and any timing preferences." className={field} /></label>
      </InquiryForm>
    </div>
  </div>;
}
