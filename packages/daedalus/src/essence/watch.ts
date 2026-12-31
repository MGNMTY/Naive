// The changes of a build's state (EE-727, EE-731). A build's state is worked out on every read and never stored
// (./build-things.ts), and neither is a change of it: ./history.ts works out when each one happened from what GitHub kept
// (EE-796). This file says what counts as a change.
import { BEFORE } from "../../../statechart/src/alpha.ts";

/** One thing of a build moving from one state to another, and when that was seen. */
export interface Change { readonly build: string; readonly thing: string; readonly from: string; readonly to: string; readonly at: string }
/** The state of each of a build's things, by the thing's name. */
export type Seen = Readonly<Record<string, string>>;

/** What changed between the last sight of a build and this one. A thing never seen before starts from no state. Pure. */
export const changesOf = (build: string, before: Seen | null, now: Seen, at: string): Change[] =>
  Object.entries(now).flatMap(([thing, to]) => {
    const from = before?.[thing] ?? BEFORE;
    return from === to ? [] : [{ build, thing, from, to, at }];
  });

/** Where a build's things were last seen, from the recorded changes in the order they were recorded; null when it was never seen. Pure. */
export const lastSeen = (changes: readonly Change[], build: string): Seen | null => {
  const seen: Record<string, string> = {};
  for (const c of changes) if (c.build === build) seen[c.thing] = c.to;
  return Object.keys(seen).length === 0 ? null : seen;
};
