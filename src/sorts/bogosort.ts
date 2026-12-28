import { shuffle, type Sort } from './step';

export function* bogosort(
  a: number[],
): Sort {
  const sorted = () =>
    a.every((key, i) => key === i);

  while (!sorted()) {
    yield shuffle(a);
  }
}

// Type "life" and the name plays by Conway's rules.
// bogosort has never finished on this page.
