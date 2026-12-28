import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { EDUCATION } from '../data/portfolio';
import { prefersReducedMotion } from '../lib/motion';
import { IBeamIcon } from './Icons';
import { SectionHeading } from './SectionHeading';

const { facts, prose } = EDUCATION;
/** The sentences, split into plain text and the facts inside them. */
const PARTS = prose.split(/\{(\d)\}/).map((text, i) => (i % 2 ? { fact: Number(text) } : { text }));
/** One step per fact, then one to delete the words that are left. In milliseconds. */
const STEP_MS = [420, 300, 240, 250, 260, 340, 280, 240];
const STEPS = STEP_MS.length;
/** A moment to see the paragraph before the cursor starts. */
const READ_MS = 300;

/** Within a step: the text is selected, then carried to its row, then let go. */
const SELECTED = 0.38;
const LANDED = 0.8;
const RELEASED = 0.94;

/** Phones have no room for the paragraph, so the values are pasted straight into the table. */
const STACKED = '(max-width: 900px)';

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** How far through the steps the cursor is after `elapsed` milliseconds. */
function stepAt(elapsed: number) {
  let left = elapsed - READ_MS;
  for (let i = 0; i < STEPS; i += 1) {
    if (left < STEP_MS[i]) return i + Math.max(0, left / STEP_MS[i]);
    left -= STEP_MS[i];
  }
  return STEPS;
}

