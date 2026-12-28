import { EXPERIENCE, PROJECTS } from '../data/portfolio';
import { prefersReducedMotion } from '../lib/motion';
import { animate, canHover, coverPage, cssVar, type RunEgg } from './stage';

interface Node {
  name: string;
  /** A job or a project. Everything else is a tool. */
  main: boolean;
  links: Node[];
  x: number;
  y: number;
  vx: number;
  vy: number;
  wide: number;
}

/** Jobs and projects, joined by the tools they list. Small screens only get the shared tools. */
function build(small: boolean) {
  const nodes = new Map<string, Node>();
  const node = (name: string, main: boolean) => {
    // MindWeave the project and a tool could share a name, so mains get their own key.
    const key = main ? `*${name}` : name;
    if (!nodes.has(key)) nodes.set(key, { name, main, links: [], x: 0, y: 0, vx: 0, vy: 0, wide: 0 });
    return nodes.get(key)!;
  };
  [...EXPERIENCE.map((job) => ({ name: job.organization, stack: job.stack })), ...PROJECTS].forEach(({ name, stack }) => {
    stack.split(', ').forEach((tool) => {
      const [a, b] = [node(name, true), node(tool, false)];
      a.links.push(b);
      b.links.push(a);
    });
  });
  const all = [...nodes.values()];
  if (!small) return all;
  const kept = all.filter((n) => n.main || n.links.length > 1);
  kept.forEach((n) => (n.links = n.links.filter((other) => kept.includes(other))));
  return kept;
}

/** MindWeave draws a graph of someone's work. This is mine, laid out by simulated springs. */
const mindweave: RunEgg = ({ say }) => {
  const panel = document.createElement('div');
  panel.className = 'egg-graph band--black';
  panel.setAttribute('role', 'img');
  panel.setAttribute('aria-label', 'Graph of the tools my jobs and projects share');
  const canvas = document.createElement('canvas');
  panel.append(canvas);
  document.body.append(panel);
  const uncover = coverPage();
  const width = panel.clientWidth;
  const height = panel.clientHeight;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(ratio, ratio);
  const colors = { fg: cssVar(panel, '--fg'), muted: cssVar(panel, '--muted'), line: cssVar(panel, '--dim') };

  const small = width < 700;
  const nodes = build(small);
  const font = (n: Node) => (n.main ? `600 ${small ? 15 : 19}px` : `500 ${small ? 13 : 14}px`) + ' "Host Grotesk", sans-serif';
  nodes.forEach((n, i) => {
    ctx.font = font(n);
    n.wide = ctx.measureText(n.name).width / 2 + 10;
    const angle = (i / nodes.length) * Math.PI * 2;
    n.x = width / 2 + Math.cos(angle) * 40;
    n.y = height / 2 + Math.sin(angle) * 40;
  });

  let held: Node | undefined;
  let near: Node | undefined;
  let heat = 1;
  const reach = Math.sqrt((width * height) / nodes.length);
  const settle = () => {
    nodes.forEach((a, i) => {
      for (let k = i + 1; k < nodes.length; k += 1) {
        const b = nodes[k];
        const dx = b.x - a.x || 0.1;
        const dy = b.y - a.y || 0.1;
        // Names are wide and short, so they need more room sideways.
        const far = Math.max(8, Math.hypot(dx * 0.7, dy * 1.5));
        const push = Math.min(14, (reach * reach * 1.15) / (far * far)) * heat;
        a.vx -= (dx / far) * push;
        a.vy -= (dy / far) * push;
        b.vx += (dx / far) * push;
        b.vy += (dy / far) * push;
        // Two names must never cover each other.
        const overX = a.wide + b.wide - Math.abs(dx);
        const overY = (a.main || b.main ? 34 : 24) - Math.abs(dy);
        if (overX > 0 && overY > 0) {
          const shift = (Math.sign(dy) * overY) / 4;
          a.y -= shift;
          b.y += shift;
        }
      }
      if (a.main) {
        a.links.forEach((b) => {
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const far = Math.hypot(dx, dy) || 1;
          const pull = (far - reach * 0.62) * 0.045 * heat;
          a.vx += (dx / far) * pull;
          a.vy += (dy / far) * pull;
          b.vx -= (dx / far) * pull;
          b.vy -= (dy / far) * pull;
        });
      }
      a.vx += (width / 2 - a.x) * 0.006 * heat;
      a.vy += (height / 2 - a.y) * 0.014 * heat;
    });
    nodes.forEach((n) => {
      if (n !== held) {
        n.x += n.vx *= 0.72;
        n.y += n.vy *= 0.72;
      }
      n.x = Math.min(width - n.wide - 8, Math.max(n.wide + 8, n.x));
      // The note sits at the top right.
      const top = !small && n.x + n.wide > width - 460 ? 165 : 30;
      n.y = Math.min(height - (small ? 130 : 30), Math.max(top, n.y));
    });
    heat = Math.max(held ? 0.5 : 0.02, heat * 0.985);
  };

  const paint = () => {
    ctx.clearRect(0, 0, width, height);
    const lit = (n: Node) => !near || n === near || near.links.includes(n);
    ctx.lineWidth = 1;
    ctx.strokeStyle = colors.line;
    nodes.forEach((a) => {
      if (!a.main) return;
      a.links.forEach((b) => {
        const on = near && (a === near || b === near);
        ctx.globalAlpha = on ? 1 : near ? 0.12 : 0.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      });
    });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    nodes.forEach((n) => {
      ctx.font = font(n);
      const shared = n.main || n.links.length > 1;
      // Clears the lines behind the name
      ctx.globalAlpha = 1;
      ctx.fillStyle = cssVar(panel, '--bg');
      ctx.fillRect(n.x - n.wide + 4, n.y - 12, n.wide * 2 - 8, 24);
      ctx.globalAlpha = lit(n) ? 1 : 0.22;
      if (n.main) {
        ctx.fillStyle = colors.fg;
        ctx.fillRect(n.x - n.wide + 2, n.y - 14, n.wide * 2 - 4, 28);
      }
      ctx.fillStyle = n.main ? cssVar(panel, '--bg') : shared ? colors.fg : colors.muted;
      ctx.fillText(n.name, n.x, n.y + 1);
    });
    ctx.globalAlpha = 1;
  };

  const find = (e: PointerEvent) =>
    nodes.find((n) => Math.abs(e.clientX - n.x) < n.wide && Math.abs(e.clientY - panel.offsetTop - n.y) < 15);
  const onDown = (e: PointerEvent) => {
    near = held = find(e);
    if (held) panel.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (held) {
      held.x = e.clientX;
      held.y = e.clientY - panel.offsetTop;
      heat = Math.max(heat, 0.5);
    } else if (e.pointerType === 'mouse') near = find(e);
    canvas.style.cursor = held ? 'grabbing' : near ? 'grab' : '';
  };
  const onUp = () => (held = undefined);
  const onWheel = (e: WheelEvent) => e.preventDefault();
  panel.addEventListener('pointerdown', onDown);
  panel.addEventListener('pointermove', onMove);
  panel.addEventListener('pointerup', onUp);
  panel.addEventListener('wheel', onWheel, { passive: false });

  say('My jobs and projects, joined by the tools they share. ' + (canHover() ? 'Point at one, or drag it.' : 'Tap one, or drag it.'));
  if (prefersReducedMotion()) for (let i = 0; i < 400; i += 1) settle();
  const cancel = animate(() => {
    settle();
    paint();
  });
  return () => {
    cancel();
    uncover();
    panel.remove();
  };
};

export default mindweave;
