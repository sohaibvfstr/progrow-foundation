import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  highlightWord?: string;
  subtitle: string;
  breadcrumb: { label: string; path?: string }[];
  primaryCta?: { label: string; onClick?: () => void; to?: string };
  secondaryCta?: { label: string; onClick?: () => void; to?: string };
  darkTheme?: boolean;
}

const pageImages: Record<string, { src: string; alt: string }> = {
  '/about': { src: '/images/together.jpg', alt: 'People working and learning together; contextual photograph' },
  '/focus-areas': { src: '/images/learning.jpg', alt: 'A shared learning environment; contextual photograph' },
  '/initiatives': { src: '/images/skills.jpg', alt: 'Learners developing skills together; contextual photograph' },
  '/youth-empowerment': { src: '/images/together.jpg', alt: 'Young people collaborating; contextual photograph' },
  '/csr-partnerships': { src: '/images/skills.jpg', alt: 'A collaborative training environment; contextual photograph' },
  '/impact-stories': { src: '/images/learning.jpg', alt: 'A learning environment; contextual photograph, not a documented programme participant' },
  '/get-involved': { src: '/images/together.jpg', alt: 'People sharing ideas; contextual photograph' },
  '/media-resources': { src: '/images/skills.jpg', alt: 'A learning session; contextual photograph' },
  '/contact': { src: '/images/together.jpg', alt: 'People in conversation; contextual photograph' }
};

export const PageHero: React.FC<PageHeroProps> = ({ eyebrow, title, highlightWord, subtitle, breadcrumb, primaryCta, secondaryCta, darkTheme = false }) => {
  const { pathname } = useLocation();
  const photo = pageImages[pathname] ?? pageImages['/about'];
  return (
  <section className={`pg-page-hero${darkTheme ? ' pg-page-hero-dark' : ''}`}>
    <div className="pg-page-hero-inner">
      <nav className="pg-breadcrumb" aria-label="Breadcrumb"><Link to="/">Home</Link>{breadcrumb.map((item, index) => <React.Fragment key={index}><ChevronRight size={12} />{item.path ? <Link to={item.path}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</React.Fragment>)}</nav>
      <div className="pg-page-hero-body">
        <div className="pg-page-hero-copy"><div className="pg-page-eyebrow"><span />{eyebrow}</div><h1>{title}{highlightWord && <> <em>{highlightWord}</em></>}</h1><p>{subtitle}</p>
          {(primaryCta || secondaryCta) && <div className="pg-page-actions">{[primaryCta, secondaryCta].map((cta, index) => cta && (cta.to ? <Link key={index} to={cta.to} className={`pg-page-cta${index ? ' pg-page-cta-secondary' : ''}`}>{cta.label}</Link> : <button key={index} onClick={cta.onClick} className={`pg-page-cta${index ? ' pg-page-cta-secondary' : ''}`}>{cta.label}</button>))}</div>}
        </div>
        <figure className="pg-page-photo"><img src={photo.src} alt={photo.alt} /></figure>
      </div>
    </div>
  </section>
  );
};
