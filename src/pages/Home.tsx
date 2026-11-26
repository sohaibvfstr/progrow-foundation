import { ChapterHero } from "../components/ChapterHero";
import { useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { Plus, Minus, Sprout, BookOpen, Users, Handshake } from "lucide-react";
import { teamMembers } from "../data/teamData";
import { GrowthGarden } from "../components/GrowthGarden";
import { ImpactEstimator } from "../components/ImpactEstimator";
import "../home.css";

const asset = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;
const pillars = [
  {
    "name": "Learn",
    "title": "Education and skills for a first career.",
    "description": "Quality education, practical training, and placement support help underserved students, youth, and women prepare for work.",
    "image": "skills.jpg",
    "alt": "Two learners working together at a computer",
    "tags": [
      "Education",
      "Job-ready skills",
      "Placement support"
    ],
    "path": "learn"
  },
  {
    "name": "Earn",
    "title": "Help a woman grow her own enterprise.",
    "description": "Livelihood programmes support women starting or growing a business and rural households seeking a more sustainable income.",
    "image": "rural-livelihoods.jpg",
    "alt": "Cultivated fields at sunrise",
    "tags": [
      "Women’s enterprise",
      "Livelihoods",
      "Rural households"
    ],
    "path": "earn"
  },
  {
    "name": "Thrive",
    "title": "Bring essential care into the community.",
    "description": "Health camps, dental camps, and maternity kits support mothers, children, and families with limited access to care.",
    "image": "health.jpg",
    "alt": "A clinician wearing a stethoscope",
    "tags": [
      "Maternity kits",
      "Health camps",
      "Dental care"
    ],
    "path": "thrive"
  },
  {
    "name": "Uplift",
    "title": "Stand alongside families and communities.",
    "description": "Corporate, government, and institutional partners work with us on projects for defence families, farmers, and economically disadvantaged communities.",
    "image": "photo-1488521787991-ed7bbaae773c.jpg",
    "alt": "A group of children outside together",
    "tags": [
      "Defence families",
      "Farmers",
      "Community partnerships"
    ],
    "path": "uplift"
  }
];
const steps = [
  {
    "name": "Choose a priority.",
    "text": "Start with the people you want to reach. A partner can support a skilling cohort, a women’s enterprise programme, a health drive, or a community project."
  },
  {
    "name": "Shape the project.",
    "text": "Agree the programme, budget, and intended outcome together. That could mean learners placed in work, women earning an income, or families reached."
  },
  {
    "name": "Bring people together.",
    "text": "Fund the whole programme, sponsor a cohort or camp, or involve your employees as mentors and volunteers."
  },
  {
    "name": "Follow the outcomes.",
    "text": "Regular progress updates and impact reports help your CSR committee follow what the project delivered."
  }
];

export function Flower({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M50 31C21-10 0 22 31 50C-10 79 22 100 50 69C79 110 100 78 69 50C110 21 78 0 50 31Z" />
      <circle cx="50" cy="50" r="9" fill="var(--flower-center, #f6f5ef)" />
    </svg>
  );
}

export function Home({ onOpenCsrModal }: { onOpenCsrModal: () => void }) {
  const [activePillar, setActivePillar] = useState(0);
  const [activeStep, setActiveStep] = useState<number | null>(0);
  const pillar = pillars[activePillar];
  const selectTab = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % pillars.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + pillars.length) % pillars.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = pillars.length - 1;
    else return;
    event.preventDefault();
    setActivePillar(next);
    document.getElementById(`pillar-tab-${next}`)?.focus();
  };

  return (
    <div className="growth-home">
      <ChapterHero onPartner={onOpenCsrModal} />
      <nav
        className="entry-paths growth-container"
        aria-label="Explore by interest"
      >
        <Link to="/initiatives">
          <BookOpen aria-hidden="true" />
          <span>
            <small>For communities</small>
            <strong>Explore programmes</strong>
          </span>
        </Link>
        <Link to="/get-involved">
          <Users aria-hidden="true" />
          <span>
            <small>For volunteers</small>
            <strong>Share your skills</strong>
          </span>
        </Link>
        <Link to="/csr-partnerships">
          <Handshake aria-hidden="true" />
          <span>
            <small>For organisations</small>
            <strong>Build a partnership</strong>
          </span>
        </Link>
      </nav>
      <section
        className="work-section"
        id="our-work"
        aria-labelledby="work-title"
      >
        <div className="growth-container">
          <div className="section-topline reveal">
            <div>
              <p className="growth-eyebrow">OUR WORK</p>
              <h2 id="work-title">
                Four ways to <span className="serif-word">grow.</span>
              </h2>
            </div>
            <p>Choose a focus area to explore our programmes.</p>
          </div>
          <div
            className="pillar-tabs reveal"
            role="tablist"
            aria-label="Explore our focus areas"
          >
            {pillars.map((item, i) => (
              <button
                id={`pillar-tab-${i}`}
                key={item.name}
                role="tab"
                aria-selected={activePillar === i}
                aria-controls="pillar-panel"
                tabIndex={activePillar === i ? 0 : -1}
                onKeyDown={(e) => selectTab(e, i)}
                onClick={() => setActivePillar(i)}
              >
                <span>{item.name}</span>
                {activePillar === i && <span className="tab-dot" />}
              </button>
            ))}
          </div>
          <div
            className="pillar-panel"
            role="tabpanel"
            id="pillar-panel"
            aria-labelledby={`pillar-tab-${activePillar}`}
            tabIndex={0}
          >
            <div className="pillar-image" key={`image-${activePillar}`}>
              <img
                src={asset(pillar.image)}
                alt={pillar.alt}
                loading="lazy"
                width="1000"
                height="750"
              />
            </div>
            <div className="pillar-content" key={`content-${activePillar}`}>
              <Flower className="pillar-flower" />
              <h3>{pillar.title}</h3>
              <p>{pillar.description}</p>
              <div className="pillar-tags">
                {pillar.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <Link
                className="growth-button growth-button-light"
                to={`/focus-areas#${pillar.path}`}
              >
                Explore {pillar.name} <Plus size={18} />
              </Link>
            </div>
          </div>
          <div className="work-bottom">
            <Link to="/initiatives">
              Discover our initiatives <Plus size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="trustee-spotlight growth-container reveal" aria-labelledby="trustee-title">
        <div className="trustee-intro">
          <p className="growth-eyebrow">OUR TRUSTEES · HYDERABAD</p>
          <h2 id="trustee-title">The people behind <em>ProGrow.</em></h2>
          <blockquote>“We started ProGrow Foundation because we have seen how education and the right opportunity can change a family’s future.”</blockquote>
          <Link to="/about#leadership" className="growth-underlined-link">Meet our trustees <Plus size={17} /></Link>
        </div>
        <div className="trustee-portraits">
          {teamMembers.map(member => (
            <figure key={member.name}>
              <img src={member.image} alt={member.imageAlt} loading="lazy"
                style={{ objectPosition: member.imagePosition }}
                width={member.imageWidth} height={member.imageHeight} />
              <figcaption><strong>{member.name}</strong><span>{member.role}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section
        className="garden-section growth-container"
        aria-labelledby="garden-title"
      >
        <div className="garden-intro reveal">
          <p className="growth-eyebrow">THE POSSIBILITY GARDEN</p>
          <h2 id="garden-title">
            Change starts
            <br />
            with <span className="serif-word">one of us.</span>
          </h2>
          <p>
            Plant a flower in the garden, then explore how you can support
            learners as a volunteer or mentor.
          </p>
          <Link to="/get-involved" className="growth-underlined-link">
            Find your way to make a difference <Plus size={17} />
          </Link>
        </div>
        <GrowthGarden />
      </section>

      <section className="process-section growth-container">
        <div className="process-intro reveal">
          <p className="growth-eyebrow">OUR APPROACH</p>
          <h2>
            How a programme <span className="serif-word">takes shape.</span>
          </h2>
          <p>
            Our trustees bring more than 30 years of combined experience in education, skilling, and placements to the Foundation’s partnerships.
          </p>
          <div className="process-drawing" aria-hidden="true">
            <span />
            <Sprout size={72} strokeWidth={1.2} />
            <span />
          </div>
        </div>
        <div className="process-steps reveal">
          {steps.map((step, i) => (
            <div
              className={`process-step ${activeStep === i ? "is-open" : ""}`}
              key={step.name}
            >
              <h3>
                <button
                  aria-expanded={activeStep === i}
                  aria-controls={`process-content-${i}`}
                  id={`process-button-${i}`}
                  onClick={() => setActiveStep(activeStep === i ? null : i)}
                >
                  <span>{step.name}</span>
                  <span className="process-toggle">
                    {activeStep === i ? (
                      <Minus size={20} />
                    ) : (
                      <Plus size={20} />
                    )}
                  </span>
                </button>
              </h3>
              <div
                className="process-answer"
                role="region"
                id={`process-content-${i}`}
                aria-labelledby={`process-button-${i}`}
                hidden={activeStep !== i}
              >
                <p>{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="partnership-section">
        <div className="growth-container">
          <div className="partnership-heading reveal">
            <div>
              <p className="growth-eyebrow">CSR PARTNERSHIPS</p>
              <h2>
                Imagine what we
                <br />
                could <span className="serif-word">grow together.</span>
              </h2>
            </div>
            <div>
              <p>
                Choose a pillar and describe your project to prepare a brief for the ProGrow team.
              </p>
              <button
                className="growth-underlined-link"
                onClick={onOpenCsrModal}
              >
                Discuss a partnership <Plus size={17} />
              </button>
            </div>
          </div>
          <div className="reveal estimator-wrap">
            <ImpactEstimator />
          </div>
        </div>
      </section>
    </div>
  );
}
