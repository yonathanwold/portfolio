import { bogosort } from './bogosort';
import { bubbleSort } from './bubble';
import { insertionSort } from './insertion';
import { quicksort } from './quicksort';
import bogosortSource from './bogosort.ts?raw';
import bubbleSource from './bubble.ts?raw';
import insertionSource from './insertion.ts?raw';
import quicksortSource from './quicksort.ts?raw';
import type { Sort, Step } from './step';

export interface Algorithm {
  id: string;
  /** Reads on from "Sort my name with". */
  label: string;
  run: (a: number[]) => Sort;
  lines: string[];
  /** Line of `lines` that performs each kind of step. */
  lineOf: Partial<Record<Step['kind'], number>>;
  /** Time the whole run takes on screen. */
  ms: number;
}

/** The hero prints the file that is running, without its import line. */
function define(id: string, label: string, run: Algorithm['run'], source: string, ms: number): Algorithm {
  const lines = source.trim().split('\n').slice(2);
  const lineOf: Algorithm['lineOf'] = {};
  lines.forEach((line, i) => {
    const kind = /yield (look|swap|place|shuffle)\(/.exec(line)?.[1] as Step['kind'] | undefined;
    if (kind) lineOf[kind] = i;
  });
  return { id, label, run, lines, lineOf, ms };
}

export const ALGORITHMS: Algorithm[] = [
  define('quicksort', 'quicksort', (a) => quicksort(a), quicksortSource, 2100),
  define('insertion', 'insertion sort', insertionSort, insertionSource, 3000),
  define('bubble', 'bubble sort', bubbleSort, bubbleSource, 3600),
  define('bogosort', 'bogosort', bogosort, bogosortSource, 3600),
];
