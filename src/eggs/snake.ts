import { SITE } from '../data/portfolio';
import { animate, canHover, createStage, cssVar, hero, heroRoom, noteBox, type RunEgg } from './stage';

const NAME = SITE.firstName + SITE.lastName;
const SLOW_MS = 135;
const FAST_MS = 88;

type Cell = { x: number; y: number };
const TURNS: Record<string, Cell> = {
  arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 },
  arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
  arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
  arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 },
};

/** Snake, where the food is the next letter of the name and the tail spells it. */
const snake: RunEgg = ({ say, count, done }) => {
  const stage = createStage({ touch: true });
  const { ctx, width, canvas } = stage;
  const { top, bottom } = heroRoom();
  const size = Math.max(20, Math.min(34, Math.round(width / 44)));
  const cols = Math.floor(width / size);
  const rows = Math.floor((bottom - top) / size);
  const left = (width - cols * size) / 2;
  const fg = cssVar(hero(), '--fg');
  const muted = cssVar(hero(), '--dim');

  let body: Cell[] = [{ x: Math.floor(cols / 3), y: Math.floor(rows / 2) }];
  let heading: Cell | undefined;
  let turns: Cell[] = [];
  let eaten = 0;
  let moved = 0;
  let over = 0;

  hero().classList.add('is-away');
  say(`${canHover() ? 'Arrow keys' : 'Swipe'} to steer. Collect the name.`);
  count(`0 of ${NAME.length} letters`);

  const note = noteBox();
  const underNote = ({ x, y }: Cell) =>
    left + (x + 1) * size > note.left && left + x * size < note.right && top + (y + 1) * size > note.top && top + y * size < note.bottom;
  const drop = (): Cell => {
    for (;;) {
      const at = { x: 1 + Math.floor(Math.random() * (cols - 2)), y: 1 + Math.floor(Math.random() * (rows - 2)) };
      if (!underNote(at) && !body.some(({ x, y }) => x === at.x && y === at.y)) return at;
    }
  };
  let food = drop();

  const paint = () => {
    ctx.clearRect(0, 0, width, stage.height);
    ctx.font = `600 ${Math.round(size * 0.92)}px "Host Grotesk", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const put = (letter: string, { x, y }: Cell, color: string) => {
      ctx.fillStyle = color;
      ctx.fillText(letter, left + (x + 0.5) * size, top + (y + 0.54) * size);
    };
    if (eaten < NAME.length) put(NAME[eaten], food, fg);
    // The newest letter follows the head, so the tail reads in order.
    body.slice(1).forEach((at, i) => put(NAME[eaten - 1 - i], at, over ? muted : fg));
    ctx.fillStyle = fg;
    ctx.fillRect(left + body[0].x * size + 2, top + body[0].y * size + 2, size - 4, size - 4);
  };

  const turn = (next: Cell | undefined) => {
    if (!next || over) return;
    const last = turns.at(-1) ?? heading;
    if (last && (last.x === next.x || last.y === next.y)) return;
    if (turns.length < 2) turns.push(next);
  };
  const onKey = (e: KeyboardEvent) => {
    const next = TURNS[e.key.toLowerCase()];
    if (!next || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    turn(next);
  };
  let from: Cell | undefined;
  const onDown = (e: PointerEvent) => (from = { x: e.clientX, y: e.clientY });
  const onMove = (e: PointerEvent) => {
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    turn(Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) });
    from = { x: e.clientX, y: e.clientY };
  };
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);

  paint();

  const cancel = animate((elapsed) => {
    if (over) {
      if (elapsed - over < 2200) return;
      done();
      return false;
    }
    if (!heading && !turns.length) {
      moved = elapsed;
      return;
    }
    const pace = SLOW_MS + (FAST_MS - SLOW_MS) * (eaten / NAME.length);
    if (elapsed - moved < pace) return;
    moved = elapsed;
    heading = turns.shift() ?? heading!;
    const head = { x: (body[0].x + heading.x + cols) % cols, y: (body[0].y + heading.y + rows) % rows };
    const grew = head.x === food.x && head.y === food.y;
    const rest = grew ? body : body.slice(0, -1);
    if (rest.some(({ x, y }) => x === head.x && y === head.y)) {
      over = elapsed;
      say(`Stopped at ${NAME.slice(0, eaten) || 'nothing'}. ${eaten} of ${NAME.length} letters.`);
    } else {
      body = [head, ...rest];
      if (grew) {
        eaten += 1;
        count(`${eaten} of ${NAME.length} letters`);
        if (eaten === NAME.length) {
          over = elapsed;
          say('All 19 letters. That is the whole name.');
        } else food = drop();
      }
    }
    paint();
  });

  return () => {
    cancel();
    window.removeEventListener('keydown', onKey);
    stage.remove();
    hero().classList.remove('is-away');
  };
};

export default snake;
