import { look, place, swap, type Sort } from './step';

export function* quicksort(
  a: number[],
  lo = 0,
  hi = a.length - 1,
): Sort {
  if (lo >= hi) return;
  const pivot = a[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    yield look(j);
    if (a[j] > pivot) continue;
    yield swap(a, i++, j);
  }
  yield place(a, i, hi);
  yield* quicksort(a, lo, i - 1);
  yield* quicksort(a, i + 1, hi);
}

// Type "sort" to scramble the name again.
