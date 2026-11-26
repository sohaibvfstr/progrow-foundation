import type { KeyboardEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Check, HeartPulse, Sprout, Users } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { findFocusArea, focusAreas } from '../data/focusAreasData';

interface FocusAreasProps { onOpenCsrModal: () => void; }
const icons = { learn: BookOpen, earn: Sprout, thrive: HeartPulse, uplift: Users };

export function FocusAreas({ onOpenCsrModal }: FocusAreasProps) {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const selected = findFocusArea(hash.slice(1)) || focusAreas[0];
  const Icon = icons[selected.id];
  const selectPillar = (id: string) => navigate({ hash: `#${id}` }, { replace: true });
  const focusPillar = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = event.key === 'ArrowRight' ? (index + 1) % focusAreas.length
      : event.key === 'ArrowLeft' ? (index - 1 + focusAreas.length) % focusAreas.length
      : event.key === 'Home' ? 0 : event.key === 'End' ? focusAreas.length - 1 : -1;
    if (next < 0) return;
    event.preventDefault();
    selectPillar(focusAreas[next].id);
    document.getElementById(focusAreas[next].id)?.focus();
  };

  return <div>
    <PageHero eyebrow="FOUR PILLARS OF IMPACT" title="Learn. Earn." highlightWord="Thrive. Uplift."
      subtitle="Education, skills, livelihoods and health. Four connected ways to help people build a future with dignity."
      breadcrumb={[{ label: 'Our focus areas' }]} primaryCta={{ label: 'Find your partnership', onClick: onOpenCsrModal }}
      secondaryCta={{ label: 'Ways to partner', to: '/initiatives' }} />
    <section className="bg-ivory py-12 sm:py-20" aria-label="Explore the four pillars">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="relative">
          {focusAreas.flatMap(area => area.legacyIds).map(id => <span key={id} id={id} className="absolute top-0 scroll-mt-28" aria-hidden="true" />)}
          <div role="tablist" aria-label="Foundation pillars" className="grid grid-cols-4 gap-2 sm:gap-4 border-b border-sage pb-5 mb-8 sm:mb-12">
            {focusAreas.map((area, index) => {
              const PillarIcon = icons[area.id];
              const active = selected.id === area.id;
              return <button key={area.id} id={area.id} type="button" role="tab" aria-selected={active} aria-controls="focus-pillar-panel"
                tabIndex={active ? 0 : -1} onClick={() => selectPillar(area.id)} onKeyDown={event => focusPillar(event, index)}
                className={`scroll-mt-28 min-h-[72px] sm:min-h-[88px] flex flex-col sm:flex-row gap-2 sm:gap-3 items-center justify-center rounded-xl text-sm sm:text-lg font-semibold transition-colors ${active ? 'bg-forest text-white' : 'bg-white text-forest hover:bg-sage/60'}`}>
                <PillarIcon size={21} aria-hidden="true" /><span>{area.name}</span>
              </button>;
            })}
          </div>
        </div>
        <div id="focus-pillar-panel" role="tabpanel" aria-labelledby={selected.id} tabIndex={0} className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          <div key={selected.id} className="animate-fade-in">
            <div className="flex items-center gap-3 text-emerald-brand mb-5"><Icon size={25} aria-hidden="true" /><span className="text-xs font-bold uppercase tracking-[.18em]">{selected.name}</span></div>
            <h2 className="text-3xl sm:text-5xl font-medium leading-tight tracking-tight text-forest">{selected.title}</h2>
            <p className="text-xl font-serif italic text-gold-dark mt-5">{selected.tagline}</p>
            <p className="text-base text-charcoal-muted leading-relaxed mt-6">{selected.description}</p>
            <div className="mt-7 border-t border-sage pt-6">
              <h3 className="text-xs uppercase tracking-widest font-semibold text-forest mb-3">Who it reaches</h3>
              <p className="text-sm leading-relaxed text-charcoal-muted">{selected.beneficiaries}</p>
            </div>
            <ul className="mt-6 space-y-3 text-sm text-forest">{selected.keyInterventions.map(item => <li key={item} className="flex gap-3 items-start"><Check size={17} className="shrink-0 mt-0.5 text-emerald-brand" aria-hidden="true" /><span>{item}</span></li>)}</ul>
            <Link to={`/initiatives#${selected.initiativeId}`} className="inline-flex items-center gap-4 min-h-[48px] rounded-full bg-forest text-white px-6 py-3 text-sm font-semibold mt-8 hover:bg-forest-light transition-colors">Explore this opportunity <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <figure className="relative overflow-hidden rounded-[4px_52px_4px_4px] aspect-[4/3] lg:aspect-[4/5] bg-sage">
            <img key={selected.image} src={selected.image} alt={selected.imageAlt} loading="lazy" className="w-full h-full object-cover animate-fade-in" />
            <figcaption className="absolute bottom-4 left-4 bg-forest/80 text-white text-[10px] px-3 py-2 rounded-full">Illustrative photograph</figcaption>
          </figure>
        </div>
      </div>
    </section>
    <section className="bg-sage/40 border-y border-sage py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 grid md:grid-cols-2 gap-7 md:gap-16 items-center">
        <h2 className="text-3xl sm:text-4xl text-forest font-medium tracking-tight">Different starting points.<br /><span className="font-serif italic text-gold-dark">A shared chance to grow.</span></h2>
        <div><p className="text-base text-charcoal-muted leading-relaxed">Fund a full programme, sponsor a cohort or camp, or involve your employees as mentors and volunteers. Together, we can shape a partnership around the people you want to support.</p><button type="button" onClick={onOpenCsrModal} className="inline-flex items-center gap-3 min-h-[48px] mt-5 font-semibold text-forest border-b border-forest text-sm">Let’s build it together <ArrowRight size={17} aria-hidden="true" /></button></div>
      </div>
    </section>
  </div>;
}
