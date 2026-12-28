import { animate, canHover, createStage, cssVar, hero, heroRoom, letters, type RunEgg } from './stage';

const HOLD_MS = 700;
const TICK_MS = 85;
const GENERATIONS = 130;
const REWIND_MS = 1500;

/** Conway's Game of Life, seeded with the name. Life can't run backward, so every step is kept. */
const life: RunEgg = ({ say, count, done }) => {
  const stage = createStage({ touch: true });
  const { ctx, width } = stage;
  const { top, bottom } = heroRoom();
  const cell = Math.max(4, Math.round(width / 280));
  const cols = Math.ceil(width / cell);
  const rows = Math.floor((bottom - top) / cell);

  // Draw the name exactly where it is, then read it back one cell at a time.
  const ink = document.createElement('canvas');
  ink.width = width;
  ink.height = Math.ceil(bottom - top);
  const pen = ink.getContext('2d', { willReadFrequently: true })!;
  letters().forEach((el) => {
    const { fontSize, fontWeight, fontFamily } = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    pen.font = `${fontWeight} ${fontSize} ${fontFamily}`;
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText('x');
    pen.fillText(el.textContent ?? '', box.left, box.top - top + (box.height - up - down) / 2 + up);
  });
  const { data } = pen.getImageData(0, 0, ink.width, ink.height);
  let now = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const px = Math.min(ink.width - 1, Math.round((x + 0.5) * cell));
      const py = Math.min(ink.height - 1, Math.round((y + 0.5) * cell));
      now[y * cols + x] = data[(py * ink.width + px) * 4 + 3] > 127 ? 1 : 0;
    }
  }
  const history = [now];

  const step = (from: Uint8Array) => {
    const next = new Uint8Array(from.length);
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        let around = 0;
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx || dy) around += from[((y + dy + rows) % rows) * cols + ((x + dx + cols) % cols)];
          }
        }
        next[y * cols + x] = around === 3 || (around === 2 && from[y * cols + x]) ? 1 : 0;
      }
    }
    return next;
  };

  const fg = cssVar(hero(), '--fg');
  const paint = (grid: Uint8Array) => {
    ctx.clearRect(0, 0, width, stage.height);
    ctx.fillStyle = fg;
    grid.forEach((alive, i) => {
      if (alive) ctx.fillRect((i % cols) * cell, top + Math.floor(i / cols) * cell, cell - 1, cell - 1);
    });
  };

  const draw = ({ clientX, clientY }: PointerEvent) => {
    const x = Math.floor(clientX / cell);
    const y = Math.floor((clientY - top) / cell);
    if (x < 1 || y < 1 || x >= cols - 1 || y >= rows - 1) return;
    [[0, 0], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => (now[(y + dy) * cols + x + dx] = 1));
  };
  stage.canvas.addEventListener('pointermove', draw);

  hero().classList.add('is-away');
  say(`The name, playing by Conway’s rules. ${canHover() ? 'Move the mouse' : 'Drag'} to add cells.`);
  paint(now);
  let shown = 0;
  const cancel = animate((elapsed) => {
    const due = Math.min(GENERATIONS, Math.floor((elapsed - HOLD_MS) / TICK_MS));
    if (due > shown) {
      now = step(now);
      history.push(now);
      shown += 1;
      count(`Generation ${shown}`);
      paint(now);
    }
    if (shown < GENERATIONS) return;
    const back = (elapsed - HOLD_MS - GENERATIONS * TICK_MS) / REWIND_MS;
    if (back >= 1.25) {
      done();
      return false;
    }
    const at = Math.round(GENERATIONS * (1 - Math.min(1, Math.max(0, back))));
    count(`Generation ${at}`);
    paint(history[at]);
  });

  return () => {
    cancel();
    stage.remove();
    hero().classList.remove('is-away');
  };
};

export default life;
