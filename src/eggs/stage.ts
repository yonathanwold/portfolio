export interface EggContext {
  /** Shows a sentence in the note, and reads it to screen readers. */
  say: (text: string) => void;
  /** Shows a number that changes too often to be read out. */
  count: (text: string) => void;
  /** Ends the egg. */
  done: () => void;
  /** The element that was clicked, if a click started it. */
  source?: HTMLElement;
}

/** Starts an egg and returns the function that clears it away. */
export type RunEgg = (ctx: EggContext) => () => void;

export const hero = () => document.querySelector<HTMLElement>('.hero')!;
export const letters = () => [...document.querySelectorAll<HTMLElement>('.hero__letter')];

/** The part of the hero between the top bar and the links. */
export function heroRoom() {
  const top = document.querySelector('.site-header')!.getBoundingClientRect().bottom;
  const { bottom } = hero().getBoundingClientRect();
  const foot = document.querySelector('.hero__foot')!.getBoundingClientRect().top;
  return { top, bottom: Math.min(bottom, foot - 12) };
}

export const canHover = () => matchMedia('(hover: hover)').matches;

/** Where the note is, so nothing important is drawn beneath it. */
export const noteBox = () => document.querySelector('.egg-note')!.getBoundingClientRect();

/** Locks the page while something covers all of it. Returns the function that unlocks it. */
export function coverPage() {
  const page = document.querySelectorAll<HTMLElement>('main, footer');
  page.forEach((el) => (el.inert = true));
  document.body.style.overflow = 'hidden';
  return () => {
    page.forEach((el) => (el.inert = false));
    document.body.style.overflow = '';
  };
}

export const cssVar = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim();

export interface Stage {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  remove: () => void;
}

/** A canvas over the window. With `blend`, white drawings show on every band, light or dark. */
export function createStage({ blend = false, touch = false } = {}): Stage {
  const canvas = document.createElement('canvas');
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.className = `egg-stage${blend ? ' is-blended' : ''}${touch ? ' is-live' : ''}`;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  document.body.append(canvas);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(ratio, ratio);
  return { canvas, ctx, width, height, remove: () => canvas.remove() };
}

/** Calls `frame` with the milliseconds since the start until it returns false or is stopped. */
export function animate(frame: (elapsed: number) => boolean | void) {
  let id = 0;
  let start = 0;
  const tick = (now: number) => {
    start ||= now;
    if (frame(now - start) !== false) id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(id);
}
