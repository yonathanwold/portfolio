import { hero, heroRoom, letters, type RunEgg } from './stage';

const FALL_MS = 900;
const REST_MS = 900;
const STEP_MS = 95;
const FLY_MS = 420;
const BIN = 12;

/** The name comes apart into 19 pieces, lands in a pile and is put back one piece at a time. */
const bricksmith: RunEgg = ({ say, count, done }) => {
  const floor = heroRoom().bottom;
  const pieces = letters();
  /** Height of the pile under every 12 pixels of floor. */
  const pile: number[] = [];
  const running: Animation[] = [];
  const timers: number[] = [];

  hero().classList.add('is-apart');
  const edge = document.querySelector('.hero__main')!.getBoundingClientRect();
  say(`${pieces.length} parts.`);
  // The lowest letters land first.
  const boxes = pieces.map((el) => ({ el, box: el.getBoundingClientRect() }));
  const landed = [...boxes]
    .sort((a, b) => b.box.bottom - a.box.bottom)
    .map(({ el, box }) => {
      const dx = Math.max(edge.left - box.left, Math.min(edge.right - box.right, (Math.random() - 0.5) * 120));
      const spin = (Math.random() - 0.5) * 150;
      const first = Math.floor((box.left + dx) / BIN);
      const last = Math.floor((box.right + dx) / BIN);
      let under = 0;
      for (let bin = first; bin <= last; bin += 1) under = Math.max(under, pile[bin] ?? 0);
      for (let bin = first; bin <= last; bin += 1) pile[bin] = under + box.width * 0.42;
      const dy = Math.max(0, floor - box.bottom - under);
      return { el, dx, dy, spin };
    });

  // Each letter already has a transform that puts it in its place, so every move is added to that.
  const moved = (el: HTMLElement, dx: number, dy: number, spin: number) =>
    `translate(${dx}px, ${dy}px) ${el.style.transform} rotate(${spin}deg)`;

  landed.forEach(({ el, dx, dy, spin }) => {
    const bounce = Math.min(26, dy * 0.12);
    running.push(
      el.animate(
        [
          { transform: moved(el, 0, 0, 0), easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
          { transform: moved(el, dx, dy, spin * 0.9), offset: 0.62, easing: 'ease-out' },
          { transform: moved(el, dx * 1.04, dy - bounce, spin * 1.04), offset: 0.78, easing: 'ease-in' },
          { transform: moved(el, dx, dy, spin) },
        ],
        { duration: FALL_MS, delay: Math.random() * 220, fill: 'both' }
      )
    );
  });

  pieces.forEach((el, i) => {
    timers.push(
      window.setTimeout(() => {
        const { dx, dy, spin } = landed.find((piece) => piece.el === el)!;
        running.push(
          el.animate([{ transform: moved(el, dx, dy, spin) }, { transform: moved(el, 0, 0, 0) }], {
            duration: FLY_MS,
            easing: 'cubic-bezier(0.2, 1, 0.3, 1)',
            fill: 'both',
          })
        );
        count(`Step ${i + 1} of ${pieces.length}`);
      }, FALL_MS + 220 + REST_MS + i * STEP_MS)
    );
  });
  timers.push(window.setTimeout(done, FALL_MS + 220 + REST_MS + pieces.length * STEP_MS + FLY_MS + 600));

  return () => {
    timers.forEach(window.clearTimeout);
    running.forEach((animation) => animation.cancel());
    hero().classList.remove('is-apart');
  };
};

export default bricksmith;
