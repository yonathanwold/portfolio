import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { HERO_CODE_LEFT, HERO_CODE_RIGHT, SITE } from '../data/portfolio';
import type { Typed } from '../eggs/words';
import { prefersReducedMotion } from '../lib/motion';
import { ALGORITHMS, type Algorithm } from '../sorts';
import type { Step } from '../sorts/step';
import { ArrowDownIcon, ArrowUpRightIcon } from './Icons';

const FIRST = SITE.firstName;
const LETTERS = [...FIRST, ...SITE.lastName];
const COUNT = LETTERS.length;
const SORTED = LETTERS.map((_, i) => i);

const TYPE_MS = 48;
const BOGO_TRIES = 12;
/** 19 letters have 19! orders. */
const BOGO_RESULT = `Stopped after ${BOGO_TRIES} shuffles. These 19 letters can be ordered 633,568,231,296,000 ways.`;
const LINE = 0.94; // em

/** Between midnight and five, one comment knows it. */
const HOUR = new Date().getHours();
const LEFT_CODE = [
  ...HERO_CODE_LEFT.map((line) =>
    line === '# TODO: sleep' && HOUR < 5 ? `# it is ${HOUR || 12} am where you are. TODO: sleep, both of us` : line
  ),
  '',
];

const LINK_ITEMS = [
  { label: 'Résumé', href: SITE.resumePath },
  { label: 'GitHub', href: SITE.github },
  { label: 'LinkedIn', href: SITE.linkedin },
  { label: 'Email', href: `mailto:${SITE.email}` },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

function describe(steps: Step[]) {
  const looks = steps.filter(({ kind }) => kind === 'look').length;
  return `${plural(looks, 'comparison')} and ${plural(steps.length - looks, 'swap')}.`;
}

function shuffled() {
  const a = [...SORTED];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface CodeColumnProps {
  lines: string[];
  /** Seconds for the column to drift past once. */
  seconds: number;
  codeRef?: RefObject<HTMLDivElement | null>;
  onWord: (word: Typed) => void;
}

const isNote = (line: string) => /^\s*(#|\/\/)/.test(line);
/** The word a comment tells the reader to type. */
const wordIn = (line: string) =>
  isNote(line) ? /type "(\w+)"/i.exec(line)?.[1] ?? (line.includes('your company') ? 'company' : undefined) : undefined;

/** Two copies of the same code drift down without a seam. The copy on screen at load types itself in. */
function CodeColumn({ lines, seconds, codeRef, onWord }: CodeColumnProps) {
  const copy = (typing: boolean) => (
    <pre className={typing ? 'is-typing' : undefined}>
      {lines.map((line, i) => {
        const word = wordIn(line);
        return (
          <span
            key={i}
            className={isNote(line) ? `is-note${word ? ' is-word' : ''}` : undefined}
            style={typing ? ({ '--i': i } as CSSProperties) : undefined}
            // Phones have no keyboard to type a word on, so its comment can be tapped
            onClick={word ? () => onWord({ id: word as Typed['id'] }) : undefined}
          >
            {line || ' '}
          </span>
        );
      })}
    </pre>
  );
  return (
    <div className="hero__code-col">
      <div ref={codeRef} className="hero__code-track" style={{ animationDuration: `${seconds}s` }}>
        {copy(false)}
        {copy(true)}
      </div>
    </div>
  );
}

interface HeroProps {
  /** Goes up each time "sort" is typed. */
  sortAsked: number;
  onWord: (word: Typed) => void;
  /** Ends anything drawn over the name before a sort moves it. */
  onSort: () => void;
}

export function Hero({ sortAsked, onWord, onSort }: HeroProps) {
  const ghostRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const letterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const caretRef = useRef<HTMLSpanElement | null>(null);
  const codeRef = useRef<HTMLDivElement | null>(null);
  /** In em: each letter's advance, its kerning to the next letter, the last name's width and its indent. */
  const metricsRef = useRef<{ width: number[]; kern: number[]; last: number; indent: number } | null>(null);
  const orderRef = useRef<number[]>(SORTED);
  const stopRef = useRef<() => void>(() => {});

  const [algorithm, setAlgorithm] = useState<Algorithm>(ALGORITHMS[0]);
  const [result, setResult] = useState('');
  /** True once the name is typed. The sort line and the arrow appear, and About rises into view. */
  const [settled, setSettled] = useState(false);
  const [inView, setInView] = useState(true);

  const measure = useCallback(() => {
    const first = ghostRefs.current[0];
    if (!first) return;
    const em = parseFloat(getComputedStyle(first).fontSize);
    const width = LETTERS.map((_, i) => (letterRefs.current[i]?.getBoundingClientRect().width ?? 0) / em);
    const left = ghostRefs.current.map((el) => (el?.getBoundingClientRect().left ?? 0) / em);
    const kern = LETTERS.map((_, i) =>
      i === FIRST.length - 1 || i === COUNT - 1 ? 0 : left[i + 1] - left[i] - width[i]
    );
    const last = SORTED.slice(FIRST.length).reduce((sum, i) => sum + width[i] + kern[i], 0);
    metricsRef.current = { width, kern, last, indent: left[FIRST.length] - left[0] };
  }, []);

  /** Puts every letter where `order` says it is. `shown` letters are visible, `caretAt` is a slot. */
  const paint = useCallback((order: number[], caretAt = COUNT, shown = COUNT) => {
    const metrics = metricsRef.current;
    if (!metrics) return;
    const advance = (key: number, slot: number) =>
      metrics.width[key] + (order[slot + 1] === key + 1 ? metrics.kern[key] : 0);
    // Some orders put every wide letter on the second line. Close it up so it still fits.
    const second = order.reduce((sum, key, slot) => (slot < FIRST.length ? sum : sum + advance(key, slot)), 0);
    const squeeze = Math.min(1, metrics.last / second);
    let x = 0;
    let caretX = 0;
    order.forEach((key, slot) => {
      if (slot === FIRST.length) x = metrics.indent;
      if (slot === caretAt) caretX = x;
      const el = letterRefs.current[key];
      const row = slot < FIRST.length ? 0 : 1;
      if (el) {
        el.style.transform = `translate(${x.toFixed(4)}em, ${row * LINE}em)`;
        el.style.visibility = slot < shown ? 'visible' : 'hidden';
        el.classList.toggle('is-home', key === slot);
      }
      x += advance(key, slot) * (slot < FIRST.length ? 1 : squeeze);
    });
    if (caretAt >= COUNT) caretX = x + 0.07;
    if (caretRef.current) {
      const row = caretAt < FIRST.length ? 0 : 1;
      caretRef.current.style.transform = `translate(${caretX.toFixed(4)}em, ${row * LINE}em)`;
      caretRef.current.style.visibility = 'visible';
    }
  }, []);

  const light = useCallback((line: number | undefined) => {
    codeRef.current?.querySelectorAll('pre').forEach((copy) => {
      for (let i = 0; i < copy.children.length; i += 1) copy.children[i].classList.toggle('is-running', i === line);
    });
  }, []);

  const settle = useCallback(() => {
    stopRef.current();
    orderRef.current = [...SORTED];
    paint(SORTED);
    light(undefined);
    caretRef.current?.classList.add('is-idle');
    setSettled(true);
  }, [light, paint]);

  /** Runs the sort against the clock, a few steps per frame, so every algorithm fits its time. */
  const run = useCallback(
    (algo: Algorithm, order: number[], delay: number, onDone?: () => void) => {
      stopRef.current();
      orderRef.current = order;
      caretRef.current?.classList.remove('is-idle');

      const isBogo = algo.id === 'bogosort';
      let total = 0;
      if (isBogo) total = BOGO_TRIES;
      else for (const _ of algo.run([...order])) total += 1;

      const steps = algo.run(order);
      const taken: Step[] = [];
      let rafId = 0;
      let start = 0;

      const frame = (now: number) => {
        start ||= now + delay;
        const due = Math.min(total, Math.floor(((now - start) / algo.ms) * total));
        let last: Step | undefined;
        while (taken.length < due) {
          const next = steps.next();
          if (next.done) break;
          last = next.value;
          taken.push(last);
        }
        if (last) {
          paint(order, isBogo ? COUNT : last.at);
          light(algo.lineOf[last.kind]);
        }
        if (taken.length < total) {
          rafId = requestAnimationFrame(frame);
          return;
        }
        if (isBogo) {
          setResult(BOGO_RESULT);
          light(undefined);
        } else {
          settle();
          setResult(describe(taken));
        }
        onDone?.();
      };

      rafId = requestAnimationFrame(frame);
      stopRef.current = () => cancelAnimationFrame(rafId);
    },
    [light, paint, settle]
  );

  const sortWith = (algo: Algorithm) => {
    setAlgorithm(algo);
    if (prefersReducedMotion()) {
      setResult(algo.id === 'bogosort' ? BOGO_RESULT : describe([...algo.run(shuffled())]));
      return;
    }
    setResult('');
    const order = shuffled();
    paint(order);
    run(algo, order, 420, () => {
      if (algo.id !== 'bogosort') return;
      // Bogosort will not finish, so quicksort puts the name back.
      const timer = window.setTimeout(() => {
        setAlgorithm(ALGORITHMS[0]);
        run(ALGORITHMS[0], orderRef.current, 200);
      }, 3200);
      stopRef.current = () => window.clearTimeout(timer);
    });
  };

  // Typing "sort" picks one that can finish.
  const sortWithRef = useRef(sortWith);
  sortWithRef.current = sortWith;
  useEffect(() => {
    if (sortAsked) sortWithRef.current(ALGORITHMS[Math.floor(Math.random() * 3)]);
  }, [sortAsked]);

  // The opening: the name is typed in.
  useLayoutEffect(() => {
    let cancelled = false;
    let timer = 0;
    const wait = (ms: number) => new Promise<void>((resolve) => (timer = window.setTimeout(resolve, ms)));

    // Never make anyone wait: scrolling, or arriving at a section link, ends the opening.
    const onScroll = () => {
      if (window.scrollY <= 12) return;
      cancelled = true;
      window.removeEventListener('scroll', onScroll);
      if (!metricsRef.current) measure();
      settle();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    (async () => {
      await Promise.race([document.fonts.ready, wait(600)]);
      if (cancelled) return;
      measure();
      if (prefersReducedMotion()) {
        settle();
        return;
      }
      for (let i = 0; i <= COUNT; i += 1) {
        if (cancelled) return;
        paint(SORTED, i, i);
        await wait(TYPE_MS);
      }
      if (cancelled) return;
      window.removeEventListener('scroll', onScroll);
      settle();
    })();

    // If the font arrives after the letters were measured, measure them again.
    const onFonts = () => {
      if (!metricsRef.current) return;
      measure();
      paint(orderRef.current);
    };
    document.fonts.addEventListener('loadingdone', onFonts);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      document.fonts.removeEventListener('loadingdone', onFonts);
      stopRef.current();
    };
  }, [measure, paint, run, settle]);

  // A run left behind by scrolling finishes at once.
  const sectionRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (!entry.isIntersecting && metricsRef.current) settle();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [settle]);

  // The running file comes first, so its lit line is on screen while it runs.
  const sortCode = useMemo(
    () => [
      ...[algorithm, ...ALGORITHMS.filter((other) => other !== algorithm)].flatMap(({ lines }) => [...lines, '']),
      ...HERO_CODE_RIGHT,
      '',
    ],
    [algorithm]
  );

  return (
    <section
      id="top"
      ref={sectionRef}
      className={`hero band--black${settled ? ' is-settled' : ''}${inView ? '' : ' is-offscreen'}`}
      aria-label="Introduction"
    >
      <div className="hero__code" aria-hidden="true">
        <CodeColumn lines={LEFT_CODE} seconds={110} onWord={onWord} />
        <CodeColumn key={algorithm.id} lines={sortCode} seconds={230} codeRef={codeRef} onWord={onWord} />
      </div>

      <div className="hero__main">
        <h1 className="sr-only">{SITE.fullName}</h1>
        <div className="hero__name" aria-hidden="true">
          <div className="hero__ghost">
            {[FIRST, SITE.lastName].map((word, w) => (
              <div key={word}>
                {[...word].map((letter, i) => (
                  <span key={i} ref={(el) => { ghostRefs.current[w * FIRST.length + i] = el; }}>
                    {letter}
                  </span>
                ))}
              </div>
            ))}
          </div>
          {LETTERS.map((letter, key) => (
            <span key={key} ref={(el) => { letterRefs.current[key] = el; }} className="hero__letter">
              {letter}
            </span>
          ))}
          <span ref={caretRef} className="hero__caret" />
        </div>

        <div className="hero__lab">
          <p>
            Sort my name with{' '}
            {ALGORITHMS.map((algo, i) => (
              <Fragment key={algo.id}>
                <span className="hero__algo">
                  <button
                    type="button"
                    className="link"
                    aria-pressed={algo.id === algorithm.id}
                    onClick={() => {
                      onSort();
                      sortWith(algo);
                    }}
                  >
                    {algo.label}
                  </button>
                  {i < ALGORITHMS.length - 2 ? ',' : i === ALGORITHMS.length - 1 ? '.' : ''}
                </span>
                {i === ALGORITHMS.length - 2 ? ' or ' : ' '}
              </Fragment>
            ))}
          </p>
          <p className="hero__result" role="status">
            {result}
          </p>
        </div>
      </div>

      <div className="hero__foot">
        <div className="hero__links">
          {LINK_ITEMS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className="link"
              {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
            >
              <span>{label}</span>
              <ArrowUpRightIcon />
            </a>
          ))}
        </div>
        <a href="#about" className="hero__scroll link">
          <ArrowDownIcon />
          <span>Scroll</span>
        </a>
      </div>
    </section>
  );
}
