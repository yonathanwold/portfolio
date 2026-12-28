import type { RunEgg } from './stage';

const TURNS_MS = 12000;

/** A radar beam turns over the hero and lights the code it passes. The beam itself is CSS. */
const signalwake: RunEgg = ({ say, done }) => {
  document.documentElement.classList.add('is-radar');
  say('Radar on.');
  const timer = window.setTimeout(done, TURNS_MS);
  return () => {
    window.clearTimeout(timer);
    document.documentElement.classList.remove('is-radar');
  };
};

export default signalwake;
