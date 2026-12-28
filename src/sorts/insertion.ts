import { look, swap, type Sort } from './step';

export function* insertionSort(
  a: number[],
): Sort {
  for (let i = 1; i < a.length; i++) {
    for (let j = i; j > 0; j--) {
      yield look(j);
      if (a[j - 1] < a[j]) break;
      yield swap(a, j, j - 1);
    }
  }
}

// Fine for 19 letters. For more than that, type "81000".
