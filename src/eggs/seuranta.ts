import { prefersReducedMotion } from '../lib/motion';
import { animate, canHover, createStage, noteBox, type RunEgg } from './stage';

const LAST_MS = 30000;
const PX_PER_METER = 42;
/** Log-distance path loss: signal at one meter, and how fast it falls. */
const AT_ONE_METER = -40;
const LOSS = 22;

const noise = () => (prefersReducedMotion() ? 0 : (Math.random() + Math.random() + Math.random() - 1.5) * 3.4);

/**
 * What Seuranta does with four Raspberry Pis, done with the corners of the window. Each corner
 * only knows how strong the signal is. The position comes from solving the four distances.
 */
const seuranta: RunEgg = ({ say, count, done }) => {
  const stage = createStage({ blend: true, touch: !canHover() });
  const { ctx, width, height } = stage;
  say(`Four corners locate your ${canHover() ? 'cursor' : 'finger'} from signal strength.`);
  const note = noteBox();
  const inset = width < 700 ? 22 : 34;
  // On phones the note takes the bottom of the screen.
  const floor = (note.top > height / 2 ? note.top : height) - inset;
  const anchors = [
    { x: inset, y: 60 + inset }, { x: width - inset, y: 60 + inset },
    { x: width - inset, y: floor }, { x: inset, y: floor },
  ].map((at) => ({ ...at, rssi: -60, shown: -60 }));

  const device = { x: width / 2, y: height / 2 };
  const guess = { ...device };
  const onMove = ({ clientX, clientY }: PointerEvent) => {
    device.x = clientX;
    device.y = clientY;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  ctx.strokeStyle = '#fff';
  ctx.fillStyle = '#fff';
  ctx.font = '500 13px "Host Grotesk", sans-serif';
  ctx.textAlign = 'center';
  let read = 0;
  const cancel = animate((elapsed) => {
    if (elapsed > LAST_MS) {
      done();
      return false;
    }
    anchors.forEach((a) => {
      const meters = Math.max(0.4, Math.hypot(a.x - device.x, a.y - device.y) / PX_PER_METER);
      const heard = AT_ONE_METER - LOSS * Math.log10(meters) + noise();
      a.rssi += (heard - a.rssi) * 0.12;
    });
    const reach = anchors.map(({ rssi }) => 10 ** ((AT_ONE_METER - rssi) / LOSS) * PX_PER_METER);

    // Gauss-Newton: move the guess until its distances match the four that were measured.
    for (let i = 0; i < 4; i += 1) {
      let [xx, xy, yy, gx, gy] = [1e-6, 0, 1e-6, 0, 0];
      anchors.forEach((a, k) => {
        const far = Math.hypot(guess.x - a.x, guess.y - a.y) || 1;
        const jx = (guess.x - a.x) / far;
        const jy = (guess.y - a.y) / far;
        const off = (far - reach[k]) / reach[k] ** 2;
        const weight = 1 / reach[k] ** 2;
        xx += jx * jx * weight;
        xy += jx * jy * weight;
        yy += jy * jy * weight;
        gx += jx * off;
        gy += jy * off;
      });
      const det = xx * yy - xy * xy;
      if (Math.abs(det) < 1e-18) break;
      guess.x -= ((yy * gx - xy * gy) / det) * 0.6;
      guess.y -= ((xx * gy - xy * gx) / det) * 0.6;
    }

    if (elapsed - read > 250) {
      read = elapsed;
      anchors.forEach((a) => (a.shown = Math.round(a.rssi)));
      count(`Off by ${Math.round(Math.hypot(guess.x - device.x, guess.y - device.y))} px`);
    }

    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;
    anchors.forEach((a, k) => {
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(a.x, a.y, reach[k], 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillRect(a.x - 5, a.y - 5, 10, 10);
      ctx.fillText(`${a.shown}`.replace('-', '−'), a.x, a.y + (a.y < height / 2 ? 24 : -14));
    });
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(guess.x, guess.y, 17, 0, Math.PI * 2);
    ctx.stroke();
  });

  return () => {
    cancel();
    window.removeEventListener('pointermove', onMove);
    stage.remove();
  };
};

export default seuranta;
