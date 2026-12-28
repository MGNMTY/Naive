// What is seen of one real build, turned into the facts its four things are judged on (./build-things.ts). Pure: the
// command in ./state.ts does the reading. Nothing is guessed. What was not read counts as not there, and a record that
// has no field for an answer leaves that answer open.

import type { BuildState } from "../../../naive/src/engine/kinds/build.ts";
import type { BuildRecord } from "../../scripts/preflight.ts";
import type { BuildFacts, thingsOf } from "./build-things.ts";

/**
 * The day from which a new build is asked the three new facts (EE-736). A build first recorded before it is not. Null
 * while a build record has no field to hold the answers: until then nobody can answer, so nobody is asked.
 */
export const ASKED_FROM: string | null = null;

/** What GitHub says of a build's pull request and its head. */
export interface OnGitHub { readonly claimed: boolean; /** The preflight check passed on the pushed head. */ readonly preflight: boolean; readonly testsPass: boolean; readonly verifier: "pass" | "fail" | null; readonly merged: boolean }

/** Everything read about one build. */
export interface Seen {
  readonly record: BuildRecord;
  /** The plan line the record names is on main. */
  readonly planLine: boolean;
  /** The build kind's state for the change that carries the record. */
  readonly readiness: BuildState;
  /** When the record was first committed, or null when that could not be read. */
  readonly firstRecorded: string | null;
  /** Its place among the builds waiting, by which views depend on which, or null when it was not worked out. */
  readonly rank: number | null;
  /** Null when GitHub was not asked. */
  readonly github: OnGitHub | null;
}

/** The facts of a build, from what was seen of it. */
export const factsOf = (seen: Seen, askedFrom: string | null = ASKED_FROM): BuildFacts => ({
  record: true, decisions: seen.record.decisions, planLine: seen.planLine, realizes: seen.record.realizes,
  acceptance: seen.record.spec?.acceptance.length ?? 0,
  // A landed build cannot be judged again from main: its skeleton is no ancestor of the one commit it landed as. The
  // preflight that passed on its pushed head is the answer.
  readiness: seen.github?.preflight ? "ready" : seen.readiness,
  recordedBeforeTheRule: askedFrom === null || (seen.firstRecorded !== null && seen.firstRecorded.slice(0, 10) < askedFrom),
  // A build record has no field for either yet, so neither is answered.
  buildOrBuy: null, outside: null, rank: seen.rank,
  claimed: seen.github?.claimed ?? false, testsPass: seen.github?.testsPass ?? false, verifier: seen.github?.verifier ?? null, merged: seen.github?.merged ?? false,
});

/** What a person reads for one build: the state of each thing, then every checkpoint in the way. */
export const linesOf = (id: string, things: ReturnType<typeof thingsOf>, askedGitHub: boolean): string[] => [
  id,
  `  Requirement Item: ${things.requirement ?? "(no state)"}   Software System Element: ${things.element ?? "(no state)"}   Task: ${things.task ?? "(no state)"}`,
  ...(askedGitHub ? [] : ["  GitHub was not asked: whether it is taken, tested, verified or landed is not known here, and counts as not there"]),
  ...things.inTheWay.map((w) => `  ${w}`),
];
