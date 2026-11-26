import { useRef, useState } from 'react';
import { Building2, Users, GraduationCap, HeartHandshake } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { InquiryDraft } from '../components/InquiryDraft';

interface GetInvolvedProps { onOpenCsrModal: () => void; }
const interests = ['Mentoring and volunteering', 'Institutional collaboration', 'Supporting a programme'];
const fieldClass = 'mt-2 w-full rounded-xl border border-sage bg-white px-4 py-3 text-sm font-normal';

export function GetInvolved({ onOpenCsrModal }: GetInvolvedProps) {
  const [interest, setInterest] = useState(interests[0]);
  const [form, setForm] = useState({ name: '', email: '', organisation: '', availability: '', message: '' });
  const [prepared, setPrepared] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const choose = (value: string) => {
    setInterest(value); setPrepared(false);
    formRef.current?.scrollIntoView({ behavior: document.documentElement.dataset.motion === 'reduced' ? 'instant' : 'smooth' });
    formRef.current?.focus({ preventScroll: true });
  };
  const subject = `${interest} — ${form.name}`;
  const body = `Hello ProGrow Foundation,\n\nI am interested in ${interest.toLowerCase()}.\n\nName: ${form.name}\nEmail: ${form.email}\nOrganisation: ${form.organisation || 'Not provided'}\nAvailability: ${form.availability || 'To be discussed'}\n\n${form.message}`;
  const pathways = [
    { title: 'Corporate partners', icon: Building2, text: 'Sponsor a cohort, support a livelihood or health programme, or co-create a project around your company’s focus areas.', action: 'Discuss a partnership', onClick: onOpenCsrModal },
    { title: 'Mentors and volunteers', icon: Users, text: 'Share your experience, interests and availability. Let’s explore how your time and skills could support learners and communities.', action: 'Share your interest', onClick: () => choose(interests[0]) },
    { title: 'Institutions', icon: GraduationCap, text: 'Connect your institution with a conversation about education, skills, careers or community development.', action: 'Explore collaboration', onClick: () => choose(interests[1]) },
    { title: 'Programme supporters', icon: HeartHandshake, text: 'Tell us which cause matters to you: education, women’s enterprise, family health, rural communities or defence families.', action: 'Support a programme', onClick: () => choose(interests[2]) },
  ];
  return <div>
    <PageHero eyebrow="Get involved" title="Bring what you can." highlightWord="Grow something meaningful." subtitle="A skill shared, a partnership formed, a community supported. There are many ways to join ProGrow Foundation’s work toward education, livelihoods, health and dignity." breadcrumb={[{ label: 'Get involved' }]} primaryCta={{ label: 'Explore ways to contribute', to: '#ways-to-contribute' }} secondaryCta={{ label: 'Partner as an organisation', onClick: onOpenCsrModal }} />
    <section id="ways-to-contribute" className="py-16 sm:py-24 bg-white"><div className="max-w-6xl mx-auto px-6"><h2 className="text-3xl sm:text-4xl font-bold mb-10">Find your way to contribute.</h2><div className="grid md:grid-cols-2 gap-6">{pathways.map(pathway => <div key={pathway.title} className="p-7 sm:p-9 rounded-3xl bg-ivory border border-sage flex flex-col items-start"><pathway.icon className="text-emerald-brand" size={30} aria-hidden="true" /><h3 className="text-2xl font-bold mt-5 mb-3">{pathway.title}</h3><p className="text-sm sm:text-base text-charcoal-muted leading-relaxed mb-6">{pathway.text}</p><button onClick={pathway.onClick} className="mt-auto text-sm font-semibold text-forest underline underline-offset-4">{pathway.action}</button></div>)}</div></div></section>
    <section id="volunteer-form" className="py-16 sm:py-24"><div ref={formRef} tabIndex={-1} className="max-w-4xl mx-auto px-6"><div className="bg-white border border-sage rounded-3xl p-6 sm:p-10"><p className="text-xs font-semibold uppercase tracking-widest text-emerald-brand mb-3">Start a conversation</p><h2 className="text-3xl font-bold mb-6">Tell us how you’d like to help.</h2><div role="group" aria-label="Choose an area of interest" className="flex flex-wrap gap-2 mb-8">{interests.map(option => <button key={option} type="button" aria-pressed={interest === option} onClick={() => { setInterest(option); setPrepared(false); }} className={`px-4 py-2 rounded-full border text-sm ${interest === option ? 'bg-forest text-white border-forest' : 'border-sage text-forest'}`}>{option}</button>)}</div>
      {prepared ? <InquiryDraft subject={subject} body={body} filename="progrow-get-involved.txt" onEdit={() => setPrepared(false)} /> : <form onSubmit={event => { event.preventDefault(); setPrepared(true); }} className="space-y-5"><div className="grid sm:grid-cols-2 gap-4"><label className="text-sm font-semibold">Your name<input required autoComplete="name" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} className={fieldClass} /></label><label className="text-sm font-semibold">Email address<input required type="email" autoComplete="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} className={fieldClass} /></label></div><label className="block text-sm font-semibold">Organisation or institution (optional)<input autoComplete="organization" value={form.organisation} onChange={event => setForm({ ...form, organisation: event.target.value })} className={fieldClass} /></label><label className="block text-sm font-semibold">Availability or preferred timing (optional)<input value={form.availability} onChange={event => setForm({ ...form, availability: event.target.value })} placeholder="Tell us what would work for you" className={fieldClass} /></label><label className="block text-sm font-semibold">Your interests and ideas<textarea rows={4} value={form.message} onChange={event => setForm({ ...form, message: event.target.value })} placeholder="Share your skills, the community you want to support, or the collaboration you have in mind." className={fieldClass} /></label><p className="text-xs leading-relaxed text-charcoal-muted">This prepares an inquiry for connect@progrowfoundation.com. You can review it before sending from your email app.</p><button type="submit" className="px-6 py-3 rounded-full bg-forest text-white text-sm font-semibold">Prepare my inquiry</button></form>}
    </div></div></section>
  </div>;
}
