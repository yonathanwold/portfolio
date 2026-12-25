import { useEffect, useRef, useState } from 'react';
import { HERO_CODE_LEFT, HERO_CODE_RIGHT, SITE } from '../data/portfolio';
import { ArrowDownIcon, ArrowUpRightIcon } from './Icons';

const FIRST = SITE.firstName;
const LAST = SITE.lastName;

/**
 * Locked T2 SNAPPY + H4 RIGHT CODE hero:
 * - Fixed 89svh layout height (zero document reflow / CLS).
 * - Snappy typing (38ms / 34ms) with persistent blinking 4px caret.
 * - Authentic right-side code scrolls downward and pauses automatically when offscreen.
 * - Bottom links stay non-interactive until revealed; early scroll settles immediately.
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [firstLen, setFirstLen] = useState(0);
  const [lastLen, setLastLen] = useState(0);
  const [activeLine, setActiveLine] = useState<'first' | 'last'>('first');
  const [introDone, setIntroDone] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const finishImmediately = () => {
      setFirstLen(FIRST.length);
      setLastLen(LAST.length);
      setActiveLine('last');
      setIntroDone(true);
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishImmediately();
      return;
    }

    let cancelled = false;
    const timers: number[] = [];

    const onEarlyScroll = () => {
      if (window.scrollY > 12) {
        cancelled = true;
        timers.forEach((id) => window.clearTimeout(id));
        finishImmediately();
        window.removeEventListener('scroll', onEarlyScroll);
      }
    };

    window.addEventListener('scroll', onEarlyScroll, { passive: true });

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    async function runSequence() {
      await wait(110);
      for (let i = 1; i <= FIRST.length; i += 1) {
        if (cancelled) return;
        setFirstLen(i);
        await wait(38);
      }
      await wait(100);
      if (cancelled) return;
      setActiveLine('last');
      for (let i = 1; i <= LAST.length; i += 1) {
        if (cancelled) return;
        setLastLen(i);
        await wait(34);
      }
      await wait(160);
      if (cancelled) return;
      setIntroDone(true);
      window.removeEventListener('scroll', onEarlyScroll);
    }

    runSequence();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('scroll', onEarlyScroll);
    };
  }, []);

  // Pause downward code scroll when Hero leaves viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const leftCode = HERO_CODE_LEFT.join('\n');
  const rightCode = HERO_CODE_RIGHT.join('\n');

  return (
    <section
      id="top"
      ref={sectionRef}
      className={`hero${introDone ? ' is-revealed' : ''}${inView ? '' : ' is-offscreen'}`}
      aria-label="Introduction"
    >
      <div className="hero__code" aria-hidden="true">
        <div className="hero__code-viewport hero__code-viewport--left">
          <div className="hero__code-track hero__code-track--left">
            <pre className="hero__code-col">{leftCode}</pre>
            <pre className="hero__code-col">{leftCode}</pre>
          </div>
        </div>
        <div className="hero__code-viewport hero__code-viewport--right">
          <div className="hero__code-track hero__code-track--right">
            <pre className="hero__code-col">{rightCode}</pre>
            <pre className="hero__code-col">{rightCode}</pre>
          </div>
        </div>
      </div>

      <div className="hero__content">
        <p className="hero__identity">{SITE.identityLine}</p>

        <h1 className="hero__name">
          <span className="sr-only">
            {FIRST} {LAST}
          </span>
          <span className="hero__line-wrap" aria-hidden="true">
            <span className="hero__typed">
              {FIRST.slice(0, firstLen)}
              {activeLine === 'first' && <span className="hero__caret" />}
            </span>
          </span>
          <span className="hero__line-wrap hero__line-wrap--offset" aria-hidden="true">
            <span className="hero__typed">
              {LAST.slice(0, lastLen)}
              {activeLine === 'last' && (
                <span className="hero__caret hero__caret--blink" />
              )}
            </span>
          </span>
        </h1>
      </div>

      <div className="hero__bottom" aria-hidden={!introDone}>
        <div className="hero__links">
          <a
            href={SITE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="u-link u-link--dark"
            tabIndex={introDone ? undefined : -1}
          >
            <span>GitHub</span>
            <ArrowUpRightIcon />
          </a>
          <a
            href={SITE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="u-link u-link--dark"
            tabIndex={introDone ? undefined : -1}
          >
            <span>LinkedIn</span>
            <ArrowUpRightIcon />
          </a>
          <a
            href={`mailto:${SITE.email}`}
            className="u-link u-link--dark"
            tabIndex={introDone ? undefined : -1}
          >
            <span>Email</span>
            <ArrowUpRightIcon />
          </a>
        </div>

        <a
          href="#about"
          className="hero__scroll"
          tabIndex={introDone ? undefined : -1}
        >
          <ArrowDownIcon className="icon hero__scroll-icon" />
          <span>Scroll</span>
        </a>
      </div>
    </section>
  );
}
