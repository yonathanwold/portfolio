import { canHover, type RunEgg } from './stage';

/** Hides the hero code and lists its comments. Each one that names a word can be clicked. */
const scan: RunEgg = ({ say }) => {
  document.documentElement.classList.add('is-scanning');
  say(`Every comment in the code. ${canHover() ? 'Type a word, or click its line.' : 'Tap a line that names a word.'}`);
  return () => document.documentElement.classList.remove('is-scanning');
};

export default scan;
