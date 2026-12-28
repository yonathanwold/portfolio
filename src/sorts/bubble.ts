import { look, swap, type Sort } from './step';

export function* bubbleSort(
  a: number[],
): Sort {
  let end = a.length - 1;
  while (end > 0) {
    let last = 0;
    for (let i = 0; i < end; i++) {
      yield look(i + 1);
      if (a[i] < a[i + 1]) continue;
      yield swap(a, i, i + 1);
      last = i;
    }
    end = last;
  }
}

// Bored? Type "snake".
