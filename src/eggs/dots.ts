import { prefersReducedMotion } from '../lib/motion';
import { animate, coverPage, cssVar, noteBox, type RunEgg } from './stage';

const FILL_MS = 1900;
const STAY_MS = 6000;
/** Small counts would otherwise be drawn as huge squares. */
const WIDEST = 72;

/**
 * Draws a metric at its true scale, one dot for each thing it counts. A percentage is drawn as
 * 100 dots, the lower end of a range is solid, and an hour is one dot in a week of them. Without a
 * click it draws the 81,000 records.
 */
const dots: RunEgg = ({ say, done, source }) => {
  const metric = source?.closest<HTMLElement>('.metric') ?? [...document.querySelectorAll<HTMLElement>('.metric')].find((el) => el.textContent?.includes('81,000'))!;
  const band = [...metric.closest('.role')!.classList].find((name) => name.startsWith('band--'));
  const text = metric.querySelector('.metric__final')!.textContent ?? '';
  const label = metric.querySelector('dt')!.textContent ?? '';
  const numbers = (text.match(/[\d,]+/g) ?? []).map((n) => Number(n.replace(/,/g, '')));
  const percent = text.includes('%');
  const hour = text.startsWith('<');
  const total = percent ? 100 : hour ? 24 * 7 : numbers.at(-1)!;
  const solid = numbers[0];

  const ratio = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  canvas.className = `egg-dots ${band}`;
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const uncover = coverPage();
  const width = (canvas.width = Math.round(canvas.clientWidth * ratio));
  canvas.height = Math.round(canvas.clientHeight * ratio);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = cssVar(canvas, '--fg');

  say(
    percent
      ? `${text} ${label}. Each dot is one percent.`
      : hour
        ? `${text} ${label}. Each dot is one hour of that week.`
        : solid < total
          ? `${text} ${label}. One dot each.`
          : `${total.toLocaleString('en-US')} ${label}, one dot each.`
  );
  // The dots keep clear of the note, which is at the top on wide screens and at the bottom on phones.
  const box = canvas.getBoundingClientRect();
  const note = noteBox();
  const noteOnTop = note.top < box.top + box.height / 2;
  const start = noteOnTop ? note.bottom + 12 - box.top : 12;
  const height = Math.round(((noteOnTop ? box.height : note.top - box.top) - 12 - start) * ratio);

  // The largest whole-pixel spacing at which every dot still fits
  let pitch = Math.floor(Math.min(WIDEST * ratio, Math.sqrt((width * height) / total)));
  while (Math.ceil(total / Math.floor(width / pitch)) * pitch > height) pitch -= 1;
  const cols = Math.min(Math.floor(width / pitch), Math.max(10, Math.ceil(Math.sqrt((total * width) / height))));
  const rows = Math.ceil(total / cols);
  const left = Math.floor((width - cols * pitch) / 2);
  const top = Math.round(start * ratio) + Math.floor((height - rows * pitch) / 2);
  const size = Math.max(1, Math.round(pitch * 0.5));
  const inset = Math.floor((pitch - size) / 2);

  let drawn = 0;
  const cancel = animate((elapsed) => {
    const t = prefersReducedMotion() ? 1 : Math.min(1, elapsed / FILL_MS);
    const due = Math.round(total * t);
    for (; drawn < due; drawn += 1) {
      ctx.globalAlpha = drawn < solid ? 1 : 0.22;
      ctx.fillRect(left + (drawn % cols) * pitch + inset, top + Math.floor(drawn / cols) * pitch + inset, size, size);
    }
    if (elapsed > FILL_MS + STAY_MS) {
      done();
      return false;
    }
  });
  // A click or a scroll puts the page back.
  ['click', 'wheel', 'touchmove'].forEach((type) => canvas.addEventListener(type, done, { passive: true }));
  return () => {
    cancel();
    uncover();
    canvas.remove();
  };
};

export default dots;
