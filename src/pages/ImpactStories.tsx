import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { impactStories } from '../data/impactStoriesData';

interface ImpactStoriesProps { onOpenCsrModal: () => void; }

export const ImpactStories: React.FC<ImpactStoriesProps> = ({ onOpenCsrModal }) => {
  const [activeCategory, setActiveCategory] = useState('All experience');
  const categories = ['All experience', 'Skilling', 'Entrepreneurship', 'Career readiness'];
  const visible = activeCategory === 'All experience' ? impactStories : impactStories.filter(item => item.programmeCategory === activeCategory);

  return <div className="official-profile">
    <PageHero eyebrow="Experience that informs our work" title="Built on experience."
      highlightWord="Ready to work together."
      subtitle="Explore the skilling, enterprise and placement experience our trustees bring to ProGrow Foundation."
      breadcrumb={[{ label: 'Programme experience' }]}
      primaryCta={{ label: 'Discuss a partnership', onClick: onOpenCsrModal }}
      secondaryCta={{ label: 'Meet our trustees', to: '/about#leadership' }} />
    <section className="profile-section"><div className="profile-container">
      <div className="experience-context"><h2>Experience behind the Foundation</h2><p>The examples below describe our trustees’ professional and programme experience, as recorded in the Foundation’s CSR Partnership Profile. ProGrow Foundation was established in 2026; these are not Foundation beneficiary testimonials or claims of measured Foundation outcomes.</p></div>
      <div className="experience-filters" role="group" aria-label="Filter programme experience">{categories.map(category => <button key={category} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>{category}</button>)}</div>
      <p className="experience-count" role="status">{visible.length} {visible.length === 1 ? 'programme example' : 'programme examples'}</p>
      <div className="experience-list">{visible.map(item => <article id={item.id} key={item.id} className="experience-card"><div className="experience-card-meta"><span>{item.programmeCategory}</span><p>{item.period}</p></div><div className="experience-card-body"><p className="experience-owner">{item.name} · Trustee experience</p><h2>{item.headline}</h2><p>{item.summary}</p><ul>{item.details.map(detail => <li key={detail}>{detail}</li>)}</ul><details><summary>About this experience</summary><p>{item.evidence}</p><p>Source: ProGrow Foundation — CSR Partnership Profile, Leadership and Trustees.</p></details></div></article>)}</div>
      <div className="experience-next"><div><h2>Let’s build the next chapter.</h2><p>Fund a programme, sponsor a cohort or camp, or bring your team’s experience as mentors and volunteers.</p></div><Link to="/csr-partnerships" className="pg-page-cta">Explore partnership options</Link></div>
    </div></section>
  </div>;
};
