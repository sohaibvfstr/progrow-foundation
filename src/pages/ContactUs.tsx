import { Mail, MapPin } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { InquiryForm, inquiryFieldClass as field, inquiryLabelClass as label } from '../components/InquiryForm';
import { faqs } from '../data/faqData';

interface ContactUsProps { onOpenCsrModal: () => void; }
const desks = [
  { id: 'general', title: 'Partnerships and general enquiries', email: 'connect@progrowfoundation.com', text: 'Programmes, partnerships, volunteering and general questions.' },
  { id: 'trustees', title: 'Trustees', email: 'trustee@progrowfoundation.com', text: 'Correspondence for the Foundation’s trustees.' },
];

export function ContactUs({ onOpenCsrModal }: ContactUsProps) {
  return <div>
    <PageHero eyebrow="Get in touch" title="A conversation can" highlightWord="start something good." subtitle="Reach out to ProGrow Foundation about partnerships, programmes or ways to contribute. We are based in Hyderabad, Telangana." breadcrumb={[{ label: 'Contact us' }]} primaryCta={{ label: 'Discuss a partnership', onClick: onOpenCsrModal }} secondaryCta={{ label: 'Find the right contact', to: '#contact-desks' }} />
    <section className="py-16 sm:py-24 bg-white"><div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-10 lg:gap-16"><div className="bg-ivory border border-sage rounded-3xl p-6 sm:p-9"><h2 className="text-2xl font-bold mb-6">What would you like to discuss?</h2>
      <InquiryForm kind="contact">
        <div className="grid sm:grid-cols-2 gap-4">
          <label className={label}>Your name<input name="name" required maxLength={120} autoComplete="name" className={field} /></label>
          <label className={label}>Email address<input name="email" type="email" required maxLength={254} autoComplete="email" className={field} /></label>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className={label}>Organisation (optional)<input name="organisation" maxLength={180} autoComplete="organization" className={field} /></label>
          <label className={label}>Phone number (optional)<input name="phone" type="tel" maxLength={40} autoComplete="tel" className={field} /></label>
        </div>
        <label className={label}>Who would you like to contact?<select name="desk" className={field}>{desks.map(desk => <option key={desk.id} value={desk.id}>{desk.title}</option>)}</select></label>
        <label className={label}>Subject<input name="subject" required maxLength={180} className={field} /></label>
        <label className={label}>Your message<textarea name="message" required maxLength={6000} rows={4} className={field} /></label>
      </InquiryForm></div><div id="contact-desks"><p className="text-xs tracking-widest uppercase text-emerald-brand font-semibold mb-4">The right conversation</p><h2 className="text-3xl font-bold mb-7">Write to our team.</h2><div className="space-y-5">{desks.map(desk => <div key={desk.email} className="border-b border-sage pb-5"><h3 className="font-semibold text-forest flex gap-2 items-center"><Mail size={18} aria-hidden="true" />{desk.title}</h3><p className="text-sm text-charcoal-muted mt-2 mb-3">{desk.text}</p><a href={`mailto:${desk.email}`} className="text-sm text-emerald-brand font-semibold underline underline-offset-4 break-all">{desk.email}</a></div>)}</div><div id="offices" className="mt-8 rounded-2xl bg-forest text-white p-7"><MapPin size={24} aria-hidden="true" /><h3 className="text-white text-xl font-semibold mt-4">Hyderabad, Telangana</h3><p className="text-sm leading-relaxed text-white/80 mt-3">ProGrow Foundation is a women-led, not-for-profit trust established in 2026.</p></div></div></div></section>
    <section className="py-16 sm:py-20"><div className="max-w-4xl mx-auto px-6"><h2 className="text-3xl font-bold mb-7">Helpful to know.</h2><div className="space-y-3">{faqs.filter(faq => faq.category === 'General').map(faq => <details key={faq.id} className="p-5 border border-sage rounded-2xl bg-white"><summary className="font-semibold text-forest cursor-pointer">{faq.question}</summary><p className="text-sm leading-relaxed text-charcoal-muted mt-4">{faq.answer}</p></details>)}</div></div></section>
  </div>;
}
