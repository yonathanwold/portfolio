import { animate, type RunEgg } from './stage';

const EACH_MS = 28;
/** Skips the numbers inside names, such as FTS5. */
const NUMBER = /(?<![A-Za-z\d])\d[\d,.]*(?:–\d[\d,.]*)?[+%×]*/g;
const SKIPPED = '.hero, .metric__final, .sr-only, .edu__prose, .contact__found';
/** Hidden from screen readers, which get the same text elsewhere, but on the page all the same. */
const SHOWN = '.metric__live, .work__caption';

function numbersIn(root: Element) {
  const ranges: Range[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, (node) => {
    const el = node.parentElement!;
    return el.closest(SKIPPED) || (el.closest('[aria-hidden="true"]') && !el.closest(SHOWN))
      ? NodeFilter.FILTER_REJECT
      : NodeFilter.FILTER_ACCEPT;
  });
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const metric = node.parentElement!.closest('.metric__live');
    if (metric) {
      // Its text changes while it counts up, so the whole element is marked.
      const range = new Range();
      range.selectNode(metric);
      ranges.push(range);
      continue;
    }
    for (const match of (node.textContent ?? '').matchAll(NUMBER)) {
      const range = new Range();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].replace(/[,.]$/, '').length);
      if (range.getClientRects().length) ranges.push(range);
    }
  }
  return ranges;
}

/** Tacitus checks claims against sources, so this marks everything on the page that can be checked. */
const tacitus: RunEgg = ({ say, count }) => {
  if (!('highlights' in CSS)) {
    say('This browser can’t mark text without changing it.');
    return () => {};
  }
  const ranges = [...document.querySelectorAll('main, footer')].flatMap(numbersIn);
  const marks = new Highlight();
  CSS.highlights.set('claims', marks);
  say('Every number on the page, marked. Scroll to check them.');
  let shown = 0;
  const cancel = animate((elapsed) => {
    for (; shown < ranges.length && elapsed > shown * EACH_MS; shown += 1) marks.add(ranges[shown]);
    count(`${shown} numbers`);
    return shown < ranges.length;
  });

  // The caption in Work has new text for every project.
  const caption = document.querySelector('.work__caption')!;
  const watcher = new MutationObserver(() => numbersIn(caption).forEach((range) => marks.add(range)));
  watcher.observe(caption, { childList: true, characterData: true, subtree: true });
  return () => {
    cancel();
    watcher.disconnect();
    CSS.highlights.delete('claims');
  };
};

export default tacitus;
