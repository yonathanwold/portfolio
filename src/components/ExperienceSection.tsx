import { useEffect, useRef } from 'react';
import { EXPERIENCE, NEXT_ROLE, type ExperienceItem, type ExperienceMetric } from '../data/portfolio';
import { prefersReducedMotion } from '../lib/motion';
import { SectionHeading } from './SectionHeading';

const COUNT_MS = 900;
const STAGGER_MS = 100;

/** `progress` runs from 0 to 1. At 1 this is exactly the published figure. */
function formatMetric({ prefix = '', from, target, suffix = '' }: ExperienceMetric, progress = 1) {
  const at = (n: number) => Math.round(n * progress).toLocaleString('en-US');
  return `${prefix}${from === undefined ? '' : `${at(from)}–`}${at(target)}${suffix}`;
}

type OnNumber = (el: HTMLElement) => void;

function Metrics({ metrics, onNumber }: { metrics: ExperienceMetric[]; onNumber: OnNumber }) {
  const rootRef = useRef<HTMLDListElement | null>(null);
  const valueRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const root = rootRef.current;
    // Anything already on screen or above it keeps its final figures.
    if (!root || prefersReducedMotion() || root.getBoundingClientRect().top < window.innerHeight) return;

    const paint = (elapsed: number) =>
      metrics.forEach((metric, i) => {
        const t = Math.min(1, Math.max(0, (elapsed - i * STAGGER_MS) / COUNT_MS));
        const el = valueRefs.current[i];
        if (el) el.textContent = formatMetric(metric, 1 - (1 - t) ** 4);
      });

    let rafId = 0;
    paint(0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const frame = (now: number) => {
          paint(now - start);
          if (now - start < COUNT_MS + metrics.length * STAGGER_MS) rafId = requestAnimationFrame(frame);
        };
        rafId = requestAnimationFrame(frame);
      },
      { threshold: 0.3 }
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      paint(Infinity);
    };
  }, [metrics]);

  return (
    <dl ref={rootRef} className="metrics">
      {metrics.map((metric, i) => (
        <div key={metric.label} className="metric">
          <dt>{metric.label}</dt>
          {/* An easter egg: clicking a number draws it, one dot for each. Selecting its text does not. */}
          <dd onClick={(e) => { if (!getSelection()?.toString()) onNumber(e.currentTarget); }}>
            {/* The hidden final figure holds the space and is what screen readers announce */}
            <span className="metric__final">{formatMetric(metric)}</span>
            <span className="metric__live" aria-hidden="true" ref={(el) => { valueRefs.current[i] = el; }}>
              {formatMetric(metric)}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Role({ item, onNumber }: { item: ExperienceItem; onNumber: OnNumber }) {
  return (
    <article className={`role band--${item.band}`} aria-label={`${item.role}, ${item.organization}`}>
      <div className="role__who">
        <h3 className="title">{item.role}</h3>
        <p className="role__org">{item.organization}</p>
        <p className="role__when">
          {item.period}
          <br />
          {item.location}
        </p>
      </div>
      <div className="role__what">
        <p className="role__summary">{item.summary}</p>
        <Metrics metrics={item.metrics} onNumber={onNumber} />
        <p className="role__stack">{item.stack}</p>
      </div>
    </article>
  );
}

export function ExperienceSection({ onNumber }: { onNumber: OnNumber }) {
  return (
    <section id="experience" className="experience" aria-label="Experience">
      <div className="experience__top band--linen">
        <SectionHeading>Experience</SectionHeading>
      </div>
      {EXPERIENCE.map((item) => (
        <Role key={item.id} item={item} onNumber={onNumber} />
      ))}
      <div className="next-role band--linen">
        <p className="title">{NEXT_ROLE.period}</p>
        <p>{NEXT_ROLE.status}</p>
      </div>
    </section>
  );
}
