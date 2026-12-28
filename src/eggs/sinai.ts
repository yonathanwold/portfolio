import { prefersReducedMotion } from '../lib/motion';
import { animate, createStage, type RunEgg } from './stage';

const CROPS = 17;
const GROW_MS = 3600;
const STAY_MS = 7000;
const FADE_MS = 700;

/** Four plants as L-systems: a start, rules that rewrite each letter, a turn, and how often to rewrite. */
const SPECIES = [
  { axiom: 'X', rules: { X: 'F[+X]F[-X]+X', F: 'FF' }, turn: 20, times: 5 },
  { axiom: 'X', rules: { X: 'F-[[X]+X]+F[+FX]-X', F: 'FF' }, turn: 22.5, times: 4 },
  { axiom: 'F', rules: { F: 'F[+F]F[-F]F' }, turn: 25.7, times: 3 },
  { axiom: 'X', rules: { X: 'F[+X][-X]FX', F: 'FF' }, turn: 25.7, times: 5 },
] as Array<{ axiom: string; rules: Record<string, string>; turn: number; times: number }>;

type Line = [x1: number, y1: number, x2: number, y2: number, born: number];

function grow({ axiom, rules, turn, times }: (typeof SPECIES)[number]): Line[] {
  let text = axiom;
  for (let i = 0; i < times; i += 1) text = [...text].map((letter) => rules[letter] ?? letter).join('');
  const lines: Line[] = [];
  const saved: Array<[number, number, number, number]> = [];
  let [x, y, angle, length] = [0, 0, -Math.PI / 2, 0];
  for (const letter of text) {
    if (letter === 'F') {
      const bend = angle + (Math.random() - 0.5) * 0.12;
      const next = [x + Math.cos(bend), y + Math.sin(bend)] as const;
      length += 1;
      lines.push([x, y, ...next, length]);
      [x, y] = next;
    } else if (letter === '+' || letter === '-') {
      angle += (letter === '+' ? 1 : -1) * turn * (0.85 + Math.random() * 0.3) * (Math.PI / 180);
    } else if (letter === '[') saved.push([x, y, angle, length]);
    else if (letter === ']') [x, y, angle, length] = saved.pop()!;
  }
  return lines;
}

/** Sinai knows 17 crops. This plants 17, each grown by rewriting a string. */
const sinai: RunEgg = ({ say, done }) => {
  const stage = createStage({ blend: true });
  const { ctx, width, height, canvas } = stage;
  const field = Array.from({ length: CROPS }, (_, i) => {
    const lines = grow(SPECIES[Math.floor(Math.random() * SPECIES.length)]);
    const tall = -Math.min(...lines.map((line) => line[3]));
    const scale = (height * (0.16 + Math.random() * 0.22)) / tall;
    const at = ((i + 0.5 + (Math.random() - 0.5) * 0.6) / CROPS) * width;
    const last = Math.max(...lines.map((line) => line[4]));
    const wait = Math.random() * 0.3;
    return lines.map(([x1, y1, x2, y2, born]): Line => [
      at + x1 * scale, height + y1 * scale, at + x2 * scale, height + y2 * scale, wait + (born / last) * 0.7,
    ]);
  })
    .flat()
    .sort((a, b) => a[4] - b[4]);

  say(`${CROPS} crops, no internet needed.`);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.1;
  let drawn = 0;
  const cancel = animate((elapsed) => {
    const grown = prefersReducedMotion() ? 1 : elapsed / GROW_MS;
    ctx.beginPath();
    for (; drawn < field.length && field[drawn][4] <= grown; drawn += 1) {
      const [x1, y1, x2, y2] = field[drawn];
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();
    if (elapsed > GROW_MS + STAY_MS) canvas.style.opacity = '0';
    if (elapsed > GROW_MS + STAY_MS + FADE_MS) {
      done();
      return false;
    }
  });
  return () => {
    cancel();
    stage.remove();
  };
};

export default sinai;
