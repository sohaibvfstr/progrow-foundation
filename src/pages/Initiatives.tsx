import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Search, X } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { initiatives } from '../data/initiativesData';

interface InitiativesProps { onOpenCsrModal: (initialFocus?: string) => void; }
const categories = ['All', 'Learn', 'Earn', 'Thrive', 'Uplift', 'Together'] as const;

export function Initiatives({ onOpenCsrModal }: InitiativesProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const target = initiatives.find(item => item.id === hash.slice(1) || item.legacyIds.includes(hash.slice(1)));
    if (!target) return;
    setActiveCategory('All');
    setSearchQuery('');
    const frame = requestAnimationFrame(() => document.getElementById(target.id)?.scrollIntoView({ block: 'start', behavior: 'instant' }));
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  const query = searchQuery.trim().toLowerCase();
  const filtered = initiatives.filter(item => (activeCategory === 'All' || item.category === activeCategory)
    && [item.name, item.summary, item.targetBeneficiaries, ...item.highlights].join(' ').toLowerCase().includes(query));
  const clearFilters = () => { setActiveCategory('All'); setSearchQuery(''); };

  return <div>
    <PageHero eyebrow="WAYS TO PARTNER" title="Your purpose." highlightWord="A shared possibility."
      subtitle="Support a skilling cohort, back women’s enterprise, adopt a health drive, or shape a community project together. Start with the cause that matters to you."
      breadcrumb={[{ label: 'Partnership opportunities' }]} primaryCta={{ label: 'Talk about a partnership', onClick: () => onOpenCsrModal() }}
      secondaryCta={{ label: 'Explore our four pillars', to: '/focus-areas' }} />
    <section className="bg-ivory py-12 sm:py-20" aria-label="Partnership opportunities">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-5">
          <div><p className="text-xs uppercase tracking-widest text-charcoal-muted mb-3">Explore by pillar</p><div role="group" aria-label="Filter opportunities by pillar" className="flex flex-wrap gap-2">{categories.map(category => <button key={category} type="button" aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)} className={`min-h-[44px] px-4 rounded-full text-sm font-medium border transition-colors ${activeCategory === category ? 'bg-forest text-white border-forest' : 'bg-white text-forest border-sage hover:bg-sage/50'}`}>{category}</button>)}</div></div>
          <div className="relative w-full xl:w-80"><label htmlFor="opportunity-search" className="sr-only">Search partnership opportunities</label><Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal-muted" aria-hidden="true" /><input id="opportunity-search" type="search" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="Search opportunities" className="w-full min-h-[48px] pl-11 pr-12 border border-sage rounded-full bg-white text-sm" />{searchQuery && <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search" className="absolute right-1 top-1/2 -translate-y-1/2 w-11 h-11 grid place-items-center text-charcoal-muted"><X size={17} aria-hidden="true" /></button>}</div>
        </div>
        <p role="status" aria-live="polite" className="text-xs text-charcoal-muted mb-8">{filtered.length} {filtered.length === 1 ? 'opportunity' : 'opportunities'} to explore</p>
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {filtered.map(item => <article key={item.id} id={item.id} className="scroll-mt-28 bg-white border border-sage rounded-[4px_32px_4px_4px] overflow-hidden flex flex-col">
            {item.legacyIds.map(id => <span key={id} id={id} className="scroll-mt-28" aria-hidden="true" />)}
            <div className="relative aspect-[1.9] bg-sage overflow-hidden"><img src={item.image} alt={item.imageAlt} loading="lazy" className="w-full h-full object-cover" /><span className="absolute top-4 left-4 text-xs font-semibold bg-ivory text-forest px-4 py-2 rounded-full">{item.category}</span><span className="absolute bottom-3 right-3 text-[10px] text-white bg-forest/75 px-2 py-1 rounded">Illustrative photograph</span></div>
            <div className="p-6 sm:p-8 flex flex-col flex-1">
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-forest leading-tight">{item.name}</h2>
              <p className="text-base text-charcoal-muted leading-relaxed mt-4">{item.summary}</p>
              <p className="text-sm text-charcoal-muted mt-5"><span className="font-semibold text-forest">For: </span>{item.targetBeneficiaries}</p>
              <details className="mt-5 border-y border-sage group"><summary className="min-h-[48px] cursor-pointer py-3 flex justify-between items-center gap-3 text-sm font-semibold text-forest list-none">Ways to contribute <span aria-hidden="true" className="text-xl font-normal transition-transform group-open:rotate-45">+</span></summary><ul className="space-y-3 pb-5 text-sm text-charcoal-muted">{item.highlights.map(highlight => <li key={highlight} className="flex items-start gap-3"><Check size={16} aria-hidden="true" className="text-emerald-brand shrink-0 mt-0.5" /><span>{highlight}</span></li>)}</ul></details>
              <div className="flex flex-wrap gap-3 items-center justify-between pt-6 mt-auto"><button type="button" onClick={() => onOpenCsrModal(item.name)} className="inline-flex items-center justify-center gap-3 rounded-full bg-forest text-white px-5 py-3 min-h-[48px] text-sm font-semibold hover:bg-forest-light transition-colors">Let’s talk <ArrowUpRight size={17} aria-hidden="true" /></button><Link to={item.pillarId ? `/focus-areas#${item.pillarId}` : '/csr-partnerships'} className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-forest">{item.pillarId ? `Explore ${item.category.toLowerCase()}` : 'How we partner'} <ArrowRight size={16} aria-hidden="true" /></Link></div>
            </div>
          </article>)}
        </div>
        {filtered.length === 0 && <div className="py-16 px-6 text-center border border-sage rounded-xl bg-white"><h2 className="text-2xl text-forest font-medium">No matching opportunities</h2><p className="text-sm text-charcoal-muted mt-3">Try another search or explore all our ways to partner.</p><button type="button" onClick={clearFilters} className="min-h-[48px] mt-5 px-6 rounded-full bg-forest text-white text-sm font-semibold">Clear filters</button></div>}
      </div>
    </section>
    <section className="bg-sage/40 border-y border-sage py-14 sm:py-20"><div className="max-w-4xl mx-auto px-6 sm:px-8 text-center"><h2 className="text-3xl sm:text-4xl text-forest tracking-tight font-medium">Have a different starting point?</h2><p className="text-base leading-relaxed text-charcoal-muted max-w-2xl mx-auto mt-5">Tell us about your company’s focus areas. We can discuss a custom CSR programme and how your employees can participate as mentors or volunteers.</p><button type="button" onClick={() => onOpenCsrModal('Custom CSR programme')} className="inline-flex items-center gap-4 min-h-[48px] bg-forest text-white rounded-full px-6 py-3 mt-7 text-sm font-semibold">Start a conversation <ArrowUpRight size={17} aria-hidden="true" /></button></div></section>
  </div>;
}