export function EducationSection({ undoAsked }: { undoAsked: number }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const proseRef = useRef<HTMLParagraphElement | null>(null);
  const pointerRef = useRef<HTMLSpanElement | null>(null);
  const sourceRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const valueRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [mode, setMode] = useState<'still' | 'paste' | 'edit'>(() => {
    if (prefersReducedMotion()) return 'still';
    return window.matchMedia(STACKED).matches ? 'paste' : 'edit';
  });

  useEffect(() => {
    if (mode === 'still') return;
    const query = window.matchMedia(STACKED);
    const onChange = () => setMode(query.matches ? 'paste' : 'edit');
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [mode]);

  /*
   * The section edits itself once, when it comes into view. A text cursor selects each fact in the
   * paragraph, cuts it and drops it into its row. Leaving the section finishes the edit.
   * Typing "undo" runs it again.
   */
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const text = proseRef.current;
    const pointer = pointerRef.current;
    if (mode === 'still' || !stage) return;

    /** Calls `start` once half of the section, or half of the screen, is showing it. */
    const watch = (start: () => void, finish: () => void) => {
      let started = false;
      const observer = new IntersectionObserver(
        ([entry]) => {
          const { intersectionRect, boundingClientRect, rootBounds } = entry;
          const room = Math.min(boundingClientRect.height, rootBounds?.height ?? Infinity);
          if (!started && intersectionRect.height >= room * 0.78) {
            started = true;
            start();
          } else if (!entry.isIntersecting && (started || boundingClientRect.top < 0)) {
            finish();
            observer.disconnect();
          }
        },
        { threshold: Array.from({ length: 41 }, (_, i) => i / 40) }
      );
      observer.observe(stage);
      return () => observer.disconnect();
    };

    if (mode === 'paste') {
      stage.classList.remove('is-pasting');
      return watch(
        () => stage.classList.add('is-pasting'),
        () => stage.classList.add('is-pasting')
      );
    }
    if (!text || !pointer) return;

    const values = valueRefs.current;
    let rafId = 0;
    let origin = { x: 0, y: 0 };
    let origins = -1;

    /** Selects the first `count` characters of every text part, in order. */
    const select = (el: HTMLElement, count: number) => {
      const full = el.dataset.text ?? '';
      const n = Math.round(clamp(count) * full.length);
      el.replaceChildren();
      if (n) {
        const mark = document.createElement('mark');
        mark.textContent = full.slice(0, n);
        el.append(mark);
      }
      if (n < full.length) el.append(full.slice(n));
    };

    const point = (x: number, y: number, opacity = 1) => {
      const box = stage.getBoundingClientRect();
      pointer.style.transform = `translate(${(x - box.left).toFixed(1)}px, ${(y - box.top).toFixed(1)}px)`;
      pointer.style.opacity = String(opacity);
    };

    const paint = (at: number) => {
      const step = Math.min(STEPS - 1, Math.floor(at));
      const t = clamp(at - step);
      const done = at >= STEPS;

      facts.forEach((_, k) => {
        const source = sourceRefs.current[k];
        const value = valueRefs.current[k];
        if (!source || !value) return;
        const cut = k < step || (k === step && t >= SELECTED);
        source.hidden = cut;
        if (!cut) select(source, k === step ? t / SELECTED : 0);
        value.style.opacity = cut ? '1' : '0';
        value.classList.toggle('is-held', k === step && cut && t < RELEASED);
        if (k !== step || !cut || t >= LANDED) value.style.transform = '';
      });

      const words = text.querySelectorAll<HTMLElement>('[data-glue]');
      const clearing = step === STEPS - 1;
      const total = [...words].reduce((sum, el) => sum + (el.dataset.text ?? '').length, 0);
      let left = clearing ? clamp(t / 0.55) * total : 0;
      words.forEach((el) => {
        const length = (el.dataset.text ?? '').length;
        select(el, left / length);
        left = Math.max(0, left - length);
      });
      text.style.visibility = done || (clearing && t > 0.7) ? 'hidden' : 'visible';

      if (at <= 0 || done || (clearing && t > 0.85)) {
        pointer.style.opacity = '0';
        return;
      }
      if (clearing || t < SELECTED) {
        const marks = text.querySelectorAll('mark');
        const rects = marks[marks.length - 1]?.getClientRects();
        const end = rects?.[rects.length - 1];
        if (end) point(end.right, end.top + end.height / 2);
        return;
      }

      // Carry the text from where it was cut to its row.
      const value = valueRefs.current[step];
      if (!value) return;
      if (origins !== step) {
        const source = sourceRefs.current[step];
        if (source) {
          source.hidden = false;
          const from = source.getClientRects()[0];
          source.hidden = true;
          const box = stage.getBoundingClientRect();
          origin = { x: from.left - box.left, y: from.top - box.top };
          origins = step;
        }
      }
      value.style.transform = '';
      const home = value.getBoundingClientRect();
      const box = stage.getBoundingClientRect();
      const move = 1 - ease(clamp((t - SELECTED) / (LANDED - SELECTED)));
      const dx = (origin.x - (home.left - box.left)) * move;
      const dy = (origin.y - (home.top - box.top)) * move;
      if (move > 0) value.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      const rects = value.getClientRects();
      const last = rects[rects.length - 1];
      point(last.right, last.top + last.height / 2);
    };

    const play = () => {
      const start = performance.now();
      const frame = (now: number) => {
        const at = stepAt(now - start);
        paint(at);
        if (at < STEPS) rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    };
    const finish = () => {
      cancelAnimationFrame(rafId);
      paint(STEPS);
    };

    paint(0);
    const unwatch = watch(play, finish);
    return () => {
      unwatch();
      cancelAnimationFrame(rafId);
      values.forEach((value) => value?.removeAttribute('style'));
    };
  }, [mode, undoAsked]);

  return (
    <section
      id="education"
      className={`edu band--black is-${mode}`}
      aria-label="Education"
    >
      <div ref={stageRef} className="edu__stage">
        <SectionHeading>Education</SectionHeading>
        <div className="edu__grid">
          <div className="edu__school">
            <h3 className="title">{EDUCATION.school}</h3>
            <p className="title-sub">{EDUCATION.college}</p>
            <p className="title-meta">{EDUCATION.location}</p>
            {mode === 'edit' && (
              <p ref={proseRef} className="edu__prose" aria-hidden="true">
                {PARTS.map((part, i) =>
                  part.fact === undefined ? (
                    <span key={i} data-glue data-text={part.text}>
                      {part.text}
                    </span>
                  ) : (
                    <span
                      key={i}
                      ref={(el) => { sourceRefs.current[part.fact] = el; }}
                      data-text={facts[part.fact].value}
                    >
                      {facts[part.fact].value}
                    </span>
                  )
                )}
              </p>
            )}
          </div>
          <dl className="facts">
            {facts.map(({ label, value }, k) => (
              <div key={label} className="facts__row" style={{ '--i': k } as CSSProperties}>
                <dt>{label}</dt>
                <dd>
                  <span ref={(el) => { valueRefs.current[k] = el; }} className="facts__value">
                    {value}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        {mode === 'edit' && (
          <span ref={pointerRef} className="edu__pointer" aria-hidden="true">
            <IBeamIcon />
          </span>
        )}
      </div>
    </section>
  );
}
