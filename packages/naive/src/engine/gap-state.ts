// Reading a baseline against one part of a target architecture (EE-269):
// what counts as a match, and the gap's decision as
// the machine reads it. Pure, so the gap engine (packages/naive/src/engine/gap.ts) and its tests read one rule.
//
//   compare("A cheap base.", "a cheap  base")                              // true
//   readValues("b2b", ["B2C", "b2b"])                                      // "matches"
//
// The gap's own lifecycle is not here: it is the gap kind on the one machine every node kind runs
// (packages/naive/src/engine/kinds/gap.ts, EE-300), whose table the Lean model in
// packages/naive/lean/Naive/Gaps.lean reads.

import { TELOS_ROUTE } from "./target-parts.ts";

/** Who causes a decision event: a person, or an agent. */
export const ACTORS = ["person", "agent"] as const;
export type Actor = typeof ACTORS[number];

/** The two candidates every gap decision carries, as their candidate ids (EE-211). */
export const CHANGE_THE_THING = "change-the-thing";
export const CHANGE_THE_TARGET = "change-the-target";

/** Whether a reason says something. */
export const hasReason = (reason: string | null | undefined): boolean => typeof reason === "string" && reason.trim() !== "";

/** What a baseline says against a target: it matches, it differs, or nothing evidenced says. */
export type Reading = "matches" | "differs" | "unknown";

/**
 * A value as the comparison sees it, or null when it is not one value: a number as its decimal form ("1,000" and
 * 1000 are both "1000"), true or false, or a string trimmed, its runs of white space made one space, a final period
 * dropped and lower-cased. An object, an array, an empty string and null are not one value.
 */
export function normalize(v: unknown): string | null {
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : null;
  if (typeof v === "boolean") return String(v);
  if (typeof v !== "string") return null;
  const s = v.trim().replace(/\s+/g, " ").replace(/\.$/, "").toLowerCase();
  if (s === "") return null;
  return /^-?\d{1,3}(,\d{3})+(\.\d+)?$|^-?\d+(\.\d+)?$/.test(s) ? String(Number(s.replace(/,/g, ""))) : s;
}

/** Whether a baseline value is the target value: equal once both are normalized. Two values that are not one value never match. */
export function compare(target: unknown, baseline: unknown): boolean {
  const a = normalize(target), b = normalize(baseline);
  return a !== null && a === b;
}

/** The reading of every evidenced baseline value against a target: matches when one is the target, differs when there are some and none is, unknown when there are none. */
export const readValues = (target: unknown, evidenced: readonly unknown[]): Reading =>
  !evidenced.length ? "unknown" : evidenced.some((v) => compare(target, v)) ? "matches" : "differs";

/** A gap decision as the gap kind reads it: its status, the candidate a person chose, who decided, their name and the reasons they gave. */
export type GapDecision = { status: string; answer: string | null; by: Actor | null; who: string | null; reason: string | null };

/** A linked record's status, or null when the record is missing. */
export type Linked = { route: string; kind: "telos" | "goal" | "requirement" | "bet"; status: string | null; exists: boolean };
/** The linked record's kind from its route. */
export const linkedKind = (route: string): Linked["kind"] =>
  route === TELOS_ROUTE ? "telos" : route.startsWith("strategy/goals/") ? "goal" : route.startsWith("strategy/requirements/") ? "requirement" : "bet";

/** What a linked part means, and what its record's status says against it. Pure. */
export function linkedBaseline(l: Linked): { target: string | null; baseline: string | null; reading: Reading; why: string } {
  if (!l.exists) return { target: null, baseline: null, reading: "unknown", why: `${l.route} is missing, so nothing says where it stands` };
  switch (l.kind) {
    case "goal": {
      const s = l.status ?? "proposed";
      return { target: "met", baseline: s, reading: s === "met" ? "matches" : s === "missed" ? "differs" : "unknown", why: `the goal is ${s}${s === "met" || s === "missed" ? ", as a person settled it" : ": not settled yet"}` };
    }
    case "bet": {
      const s = l.status ?? "proposed";
      return { target: "supported", baseline: s, reading: s === "supported" ? "matches" : s === "refuted" ? "differs" : "unknown", why: `the bet is ${s}${s === "supported" || s === "refuted" ? ", a person's verdict on the evidence" : ": no verdict yet"}` };
    }
    case "requirement":
      return { target: "verified", baseline: null, reading: "unknown", why: "a requirement's status says only whether it is in force, and verified_by names how it is verified while no record says it was (not built)" };
    case "telos": {
      if (l.status === null) return { target: "met", baseline: null, reading: "unknown", why: "an unmigrated telos keeps no status: naive upgrade folds it into the goal of kind venture, which a person settles" };
      const s = l.status;
      return { target: "met", baseline: s, reading: s === "met" ? "matches" : s === "missed" ? "differs" : "unknown", why: `the telos is the goal of kind venture, which is ${s}${s === "met" || s === "missed" ? ", as a person settled it" : ": not settled yet"}` };
    }
    default: { const _exhaustive: never = l.kind; return _exhaustive; }
  }
}
