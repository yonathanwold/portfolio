import { useCallback, useEffect, useRef, useState } from 'react';
import { ABOUT, EDUCATION, SITE } from '../data/portfolio';
import { ArrowDownIcon, ArrowUpRightIcon } from './Icons';

interface LineRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Measure exact rendered text lines of the headline relative to its isolated stage box. */
function measureTextLines(el: HTMLElement, stage: HTMLElement): LineRect[] {
  const stageRect = stage.getBoundingClientRect();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNode = walker.nextNode();
  if (!textNode) return [];

  const range = document.createRange();
  range.selectNodeContents(textNode);
  const raw = Array.from(range.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
  if (raw.length === 0) return [];

  // Merge fragments sharing the same baseline into one tight bar per visual line
  const merged: LineRect[] = [];
  for (const r of raw) {
    const prev = merged[merged.length - 1];
    const relTop = r.top - stageRect.top;
    const relLeft = r.left - stageRect.left;
    if (prev && Math.abs(relTop - prev.top) < 8) {
      const right = Math.max(prev.left + prev.width, relLeft + r.width);
      prev.left = Math.min(prev.left, relLeft);
      prev.width = right - prev.left;
      prev.height = Math.max(prev.height, r.height);
    } else {
      merged.push({
        left: relLeft,
        top: relTop,
        width: r.width,
        height: r.height,
      });
    }
  }
  return merged;
}

export function AboutSection() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  const [lines, setLines] = useState<LineRect[]>([]);

  const applyFinalState = useCallback((measured: LineRect[]) => {
    measured.forEach((_, idx) => {
      const bar = barRefs.current[idx];
      if (bar) bar.style.transform = 'scaleX(1)';
    });
    if (cursorRef.current) {
      cursorRef.current.style.opacity = '0';
    }
  }, []);

  const runSelectionSweep = useCallback((measured: LineRect[]) => {
    if (!measured.length) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      completedRef.current = true;
      applyFinalState(measured);
      return;
    }

    // Reset bars to zero width before starting cursor drag
    measured.forEach((_, idx) => {
      const bar = barRefs.current[idx];
      if (bar) bar.style.transform = 'scaleX(0)';
    });

    const totalWidth = measured.reduce((sum, l) => sum + l.width, 0) || 1;
    const sweepMs = 2600;
    const enterMs = 360;
    const holdMs = 360;
    const fadeMs = 520;
    const start = performance.now();

    // Precompute cumulative normalized progress intervals per line
    let acc = 0;
    const spans = measured.map((l) => {
      const frac = l.width / totalWidth;
      const from = acc;
      acc += frac;
      return { from, to: acc, line: l };
    });

    const cur = cursorRef.current;

    const frame = (now: number) => {
      const elapsed = now - start;

      // Phase 1: Cursor glides in softly to start of line 1
      if (elapsed < enterMs) {
        const p = 1 - Math.pow(1 - elapsed / enterMs, 3);
        const first = measured[0];
        if (cur) {
          const x = first.left - 18 * (1 - p);
          const y = first.top + first.height * 0.5 + 14 * (1 - p);
          cur.style.opacity = String(p);
          cur.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        }
        rafRef.current = requestAnimationFrame(frame);
        return;
      }

      // Phase 2: Drag across each wrapped line proportional to pixel width
      const dragT = Math.min(1, (elapsed - enterMs) / sweepMs);
      const eased = dragT < 0.5
        ? 2 * dragT * dragT * 0.92 + dragT * 0.08
        : (1 - Math.pow(-2 * dragT + 2, 2.3) / 2) * 0.92 + dragT * 0.08;

      let curX = measured[0].left;
      let curY = measured[0].top + measured[0].height * 0.5;

      spans.forEach((sp, idx) => {
        const bar = barRefs.current[idx];
        const local = Math.min(1, Math.max(0, (eased - sp.from) / Math.max(0.0001, sp.to - sp.from)));
        if (bar) bar.style.transform = `scaleX(${local.toFixed(4)})`;
        if (eased >= sp.from && (eased <= sp.to || idx === spans.length - 1)) {
          curX = sp.line.left + sp.line.width * local;
          curY = sp.line.top + sp.line.height * 0.5;
        }
      });

      if (cur) {
        cur.style.opacity = '1';
        cur.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      }

      if (elapsed < enterMs + sweepMs + holdMs) {
        rafRef.current = requestAnimationFrame(frame);
        return;
      }

      // Phase 3: Cursor fades softly away leaving crisp permanent highlight
      const fadeT = Math.min(1, (elapsed - enterMs - sweepMs - holdMs) / fadeMs);
      if (cur) {
        cur.style.opacity = String(1 - fadeT);
        cur.style.transform = `translate3d(${curX.toFixed(1)}px, ${(curY + 6 * fadeT).toFixed(1)}px, 0)`;
      }

      if (fadeT < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        completedRef.current = true;
        applyFinalState(measured);
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  }, [applyFinalState]);

  const measure = useCallback(() => {
    if (!textRef.current || !stageRef.current) return [];
    const next = measureTextLines(textRef.current, stageRef.current);
    setLines(next);
    return next;
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const initial = measure();
    const ro = new ResizeObserver(() => {
      const m = measure();
      if (completedRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        requestAnimationFrame(() => applyFinalState(m));
      }
    });
    ro.observe(stage);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const m = measure();
        if (completedRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          requestAnimationFrame(() => applyFinalState(m));
        }
      });
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      completedRef.current = true;
      startedRef.current = true;
      requestAnimationFrame(() => applyFinalState(initial));
      return () => ro.disconnect();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || startedRef.current) return;
        startedRef.current = true;
        observer.disconnect();
        const m = measure();
        window.setTimeout(() => runSelectionSweep(m), 380);
      },
      { threshold: 0.32 }
    );
    observer.observe(stage);

    return () => {
      observer.disconnect();
      ro.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [applyFinalState, measure, runSelectionSweep]);

  const handleReplay = () => {
    completedRef.current = false;
    startedRef.current = true;
    const m = measure();
    requestAnimationFrame(() => runSelectionSweep(m));
  };

  return (
    <section id="about" className="about" aria-label="About">
      <div className="about__inner">
        <div className="about__bar">
          <h2 className="about__label">About</h2>
          <span className="about__meta">{ABOUT.location}</span>
        </div>

        <div className="about__grid">
          <div
            ref={stageRef}
            className="about__headline-stage"
            onClick={handleReplay}
            role="button"
            tabIndex={0}
            aria-label="Replay headline highlight animation"
            title="Click to replay highlight"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleReplay();
              }
            }}
          >
            <p className="about__headline">
              <span ref={textRef} className="about__headline-text">
                {ABOUT.headline}
              </span>
            </p>

            {/* Exact per-line difference-blend highlight slabs: zero duplicate text, 100% crisp inversion */}
            <div className="about__hl-layer" aria-hidden="true">
              {lines.map((line, idx) => (
                <span
                  key={`${idx}-${Math.round(line.top)}`}
                  ref={(node) => { barRefs.current[idx] = node; }}
                  className="about__hl-bar"
                  style={{
                    left: `${line.left - 7}px`,
                    top: `${line.top - 1}px`,
                    width: `${line.width + 14}px`,
                    height: `${line.height + 3}px`,
                    transform: completedRef.current ? 'scaleX(1)' : 'scaleX(0)',
                  }}
                />
              ))}
            </div>

            {/* Minimalist precision I-beam selection cursor */}
            <div ref={cursorRef} className="about__cursor" aria-hidden="true">
              <svg width="16" height="32" viewBox="0 0 16 32" fill="none">
                <path
                  d="M4.5 2.5h7M8 2.5v27M4.5 29.5h7"
                  stroke="#f6f5f1"
                  strokeWidth="4"
                  strokeLinecap="square"
                />
                <path
                  d="M4.5 2.5h7M8 2.5v27M4.5 29.5h7"
                  stroke="#0a0b0d"
                  strokeWidth="1.65"
                  strokeLinecap="square"
                />
              </svg>
            </div>
          </div>

          <div className="about__side">
            <div className="about__prose">
              {ABOUT.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            <div className="about__foot">
              <span className="about__school">
                {EDUCATION.school} · Expected {EDUCATION.expected}
              </span>
              <div className="about__links">
                <a
                  href={SITE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="u-link u-link--light"
                >
                  <span>GitHub</span>
                  <ArrowUpRightIcon />
                </a>
                <a
                  href={SITE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="u-link u-link--light"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRightIcon />
                </a>
                <a
                  href="#education"
                  className="u-link u-link--light u-link--down"
                >
                  <span>Education</span>
                  <ArrowDownIcon />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
