import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cattleFeedProject as project } from '../data/impactStoriesData';
import './our-work.css';

interface ImpactStoriesProps {
  onOpenCsrModal: () => void;
}

export function ImpactStories({ onOpenCsrModal }: ImpactStoriesProps) {
  return (
    <div className="work-feature">
      <div className="work-feature-inner">
        <header className="work-feature-heading">
          <nav className="pg-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={12} aria-hidden="true" />
            <span aria-current="page">Our Work</span>
          </nav>
          <h1>Our Work</h1>
        </header>

        <article className="work-project" id={project.id} aria-labelledby="work-project-title">
          <div id="women-enterprise-2026" className="work-project-copy">
            <p className="work-project-kicker">{project.partner} <span aria-hidden="true">/</span> {project.year}</p>
            <h2 id="work-project-title">{project.title}</h2>
            <p className="work-project-intro">
              Raising livestock creates a daily need for feed. Our project with {project.partner} focused on
              the opportunity for women to build an enterprise around that need.
            </p>
            <dl className="work-project-facts">
              <div><dt>Project focus</dt><dd>{project.focus}</dd></div>
              <div><dt>Project lead</dt><dd>{project.lead}</dd></div>
            </dl>
          </div>

          <figure className="work-project-portrait">
            <img src="/assets/sailaja-yellapu.webp" width="1000" height="1139"
              alt="Sailaja Yellapu, who led the cattle-feed project" />
            <figcaption>
              <strong>{project.lead}</strong>
              <span>Trustee, ProGrow Foundation</span>
            </figcaption>
          </figure>
        </article>

        <section className="work-project-enquiry" aria-labelledby="work-enquiry-title">
          <h2 id="work-enquiry-title">Interested in supporting <em>women’s livelihoods?</em></h2>
          <button type="button" onClick={onOpenCsrModal} className="pg-page-cta">
            Discuss a livelihood project <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        </section>
      </div>
    </div>
  );
}
