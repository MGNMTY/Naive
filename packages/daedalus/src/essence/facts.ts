// What is seen of one real build, turned into the facts its four things are judged on (./build-things.ts). Pure: the
// command in ./state.ts does the reading. Nothing is guessed. What was not read counts as not there, and a record that
// does not give an answer leaves that answer open.

import type { BuildRecord } from "../../scripts/preflight.ts";
import { itemsOf, JUDGED, UNANSWERED, type Answered, type BuildFacts, type BuildState, type Judgement, type JudgedItem, type Shown, type thingsOf } from "./build-things.ts";

/**
 * The first day a build's plan line may carry for the build to be asked the three new facts (EE-736): the day after
 * Torian agreed how they are answered (EE-742). The preflight asks by the same day.
 */
export const ASKED_FROM = "2026-12-29";

/** The first day a build's plan line may carry for the build to be asked what its record says beside its specification: the day after Torian agreed the items (EE-789). */
export const ITEMS_FROM = "2026-12-31";

/** What GitHub says of a build's pull request and its head. */
export interface OnGitHub { readonly claimed: boolean; /** The preflight check passed on the pushed head. */ readonly preflight: boolean; readonly testsPass: boolean; readonly verifier: "pass" | "fail" | null; readonly merged: boolean }

/** What GitHub says beside that (EE-789): the verifier's report, whether the head can join main, what it waits on, the tests on the joined commit and the pull request's text. */
export interface AlsoOnGitHub { readonly report: string | null; readonly joins: boolean; readonly checksWaited: readonly string[]; readonly testedJoined: boolean; readonly body: string }

/** What git shows of a build, who built it, and the digest of each thing somebody may judge (./evidence.ts). */
export interface Evidence { readonly shown: Shown; readonly builders: readonly string[]; readonly digests: Readonly<Record<JudgedItem, string>> }

/** Everything read about one build. */
export interface Seen {
  readonly record: BuildRecord;
  /** The plan line the record names is on main before the change. One the change brings counts too (EE-777): `planned` says it is there. */
  readonly planLine: boolean;
  /** The build kind's state for the change that carries the record. */
  readonly readiness: BuildState;
  /** The date its plan line carries, or null when that could not be read. */
  readonly planned: string | null;
  /** Its place among the builds waiting, by which views depend on which, or null when it was not worked out. */
  readonly rank: number | null;
  /** Null when GitHub was not asked. */
  readonly github: OnGitHub | null;
  readonly alsoGitHub: AlsoOnGitHub | null;
  /** The tokens the pull request's text reports, or null when it gives none. */
  readonly tokensSpent: number | null;
  /** What its plan line is about, or null when it could not be read. */
  readonly about: string | null;
  readonly evidence: Evidence;
}

/** What was judged of each item. The last judgement of an item is the one that stands; the builder's own, or one of a text that changed since, does not count. */
export const judgedOf = (seen: Seen): BuildFacts["told"]["judged"] => {
  const found: Partial<Record<JudgedItem, Judgement>> = {};
  for (const j of seen.record.judged ?? []) found[j.item] = { holds: j.holds, by: j.by, because: j.because,
    void: seen.evidence.builders.includes(j.by) ? `${j.by} judged it and also built it, so that does not count` : j.of !== seen.evidence.digests[j.item] ? `what ${j.by} judged has changed since` : null };
  return found;
};

type Judged = NonNullable<BuildRecord["judged"]>[number];
/** The judgement asked for, or why it is refused. Pure. */
export const judgementOf = (asked: { readonly item?: string; readonly by?: string; readonly holds?: string; readonly because?: string }, evidence: Pick<Evidence, "builders" | "digests">, at: string): Judged | string => {
  const item = /^[1-9]$/.test(asked.item ?? "") ? JUDGED[Number(asked.item) - 1] : undefined;
  if (item === undefined) return `--item is a number from 1 to ${JUDGED.length}: got "${asked.item ?? ""}"`;
  if (!asked.by?.trim()) return "--by names the agent session or the message that judged it";
  if (evidence.builders.includes(asked.by)) return `${asked.by} built it, and the builder does not judge its own build`;
  if (asked.holds !== "yes" && asked.holds !== "no") return `--holds is yes or no: got "${asked.holds ?? ""}"`;
  if (!asked.because?.trim()) return "--because says why";
  return { item, by: asked.by, at, of: evidence.digests[item], holds: asked.holds === "yes", because: asked.because };
};

