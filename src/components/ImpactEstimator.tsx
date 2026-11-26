import { useState } from 'react';
import { BookOpen, BriefcaseBusiness, HeartPulse, Handshake } from 'lucide-react';
import { InquiryDraft } from './InquiryDraft';

/** Kept as a stable callsite name; the interaction now builds a brief, not a forecast. */
export interface ImpactModel {
  pillar: string;
  budget: string;
  geography: string;
  projectScope: string;
}
interface ImpactEstimatorProps { onSelectModel?: (details: ImpactModel) => void; }
const pillars = [
  { name: 'Learn — Education and Skills', short: 'Learn', description: 'Education and job-ready skills for underserved students, youth and women.', icon: BookOpen },
  { name: 'Earn — Livelihoods and Women’s Enterprise', short: 'Earn', description: 'Sustainable livelihoods and support for women starting and growing businesses.', icon: BriefcaseBusiness },
  { name: 'Thrive — Health and Well-being', short: 'Thrive', description: 'Maternity kits, health camps and dental camps that bring care closer.', icon: HeartPulse },
  { name: 'Uplift — Communities and Defence Families', short: 'Uplift', description: 'Dedicated projects with partners for communities and defence families.', icon: Handshake },
];

export function ImpactEstimator({ onSelectModel }: ImpactEstimatorProps) {
  const [selected, setSelected] = useState(0);
  const [budget, setBudget] = useState('To be discussed');
  const [geography, setGeography] = useState('');
  const [projectScope, setProjectScope] = useState('');
  const [prepared, setPrepared] = useState(false);
  const model: ImpactModel = { pillar: pillars[selected].name, budget: budget.trim() || 'To be discussed', geography: geography.trim() || 'To be discussed', projectScope: projectScope.trim() || 'I would like to explore a programme under this pillar.' };
  const body = `Hello ProGrow Foundation,\n\nI would like to discuss a partnership.\n\nPillar: ${model.pillar}\nIndicative budget: ${model.budget}\nPreferred location: ${model.geography}\n\nProgramme goals:\n${model.projectScope}`;

  return <div className="bg-white rounded-3xl border border-sage overflow-hidden">
    <div className="bg-forest px-6 py-7 sm:px-8 text-white"><p className="text-xs uppercase tracking-widest text-gold mb-2">Start with an idea</p><h3 className="text-2xl sm:text-3xl font-bold text-white">Shape your partnership brief</h3><p className="text-sm text-white/75 mt-3 max-w-2xl">Choose a pillar and share what you have in mind. Together, we can discuss the scope, budget and outcomes.</p></div>
    <div className="p-6 sm:p-8">
      {prepared ? <InquiryDraft subject="A partnership idea for ProGrow Foundation" body={body} filename="progrow-partnership-brief.txt" onEdit={() => setPrepared(false)} /> : <form onSubmit={event => { event.preventDefault(); if (onSelectModel) onSelectModel(model); else setPrepared(true); }} className="space-y-7">
        <fieldset><legend className="text-sm font-bold text-forest mb-3">Which pillar would you like to support?</legend><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{pillars.map((pillar, index) => <label key={pillar.short} className={`flex gap-3 cursor-pointer p-4 border rounded-2xl transition-colors ${selected === index ? 'bg-sage/40 border-forest' : 'border-sage hover:bg-ivory'}`}><input type="radio" name="partnership-pillar" value={index} checked={selected === index} onChange={() => setSelected(index)} className="mt-1 accent-forest" /><div><span className="flex items-center gap-2 font-bold text-forest"><pillar.icon size={18} aria-hidden="true" />{pillar.short}</span><span className="block text-sm text-charcoal-muted mt-2 leading-relaxed">{pillar.description}</span></div></label>)}</div></fieldset>
        <div className="grid sm:grid-cols-2 gap-5"><label className="text-sm font-semibold text-forest">Indicative budget, if known<input type="text" value={budget} onChange={event => setBudget(event.target.value)} placeholder="e.g. ₹5 lakh, or to be discussed" className="mt-2 w-full border border-sage rounded-xl bg-ivory px-4 py-3 text-sm font-normal" /></label><label className="text-sm font-semibold text-forest">Preferred location<input type="text" value={geography} onChange={event => setGeography(event.target.value)} placeholder="Your community, district or region" className="mt-2 w-full border border-sage rounded-xl bg-ivory px-4 py-3 text-sm font-normal" /></label></div>
        <label className="block text-sm font-semibold text-forest">What would you like this programme to achieve?<textarea rows={3} value={projectScope} onChange={event => setProjectScope(event.target.value)} placeholder="Tell us about the people you want to reach, your goals and any timing preferences." className="mt-2 w-full border border-sage rounded-xl bg-ivory px-4 py-3 text-sm font-normal" /></label>
        <div className="flex flex-wrap items-center gap-4"><button type="submit" className="px-6 py-3 rounded-full bg-forest text-white text-sm font-semibold">{onSelectModel ? 'Continue with this brief' : 'Prepare an email inquiry'}</button><p className="text-xs text-charcoal-muted max-w-lg">This brief starts a conversation. It is not a cost estimate, booking or commitment to deliver a programme.</p></div>
      </form>}
    </div>
  </div>;
}
