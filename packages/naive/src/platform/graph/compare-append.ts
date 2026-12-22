/**
 * Compare and append for the kernel's timeline. Design for the kernel, not wired.
 *
 * The door judges an event against what it read, so the append must name every node that judgment read, not only
 * the nodes the line writes: a guard that reads a dependency (`ctx.depends`) is only true while that dependency has
 * not moved. `expected` maps each such node to the last sequence the writer saw. One line may write several nodes,
 * so one map covers them all. "Head" stays the name of the chain head the receipt returns (models/guard-read).
 */

/** Node id to the node's last sequence on the timeline, 0 when it has none. */
export type Expected = ReadonlyMap<string, number>;

/** What the judgment read and what the line writes: the append compares the union. */
export const expectedFor = (read: Expected, writes: readonly string[], last: (node: string) => number): Expected => {
  const all = new Map(read);
  for (const node of writes) if (!all.has(node)) all.set(node, last(node));
  return all;
};

/** The nodes that moved since the writer read them. Empty means the line may land. */
export const moved = (expected: Expected, last: (node: string) => number): readonly string[] =>
  [...expected].filter(([node, seq]) => last(node) !== seq).map(([node]) => node).sort();

/** The fields a signer signs: everything in the envelope except `expected`, so a refusal with `HeadMoved` is judged
 * again at the new sequences without asking the person to sign again. */
export const signedFields = ["id", "source", "type", "subject", "time", "entryclass", "tableversion", "vocabulary", "actor", "data", "traceparent"] as const;

/** An envelope whose id is already on the timeline is the same event again: the door answers with the first line's
 * receipt and appends nothing. This is what makes a retried act, a pin move sent twice or a replayed observation land once. */
export const duplicateOf = (lineOf: (envelopeId: string) => number | null, envelopeId: string): number | null => lineOf(envelopeId);
