// What is seen of one real build, turned into the facts its four things are judged on (./build-things.ts). Pure: the
// command in ./state.ts does the reading. Nothing is guessed. What was not read counts as not there, and a record that
// does not give an answer leaves that answer open.

import type { BuildRecord } from "../../scripts/preflight.ts";
import { UNANSWERED, type BuildFacts, type BuildState, type thingsOf } from "./build-things.ts";

/**
 * The first day a build's plan line may carry for the build to be asked the three new facts (EE-736): the day after
 * Torian agreed how they are answered (EE-742). The preflight asks by the same day.
 */
export const ASKED_FROM = "2026-12-29";

/** What GitHub says of a build's pull request and its head. */
export interface OnGitHub { readonly claimed: boolean; /** The preflight check passed on the pushed head. */ readonly preflight: boolean; readonly testsPass: boolean; readonly verifier: "pass" | "fail" | null; readonly merged: boolean }

/** Everything read about one build. */
export interface Seen {
  readonly record: BuildRecord;
  /** The plan line the record names is on main. */
  readonly planLine: boolean;
  /** The build kind's state for the change that carries the record. */
  readonly readiness: BuildState;
  /** The date its plan line carries, or null when that could not be read. */
  readonly planned: string | null;
  /** Its place among the builds waiting, by which views depend on which, or null when it was not worked out. */
  readonly rank: number | null;
  /** Null when GitHub was not asked. */
  readonly github: OnGitHub | null;
}

/** The facts of a build, from what was seen of it. */
export const factsOf = (seen: Seen, askedFrom: string = ASKED_FROM): BuildFacts => ({
  record: true, decisions: seen.record.decisions, planLine: seen.planLine, realizes: seen.record.realizes,
  acceptance: seen.record.spec?.acceptance.length ?? 0,
  // A landed build cannot be judged again from main: its skeleton is no ancestor of the one commit it landed as. The
  // preflight that passed on its pushed head is the answer.
  readiness: seen.github?.preflight ? "ready" : seen.readiness,
  recordedBeforeTheRule: seen.planned !== null && seen.planned < askedFrom,
  // The preflight refuses a proof that names a test that is not there; here a system is proved when a test is named.
  buildOrBuy: seen.record.buy_or_build === undefined ? null : { explored: seen.record.buy_or_build.explored.map((e) => e.name).join(", "), decided: seen.record.buy_or_build.decided },
  outside: seen.record.outside?.map((o) => ({ system: o.system, provedBy: o.proved_by ?? null })) ?? null, rank: seen.rank,
  claimed: seen.github?.claimed ?? false, testsPass: seen.github?.testsPass ?? false, verifier: seen.github?.verifier ?? null, merged: seen.github?.merged ?? false,
});

const OPEN = UNANSWERED.filter((u) => u.thing !== "Bug").length;
/** What a person reads for one build: the state of each thing, how much of the standard nothing answers yet, then every checkpoint in the way. */
export const linesOf = (id: string, things: ReturnType<typeof thingsOf>, askedGitHub: boolean): string[] => [
  id,
  `  Requirement Item: ${things.requirement ?? "(no state)"}   Software System Element: ${things.element ?? "(no state)"}   Task: ${things.task ?? "(no state)"}`,
  ...(askedGitHub ? [] : ["  GitHub was not asked: whether it is taken, tested, verified or landed is not known here, and counts as not there"]),
  `  ${OPEN} items of the standard's checklists for these three have no answer yet, so each state says less than the standard's`,
  ...things.inTheWay.map((w) => `  ${w}`),
];
