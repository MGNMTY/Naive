/**
 * A draft an agent makes for an act only a person may make. Design for the kernel, not wired. Held to models/held-draft.
 *
 * The door writes one held line that moves no state. A person's accept is a new act: the drafted event is judged
 * again against the node as it is at the accept, never applied as it was drafted.
 */
export type Judged = { readonly _tag: "Legal" } | { readonly _tag: "Refused"; readonly rule: string };
export interface Draft<E> { readonly event: E; readonly heldAt: number }

/** The held line: it records the draft and moves nothing. */
export const heldLine = <E>(d: Draft<E>) => ({ kind: "held" as const, event: d.event, moves: false as const });

/** A person accepts: judge the drafted event now. The answer is a move or a refusal, each a line. */
export const accept = <E>(d: Draft<E>, judgeNow: (event: E) => Judged, answered: (heldLine: number) => boolean): { readonly kind: "moved"; readonly event: E } | { readonly kind: "refused"; readonly rule: string } => {
  // The accepting act names its held line (`accepts`); a line that already accepted or rejected it ends the draft.
  if (answered(d.heldAt)) return { kind: "refused", rule: "draft-answered" };
  const j = judgeNow(d.event);
  return j._tag === "Legal" ? { kind: "moved", event: d.event } : { kind: "refused", rule: j.rule };
};

/**
 * A held draft never expires (Torian, 2026-12-22 10:58Z): it waits under a held cause until a person accepts or
 * rejects it, or the agent that drafted it withdraws it. A withdrawal answers the draft like a reject, so a later accept
 * is refused, and a draft already answered cannot be withdrawn.
 */
export const withdraw = <E>(d: Draft<E>, answered: (heldLine: number) => boolean): { readonly kind: "withdrawn"; readonly event: E } | { readonly kind: "refused"; readonly rule: string } =>
  answered(d.heldAt) ? { kind: "refused", rule: "draft-answered" } : { kind: "withdrawn", event: d.event };
