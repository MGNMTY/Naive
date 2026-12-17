// The health run's own rules (EE-359), pure: when a run is due, and which issues it opens, comments on or closes.
// Modelled in docs/master/models/health-run: one open issue per check that did not fire (nodedupe.cfg breaks without
// it), closed by the first run after a person fixes the check.
import type { Outcome } from "./case.ts";

/** A run is due nightly, by hand, and once every EVERY merges to main. */
export const EVERY = 20;

/**
 * What started the workflow. On a push, the count of first-parent commits on main before and after it: the push is
 * due when it crosses a multiple of EVERY, so a run comes every EVERY merges and nothing has to be stored.
 */
export type Trigger =
  | { readonly kind: "schedule" }
  | { readonly kind: "manual" }
  | { readonly kind: "push"; readonly before: number; readonly after: number };

export function due(t: Trigger): boolean {
  return false;
}

/** How each case of one check came out on main. */
export type CheckResult = { readonly check: string; readonly outcomes: readonly { readonly case: string; readonly outcome: Outcome; readonly text: string }[] };

/** An open health issue, found by its label and title. */
export type OpenIssue = { readonly number: number; readonly check: string };

export type Action =
  | { readonly kind: "open"; readonly check: string; readonly title: string; readonly body: string }
  | { readonly kind: "comment"; readonly number: number; readonly check: string; readonly body: string }
  | { readonly kind: "close"; readonly number: number; readonly check: string; readonly body: string };

/** The label every health issue carries. */
export const LABEL = "daedalus-health";

/** The title of a check's health issue; checkOf reads it back. */
export const titleOf = (check: string): string => `Daedalus health: ${check} did not fire`;
export const checkOf = (title: string): string | undefined => /^Daedalus health: (daedalus:[a-z0-9-]+) did not fire$/.exec(title)?.[1];

/** The issues to open, comment on and close for one run's results. Pure. */
export function issuePlan(results: readonly CheckResult[], open: readonly OpenIssue[], run: string): Action[] {
  return [];
}
