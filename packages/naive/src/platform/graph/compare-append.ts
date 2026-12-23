/**
 * What replay does with a line, and what a release must pass before a pin moves. Design for the kernel, not wired.
 * The envelope, the line and compare and append are the timeline port's: packages/kernel/src/ports/timeline.ts.
 */
import type { MovedEvent, Outcome } from "../../../../kernel/src/ports/timeline.ts";

/** Replay steps only a moved line. */
export const stepsOnReplay = (o: Outcome): boolean => o._tag === "moved";

/** The guard answers replay takes from a moved event: a held guard and an overridden one both allowed the row. Replay
 * then runs the row's reduce, raises and clears as the live step did; only the guards are read from the line. */
export const answersFrom = (e: MovedEvent) => (guard: string): boolean => e.guardsHeld.includes(guard) || e.overridden.some((o) => o.guard === guard);

/** Several events in one line are judged in order, each against the state the one before left, all or nothing. */
export const judgeAll = <S, E>(start: S, events: readonly E[], step: (s: S, e: E) => S | { readonly refused: string }): { readonly _tag: "Moved"; readonly end: S } | { readonly _tag: "Refused"; readonly at: number; readonly rule: string } => {
  let s = start;
  for (const [i, e] of events.entries()) {
    const r = step(s, e);
    if (typeof r === "object" && r !== null && "refused" in r) return { _tag: "Refused", at: i, rule: r.refused };
    s = r as S;
  }
  return { _tag: "Moved", end: s };
};

/**
 * A release replays recorded histories under the old and the new code (Torian, 2026-12-22 11:09Z). Where any line's
 * state differs, the change changed what replay gives, so it may ship only with a new table version; a release whose
 * versions match and whose states differ is refused (models/replay-fix, nogate and onehistory). Reduce, raises and clears are
 * covered this way, because the check compares what they produce rather than hashing their code.
 */
export type ReleaseCheck = { readonly _tag: "Same" } | { readonly _tag: "Differs"; readonly history: string; readonly seq: number };
export const compareReplays = <S>(histories: ReadonlyMap<string, number>, before: (history: string, seq: number) => S, after: (history: string, seq: number) => S, same: (a: S, b: S) => boolean): ReleaseCheck => {
  for (const [history, length] of histories) {
    for (let seq = 1; seq <= length; seq++) {
      if (!same(before(history, seq), after(history, seq))) return { _tag: "Differs", history, seq };
    }
  }
  return { _tag: "Same" };
};
export const admitRelease = (check: ReleaseCheck, versionChanged: boolean): { readonly _tag: "Release" } | { readonly _tag: "Refused"; readonly rule: string } =>
  check._tag === "Same" || versionChanged ? { _tag: "Release" } : { _tag: "Refused", rule: "replay-differs-same-version" };

/**
 * Who moves one executable model's pin to a release (EE-518). The door moves it with no person only when the model's
 * whole history replays the same under both and the release declares no new table version. The check names the last
 * sequence it read, so a line that landed since sends it back to check again. Held to models/pin-move.
 */
export type PinMove =
  | { readonly _tag: "DoorMoves" }
  | { readonly _tag: "CheckAgain"; readonly from: number }
  | { readonly _tag: "PersonDecides"; readonly why: "new-table-version" | "replay-differs" };
export const pinMove = (check: ReleaseCheck, checkedThrough: number, head: number, versionChanged: boolean): PinMove =>
  versionChanged ? { _tag: "PersonDecides", why: "new-table-version" }
  : check._tag === "Differs" ? { _tag: "PersonDecides", why: "replay-differs" }
  : checkedThrough !== head ? { _tag: "CheckAgain", from: checkedThrough + 1 }
  : { _tag: "DoorMoves" };
