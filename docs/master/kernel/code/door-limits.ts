/**
 * Rate and size limits at the door, per executable model (box) and per signer. Design for the kernel, not wired.
 *
 * A limit is a refusal, never a line: a refused envelope is not on the timeline, so replay never sees it and
 * never has to apply a limit again. The count is worked out from the timeline itself (the signer's lines in the
 * window before the envelope's record time), so there is no counter to store, lose or disagree with the history.
 * The numbers belong to the host (the hosted platform sets them per plan), and reach the door through the host port.
 */
import type { Instant } from "../../../../packages/naive/src/platform/graph/machine.ts";

export interface Limits {
  /** Most lines one signer may add in any window of `windowSeconds`. */
  readonly perSigner: { readonly lines: number; readonly windowSeconds: number };
  /** Largest envelope the door reads, in bytes. Bigger payloads go to the blob store and the line carries its hash. */
  readonly envelopeBytes: number;
}

/** What the door knows when an envelope arrives. */
export interface Arrival { readonly signer: string; readonly at: Instant; readonly bytes: number }
/** One admitted line, as the timeline already holds it. */
export interface Admitted { readonly signer: string; readonly at: Instant }

export type LimitRefusal =
  | { readonly _tag: "TooLarge"; readonly bytes: number; readonly max: number }
  /** `retryAfter` is when the oldest line in the window leaves it: the sender waits, it does not guess. */
  | { readonly _tag: "RateLimited"; readonly inWindow: number; readonly max: number; readonly retryAfter: Instant };

const ms = (i: Instant): number => Date.parse(i);

/** Null when the envelope may go on to authority and the table. Pure: same timeline, same answer. */
export const limitRefusal = (limits: Limits, recent: readonly Admitted[], a: Arrival): LimitRefusal | null => {
  if (a.bytes > limits.envelopeBytes) return { _tag: "TooLarge", bytes: a.bytes, max: limits.envelopeBytes };
  const from = ms(a.at) - limits.perSigner.windowSeconds * 1000;
  const mine = recent.filter((l) => l.signer === a.signer && ms(l.at) > from && ms(l.at) <= ms(a.at)).map((l) => ms(l.at)).sort((x, y) => x - y);
  if (mine.length < limits.perSigner.lines) return null;
  const oldest = mine[mine.length - limits.perSigner.lines]!;
  return { _tag: "RateLimited", inWindow: mine.length, max: limits.perSigner.lines, retryAfter: new Date(oldest + limits.perSigner.windowSeconds * 1000).toISOString() as Instant };
};
