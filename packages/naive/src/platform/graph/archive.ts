/**
 * Sealing a segment of the timeline. Held to models/archive: the checkpoint folds every line up to and including
 * the segment's last line, so replay from it and the live tail equals replay of every line.
 */
export interface Sealed<L, S> { readonly segment: readonly L[]; readonly checkpoint: S; readonly live: readonly L[] }

export const seal = <L, S>(base: S, live: readonly L[], k: number, fold: (s: S, l: L) => S): Sealed<L, S> | null => {
  if (k < 1 || k > live.length) return null;
  const segment = live.slice(0, k);
  return { segment, checkpoint: segment.reduce(fold, base), live: live.slice(k) };
};