/** The facts of a build, from what was seen of it. */
export const factsOf = (seen: Seen, askedFrom: string = ASKED_FROM, itemsFrom: string = ITEMS_FROM): BuildFacts => ({
  record: true, decisions: seen.record.decisions, planLine: seen.planLine || seen.planned !== null, realizes: seen.record.realizes,
  acceptance: seen.record.spec?.acceptance.length ?? 0, ...(seen.record.plan === true ? { plan: true } : {}),
  // A landed build cannot be judged again from main: its skeleton is no ancestor of the one commit it landed as. The
  // preflight that passed on its pushed head is the answer.
  readiness: seen.github?.preflight ? "ready" : seen.readiness,
  recordedBeforeTheRule: seen.planned !== null && seen.planned < askedFrom,
  // The preflight refuses a proof that names a test that is not there; here a system is proved when a test is named.
  buildOrBuy: seen.record.buy_or_build === undefined ? null : { explored: seen.record.buy_or_build.explored.map((e) => e.name).join(", "), decided: seen.record.buy_or_build.decided },
  outside: seen.record.outside?.map((o) => ({ system: o.system, provedBy: o.proved_by ?? null, needs: o.needs ?? null })) ?? null, rank: seen.rank,
  claimed: seen.github?.claimed ?? false, testsPass: seen.github?.testsPass ?? false, verifier: seen.github?.verifier ?? null, merged: seen.github?.merged ?? false,
  about: seen.about, specified: seen.record.spec !== undefined, recordedBeforeTheItems: seen.planned !== null && seen.planned < itemsFrom, shown: seen.evidence.shown,
  told: { constraints: seen.record.constraints ?? null, outcomes: seen.record.outcomes ?? null, judged: judgedOf(seen),
    task: seen.record.task === undefined ? null : { doneBy: seen.record.task.done_by, tokens: seen.record.task.tokens, finishBy: seen.record.task.finish_by, agreedBy: seen.record.task.agreed_by } },
  report: seen.alsoGitHub?.report ?? null, joins: seen.alsoGitHub?.joins ?? false, checksWaited: seen.alsoGitHub?.checksWaited ?? ["GitHub's answer"], testedJoined: seen.alsoGitHub?.testedJoined ?? false,
  tokensSpent: seen.tokensSpent,
});

const OPEN = UNANSWERED.filter((u) => u.thing !== "Bug");
/** What a person reads for one build: the state of each thing, what of the standard is not answered or not asked, then every checkpoint in the way. */
export const linesOf = (id: string, things: ReturnType<typeof thingsOf>, askedGitHub: boolean): string[] => [
  id,
  `  Requirement Item: ${things.requirement ?? "(no state)"}   Software System Element: ${things.element ?? "(no state)"}   Task: ${things.task ?? "(no state)"}`,
  ...(askedGitHub ? [] : ["  GitHub was not asked: whether it is taken, tested, verified or landed is not known here, and counts as not there"]),
  ...OPEN.map((u) => `  no answer yet, ${u.thing}::${u.state}: "${u.item}" ${u.because}`),
  ...(things.notAsked === 0 ? [] : [`  ${things.notAsked} items are not asked of it, because it was planned before they could be answered, so each state says less than the standard's`]),
  ...things.inTheWay.map((w) => `  ${w}`),
];

/** What a person reads when they ask for every item: each in the standard's words, how it stands, and what says so. */
export const itemLinesOf = (facts: BuildFacts): string[] => answeredLines(itemsOf(facts));
/** The same for the items of any thing (EE-804). */
export const answeredLines = (items: readonly Answered[]): string[] =>
  items.flatMap((i, n) => [
    ...(items[n - 1]?.thing === i.thing && items[n - 1]?.state === i.state ? [] : [`${i.thing}::${i.state}`]),
    `  ${i.stands}: ${i.item}`, `      ${i.says}`,
  ]);
