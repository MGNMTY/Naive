/**
 * Which lines a read as of a valid time folds (design for the kernel, held to models/valid-time). The door judges each
 * line against the state the node is in, so lines are legal in record order. Their stated valid times can go
 * backwards: a webhook out of order, or a correction. Folding only the lines stated to hold by a time can leave a
 * move with no row.
 *
 * A line that moves the node holds from the later of its stated time and the move before it, so the moves that hold by
 * any time are the first ones, with no gap. A line that corrects data and moves no state holds from its stated time,
 * and folds data only. The stated time stays on the line; the time a move holds from is worked out on the read.
 */
export interface TimedLine { readonly valid: string; readonly moves: boolean }

/** The time each line of one node holds from, in record order. */
export const holdsFrom = (lines: readonly TimedLine[]): readonly string[] => {
  let last = "";
  return lines.map((l) => {
    if (!l.moves) return l.valid;
    if (l.valid > last) last = l.valid;
    return last;
  });
};

/** The lines of one node that a read as of `valid` folds, in record order. */
export const linesAsOf = <L extends TimedLine>(lines: readonly L[], valid: string): readonly L[] => {
  const from = holdsFrom(lines);
  return lines.filter((_, i) => from[i]! <= valid);
};
