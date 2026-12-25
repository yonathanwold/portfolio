import { useEffect, useRef, useState } from 'react';
import { EXPERIENCE, type ExperienceItem, type ExperienceMetric } from '../data/portfolio';

function formatMetric(metric: ExperienceMetric, value: number) {
  const rounded = Math.round(value);
  const formatted = rounded >= 1000 ? rounded.toLocaleString('en-US') : String(rounded);
  return `${metric.prefix ?? ''}${formatted}${metric.suffix ?? ''}`;
}

function ExperienceBand({ item, isFirst }: { item: ExperienceItem; isFirst: boolean }) {
  const ref = useRef<HTMLElement | null>(null);
  const [values, setValues] = useState<number[]>(() =>
    item.metrics.map((m) => m.target)
  );
  const hasAnimatedRef = useRef(false);

  // Weighted 2,200ms staggered 0 -> target quartic ease-out roll-up
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    if (el.getBoundingClientRect().top < 0) {
      hasAnimatedRef.current = true;
      return;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;
        observer.disconnect();

        const duration = 2200;
        const start = performance.now();

        const step = (now: number) => {
          const elapsed = now - start;
          const next = item.metrics.map((m, idx) => {
            const delay = idx * 240;
            const local = Math.min(1, Math.max(0, (elapsed - delay) / duration));
            const eased = 1 - Math.pow(1 - local, 4);
            return m.target * eased;
          });
          setValues(next);

          if (elapsed < duration + item.metrics.length * 240 + 40) {
            rafId = requestAnimationFrame(step);
          } else {
            setValues(item.metrics.map((m) => m.target));
          }
        };

        setValues(item.metrics.map(() => 0));
        rafId = requestAnimationFrame(step);
      },
      { threshold: 0.22 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [item.metrics]);

  return (
    <article
      ref={ref}
      className={`exp-band exp-band--${item.theme}`}
      aria-label={`${item.role} at ${item.organization}`}
    >
      <div className="exp-band__inner">
        {isFirst && (
          <div className="exp-band__section-bar">
            <h2 className="exp-band__section-label">Experience</h2>
            <span className="exp-band__section-meta">Internships &amp; research</span>
          </div>
        )}

        <div className="exp-band__top">
          <div className="exp-band__when">
            <span className="mono">{item.period}</span>
            <span>{item.location}</span>
          </div>
          <span className="exp-band__org-tag">{item.organization}</span>
        </div>

        <h3 className="exp-band__role-display">{item.role}</h3>
        <p className="exp-band__summary">{item.summary}</p>

        <div className="exp-band__metrics">
          {item.metrics.map((metric, idx) => (
            <div key={metric.label} className="exp-metric">
              <span className="exp-metric__val mono">
                {formatMetric(metric, values[idx] ?? metric.target)}
              </span>
              <span className="exp-metric__lbl">{metric.label}</span>
            </div>
          ))}
        </div>

        <div className="exp-band__stack">{item.stack}</div>
      </div>
    </article>
  );
}

export function ExperienceSection() {
  return (
    <section id="experience" className="experience" aria-label="Experience">
      {EXPERIENCE.map((item, idx) => (
        <ExperienceBand key={item.id} item={item} isFirst={idx === 0} />
      ))}
    </section>
  );
}
