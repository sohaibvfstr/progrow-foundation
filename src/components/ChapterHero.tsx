import { useRef, useState, type PointerEvent, type TouchEvent } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./chapter-hero.css";

const chapters = [
  {
    "topic": "Uplift",
    "label": "Communities & defence families",
    "image": "/images/photo-1488521787991-ed7bbaae773c.jpg",
    "alt": "Children smiling together outdoors",
    "position": "53% 46%",
    "title": "Big futures",
    "accent": "start small.",
    "text": "From Hyderabad, our women-led trust brings partners together to widen access to education, livelihoods, and health care for families who need a first step up.",
    "action": "Explore Uplift",
    "path": "/focus-areas#uplift"
  },
  {
    "topic": "Learn",
    "label": "Education & skills",
    "image": "/images/skills.jpg",
    "alt": "Young people collaborating at a computer",
    "position": "62% 46%",
    "title": "From learning",
    "accent": "to earning.",
    "text": "Job-ready training and placement support help students, young people, and women move from the classroom into a meaningful career.",
    "action": "Explore Learn",
    "path": "/focus-areas#learn"
  },
  {
    "topic": "Earn",
    "label": "Livelihoods & women’s enterprise",
    "image": "/images/rural-livelihoods.jpg",
    "alt": "Sunlight across cultivated fields",
    "position": "70% 50%",
    "title": "An idea.",
    "accent": "A livelihood.",
    "text": "A family enterprise can start with one woman’s idea. ProGrow works with partners to help women and rural households build sustainable incomes.",
    "action": "Explore Earn",
    "path": "/focus-areas#earn"
  },
  {
    "topic": "Thrive",
    "label": "Health & well-being",
    "image": "/images/health.jpg",
    "alt": "A medical professional with a stethoscope",
    "position": "56% 49%",
    "title": "Bring care",
    "accent": "closer home.",
    "text": "Maternity kits, health camps, and dental camps bring practical support closer to mothers, children, and rural families.",
    "action": "Explore Thrive",
    "path": "/focus-areas#thrive"
  }
];

export function ChapterHero({ onPartner }: { onPartner: () => void }) {
  const [selected, setSelected] = useState(0);
  const [announceSelection, setAnnounceSelection] = useState(false);
  const active = chapters[selected];
  const touchOrigin = useRef<{ x: number; y: number } | null>(null);
  function step(direction: number, announce = true) {
    setAnnounceSelection(announce);
    setSelected(
      (current) => (current + direction + chapters.length) % chapters.length,
    );
  }
  function endSwipe(event: TouchEvent<HTMLElement>) {
    const origin = touchOrigin.current;
    touchOrigin.current = null;
    if (!origin || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - origin.x;
    const dy = event.changedTouches[0].clientY - origin.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5)
      step(dx < 0 ? 1 : -1);
  }
  function movePhoto(event: PointerEvent<HTMLElement>) {
    if (
      event.pointerType !== "mouse" ||
      document.documentElement.dataset.motion !== "full"
    )
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--photo-offset",
      ((event.clientX - rect.left) / rect.width) * 9 - 4.5 + "px",
    );
  }
  return (
    <section
      className="chapter-stage"
      aria-label="Explore ProGrow Foundation"
      aria-roledescription="carousel"
      onPointerMove={movePhoto}
      onPointerLeave={(e) =>
        e.currentTarget.style.setProperty("--photo-offset", "0px")
      }
      onTouchStart={(e) => {
        touchOrigin.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }}
      onTouchEnd={endSwipe}
      onTouchCancel={() => {
        touchOrigin.current = null;
      }}
    >
      <div className="chapter-photos">
        {chapters.map((chapter, i) => (
          <img
            key={chapter.topic}
            src={chapter.image}
            alt={chapter.alt}
            aria-hidden={i !== selected}
            className={i === selected ? "selected" : ""}
            style={{ objectPosition: chapter.position }}
            width="1200"
            height="800"
            fetchPriority={i === 0 ? "high" : "low"}
          />
        ))}
      </div>
      <div className="chapter-shade" />
      <div className="chapter-frame">
        <div className="chapter-content" aria-live={announceSelection ? "polite" : "off"} aria-atomic="true">
          <div className="chapter-copy" key={active.topic}>
            <p className="chapter-topic">
              <span /> {active.label}
            </p>
            <h1>
              {active.title}
              <em>{active.accent}</em>
            </h1>
            <p className="chapter-description">{active.text}</p>
          </div>
          <div className="chapter-actions">
            <Link className="chapter-primary" to={active.path}>
              {active.action}
            </Link>
            <button
              type="button"
              className="chapter-secondary"
              onClick={onPartner}
            >
              Partner with us
            </button>
          </div>
        </div>
        <div className="chapter-footer">
          <div
            className="chapter-index"
            role="group"
            aria-label="Select a programme chapter"
          >
            {chapters.map((chapter, i) => (
              <button
                key={chapter.topic}
                aria-pressed={i === selected}
                onClick={() => {
                  setAnnounceSelection(true);
                  setSelected(i);
                }}
                onAnimationIteration={(event) => {
                  if (event.animationName === "chapter-autoplay" && i === selected && !document.hidden) {
                    step(1, false);
                  }
                }}
              >
                <img src={chapter.image} width="56" height="40" alt="" />
                <span>{chapter.topic}</span>
              </button>
            ))}
          </div>
          <div className="chapter-controls">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous chapter"
            >
              <ChevronLeft size={21} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next chapter"
            >
              <ChevronRight size={21} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
