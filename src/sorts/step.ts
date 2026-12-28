/** What a sort just did. The hero lights the line of code that did it. */
export interface Step {
  kind: 'look' | 'swap' | 'place' | 'shuffle';
  at: number;
}

export type Sort = Generator<Step, void, undefined>;

export const look = (at: number): Step => ({ kind: 'look', at });

export function swap(a: number[], i: number, j: number): Step {
  [a[i], a[j]] = [a[j], a[i]];
  return { kind: 'swap', at: j };
}

export function place(a: number[], i: number, j: number): Step {
  return { ...swap(a, i, j), kind: 'place', at: i };
}

export function shuffle(a: number[]): Step {
  for (let i = a.length - 1; i > 0; i -= 1) swap(a, i, Math.floor(Math.random() * (i + 1)));
  return { kind: 'shuffle', at: a.length };
}
