/**
 * Which lines a read as of a valid time folds (design for the kernel, held to models/valid-time). The door judges each
 * line against the state the node is in, so lines are legal in record order. Their stated valid times can go
 * backwards: a webhook out of order, or a correction. Folding only the lines stated to hold by a time can leave a
 * move with no row.
 *
 * A line that moves the node holds from the later of its stated time and the move before it, so the moves that hold by
 * any time are the first ones, with no gap. A line that corrects data and moves no state holds from its stated time,
 * and folds data only. The stated time stays on the line; the time a move holds from is worked out on the read.
 *
 * A deadline that passed moved its node at its date, so what the door judged after it holds from that date at the
 * earliest. A line that moves several nodes is one act and holds from one time, so no read shows half of it.
 */
export interface TimedLine { readonly valid: string; readonly moves: boolean; /** The nodes it is about. Left out, every line is about one. */ readonly nodes?: readonly string[] }

/** The time each line holds from, in record order. */
export const holdsFrom = (lines: readonly TimedLine[]): readonly string[] => {
  const last = new Map<string, string>();
  return lines.map(({ valid, moves, nodes = [""] }) => {
    if (!moves) return valid;
    const from = nodes.reduce((at, n) => { const before = last.get(n) ?? ""; return before > at ? before : at; }, valid);
    for (const n of nodes) last.set(n, from);
    return from;
  });
};

/** The lines a read as of `valid` folds, in record order. */
export const linesAsOf = <L extends TimedLine>(lines: readonly L[], valid: string): readonly L[] => {
  const from = holdsFrom(lines);
  return lines.filter((_, i) => from[i]! <= valid);
};
