import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '../lib/motion';
import type { RunEgg } from './stage';
import { EGG_COUNT, EGGS, wordReader, type EggId, type Typed } from './words';

const STORE = 'eggs-found';
const NOTE_MS = 6000;

/** Drawn over the name, so the page goes there first and leaving the hero ends them. */
const IN_HERO: EggId[] = ['scan', 'life', 'snake', 'signalwake', 'bricksmith'];
/** Nothing is left of these without movement. */
const ALL_MOTION: EggId[] = ['life', 'signalwake', 'bricksmith'];

function readFound(): EggId[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? '[]') as string[];
    return saved.filter((id): id is EggId => id in EGGS);
  } catch {
    return [];
  }
}

/** Smooth scrolling has no reliable end event, so this waits until the page stops moving. */
async function goTo(id: string) {
  document.getElementById(id)?.scrollIntoView();
  let last = NaN;
  for (let still = 0; still < 4; ) {
    await new Promise(requestAnimationFrame);
    still = window.scrollY === last ? still + 1 : 0;
    last = window.scrollY;
  }
}

export interface EggNote {
  id: EggId;
  text: string;
  /** True while there is something to stop. */
  running: boolean;
}

export function useEggs() {
  const [note, setNote] = useState<EggNote | null>(null);
  const [found, setFound] = useState(readFound);
  /** Requests that a section carries out itself. Each count goes up by one per request. */
  const [asked, setAsked] = useState({ sort: 0, undo: 0, company: { name: '' } });
  const countRef = useRef<HTMLSpanElement | null>(null);
  const stopRef = useRef<() => void>(() => {});
  const turnRef = useRef(0);
  const timerRef = useRef(0);

  const fadeNote = useCallback(() => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setNote(null), NOTE_MS);
  }, []);

  /** Ends whatever is running. */
  const stop = useCallback(() => {
    turnRef.current += 1;
    stopRef.current();
    stopRef.current = () => {};
    window.clearTimeout(timerRef.current);
    if (countRef.current) countRef.current.textContent = '';
    setNote(null);
  }, []);

  const run = useCallback(
    async ({ id, company }: Typed, source?: HTMLElement) => {
      stop();
      const turn = turnRef.current;
      setFound((known) => {
        const next = known.includes(id) ? known : [...known, id];
        try {
          localStorage.setItem(STORE, JSON.stringify(next));
        } catch {
          // Private windows can refuse. The count then lasts until the page closes.
        }
        return next;
      });
      const tell = (text: string) => {
        setNote({ id, text, running: false });
        fadeNote();
      };

      if (id === 'light') {
        const toggle = () => {
          const isLight = document.documentElement.classList.toggle('is-light');
          flushSync(() => tell(isLight ? 'Colors inverted. Type it again to go back.' : 'Colors restored.'));
        };
        // The new palette rises from the bottom, like every other fill on the page.
        if (document.startViewTransition && !prefersReducedMotion()) document.startViewTransition(toggle);
        else toggle();
        return;
      }
      if (id === 'sort' || id === 'undo') {
        void goTo(id === 'sort' ? 'top' : 'education');
        setAsked((counts) => ({ ...counts, [id]: counts[id] + 1 }));
        if (prefersReducedMotion()) tell('Done without the animation, because your device asks for less of it.');
        else if (id === 'sort') tell('A new order, and one of three algorithms to fix it.');
        else tell(matchMedia('(max-width: 900px)').matches ? 'Education fills itself in again.' : 'Education is a paragraph again.');
        return;
      }
      if (id === 'hire' || id === 'company') {
        if (company) setAsked((counts) => ({ ...counts, company: { name: company } }));
        tell(company ? `Filled in ${company}. The rest is up to you.` : id === 'hire' ? 'Skipped to the end.' : 'Your company goes in the second blank.');
        void goTo('contact');
        const blanks = document.querySelectorAll<HTMLInputElement>('#contact input');
        blanks[id === 'company' && !company ? 1 : 0].focus({ preventScroll: true });
        return;
      }
      if (ALL_MOTION.includes(id) && prefersReducedMotion()) {
        tell('This one is all movement, and your device asks for less.');
        return;
      }

      const { load } = EGGS[id] as { load: () => Promise<{ default: RunEgg }> };
      let start: RunEgg;
      try {
        [{ default: start }] = await Promise.all([
          load(),
          IN_HERO.includes(id)
            ? goTo('top')
            : id === 'tacitus' && window.scrollY < window.innerHeight / 2
              ? goTo('experience')
              : undefined,
        ]);
      } catch {
        tell('That one didn’t load. Check your connection and type it again.');
        return;
      }
      if (turn !== turnRef.current) return;
      stopRef.current = start({
        source,
        // Eggs measure the note, so it has to be on the page when this returns.
        say: (text) => flushSync(() => setNote({ id, text, running: true })),
        count: (text) => {
          if (countRef.current) countRef.current.textContent = text;
        },
        done: stop,
      });
    },
    [fadeNote, stop]
  );

  useEffect(() => {
    const read = wordReader();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return stop();
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea')) return;
      if (document.querySelector('.mobile-drawer')) return;
      const { egg, partway } = read(e.key);
      // Keeps the last letter out of a field that the word moves focus to, and a space from scrolling.
      if (egg || partway) e.preventDefault();
      if (egg) void run(egg);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [run, stop]);

  // Resizing, using the top bar or scrolling away from the hero ends what was drawn for the old view.
  useEffect(() => {
    if (!note?.running) return;
    const { innerWidth, innerHeight } = window;
    const onResize = () => {
      // A phone's address bar changes the height a little while scrolling.
      if (window.innerWidth !== innerWidth || Math.abs(window.innerHeight - innerHeight) > 140) stop();
    };
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('.site-header')) stop();
    };
    const onScroll = () => {
      if (IN_HERO.includes(note.id) && window.scrollY > window.innerHeight * 0.3) stop();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onClick);
    };
  }, [note, stop]);

  return { note, countRef, found: found.length, total: EGG_COUNT, asked, run, stop };
}
