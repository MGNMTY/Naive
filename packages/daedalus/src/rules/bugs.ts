// Each thing the checks find wrong, as the Bug of Essence 1.2 (A.3.2.2, EE-731, EE-804): what is known of it from the log
// it was found in, a later log, and what the record of its repair says. Nothing of it is stored. Pure: scripts/essence-bugs-read.ts reads.
import type { Log, Result } from "sarif";
import { RULES } from "./registry.ts";
import { messageShown } from "./sarif.ts";
import { BEFORE, stateOf } from "../../../statechart/src/alpha.ts";
import { BUG, type BugFacts, bugItemsOf } from "../essence/build-things.ts";
import { answeredLines } from "../essence/facts.ts";

/** What a build record says of a finding it repairs or dismisses, and who holds that build's claim now. */
export interface Repair { readonly build: string; readonly finding: string; readonly judged_by: string; readonly because: string; readonly tokens?: number; readonly no_fault?: true; readonly builders: readonly string[]; readonly heldBy: string | null }

/** A log as the matching gave it back, the commit it was made on, and the rules that ran in it. */
export interface Seen { readonly log: Log; readonly revision: string; readonly ran: ReadonlySet<string> }

/** One bug: its id, and what is known of it. */
export interface Bug { readonly id: string; readonly facts: BugFacts }

/** The rules that compare two commits. They judge a change and not the system, so a later run can't show that a finding is gone. */
const OF_A_CHANGE: ReadonlySet<string> = new Set(RULES.filter((r) => r.run._tag === "command" && r.run.argv.includes("{base}")).map((r) => r.id));

const resultsOf = (log: Log): readonly Result[] => log.runs.flatMap((r) => r.results ?? []);
/** SARIF 3.27.9: a result that names no kind is a failure. */
const failed = (r: Result): boolean => (r.kind ?? "fail") === "fail";
const ruleOf = (r: Result): string => r.ruleId ?? r.rule?.id ?? "";
const filesOf = (r: Result): string[] => [...new Set((r.locations ?? []).flatMap((l) => (l.physicalLocation?.artifactLocation?.uri === undefined ? [] : [decodeURIComponent(l.physicalLocation.artifactLocation.uri)])))];

/** The log with its failures alone, so that the matching compares a finding with a finding and never with a rule that passed. */
export const failuresOf = (log: Log): Log => ({ ...log, runs: log.runs.map((r) => ({ ...r, results: (r.results ?? []).filter((x) => failed(x) && !OF_A_CHANGE.has(ruleOf(x))) })) });

/** The rules that gave an answer in a log. One that could not run, or does not apply, gave none. */
export const ranIn = (log: Log): ReadonlySet<string> => new Set(resultsOf(log).filter((r) => ["fail", "pass"].includes(r.kind ?? "fail")).map(ruleOf));

/** SARIF 3.27.23: dismissed when somebody asked for it and nobody still discusses or refuses it. */
const dismissed = (r: Result): boolean => (r.suppressions ?? []).length > 0 && r.suppressions!.every((s) => (s.status ?? "accepted") === "accepted");

/** What tells two findings in one place apart: what is said and where exactly. The matching may give them back in another order. */
const words = (r: Result): string => JSON.stringify([r.message.text, (r.locations ?? []).map((l) => l.physicalLocation?.region)]);

/** An id of its own for each finding that stands in one log: its rule, the commit it was found on, and its place. Two in one place are numbered by what they say. */
const named = (seen: Seen): readonly { readonly id: string; readonly result: Result; readonly seen: Seen }[] => {
  const places = new Map<string, Result[]>();
  // What the later log no longer holds is carried in it as absent, and was found on the earlier commit.
  const at = resultsOf(seen.log).filter((r) => r.baselineState !== "absent").map((result) => {
    const file = filesOf(result)[0], line = result.locations?.[0]?.physicalLocation?.region?.startLine;
    const place = `${ruleOf(result)}@${seen.revision.slice(0, 12)}${file === undefined ? "" : `:${file}`}${line === undefined ? "" : `:${line}`}`;
    places.set(place, [...places.get(place) ?? [], result]);
    return { place, result };
  });
  for (const [place, results] of places) places.set(place, results.toSorted((a, b) => (words(a) < words(b) ? -1 : words(a) > words(b) ? 1 : 0)));
  return at.map(({ place, result }) => { const n = places.get(place)!.indexOf(result) + 1; return { id: n === 1 ? place : `${place}#${n}`, result, seen }; });
};

/** What the later log says of each finding of the first: the same one as it stands now, by the id the matching gave both. */
const nowOf = (later: Seen | null): ReadonlyMap<string | undefined, Result> => new Map(later === null ? [] : resultsOf(later.log).map((r) => [r.correlationGuid, r] as const));

/** The files of each finding that is gone, which is where its repair is looked for. */
export const goneFrom = (found: Seen, later: Seen | null): readonly (readonly string[])[] =>
  resultsOf(found.log).filter((r) => nowOf(later).get(r.correlationGuid)?.baselineState === "absent").map(filesOf).filter((files) => files.length > 0);

/** What git and GitHub say of the repairs: the last commit between the two logs that changes the files of a finding (by those files), and who confirmed the change a commit came with. */
export interface Corrections { readonly by: ReadonlyMap<string, string>; readonly confirmed: ReadonlyMap<string, string> }
export const filesKey = (files: readonly string[]): string => files.join("\n");

/** Every bug of the first log, and every one the later log found anew. `agent` is who asks, whose own claim is in nobody's way. */
export const bugsOf = (found: Seen, later: Seen | null, repairs: readonly Repair[], corrections: Corrections, agent?: string): readonly Bug[] => {
  const now = nowOf(later);
  const anew = later === null ? [] : named(later).filter((x) => x.result.baselineState === "new");
  return [...named(found), ...anew].map(({ id, result, seen }) => {
    const rule = ruleOf(result), files = filesOf(result), last = now.get(result.correlationGuid) ?? result, gone = last.baselineState === "absent";
    const told = repairs.filter((r) => r.finding === id), fault = told.find((r) => r.no_fault !== true) ?? null;
    // A rule that did not run again says nothing of what it found before, though the matching no longer sees it.
    const absent = gone && later!.ran.has(rule), closed = absent || dismissed(last);
    // The agent that built a change is no judge of whether there was anything to repair (EE-789), and a record that names no builder can't show that another one judged.
    const none = closed ? told.find((r) => r.no_fault === true && r.builders.length > 0 && !r.builders.includes(r.judged_by)) ?? null : null;
    const commit = absent ? corrections.by.get(filesKey(files)) ?? null : null, message = result.message.text ?? "";
    return {
      id,
      facts: {
        reported: true, level: result.level === "none" ? null : result.level ?? "warning", locatedIn: files,
        details: message === "" ? null : { message: messageShown(message), foundAt: seen.revision },
        impact: fault === null ? null : { by: fault.judged_by, because: fault.because }, costTokens: fault?.tokens ?? null,
        heldBy: absent ? null : told.find((r) => r.heldBy !== null && r.heldBy !== agent)?.heldBy ?? null,
        correctedBy: commit, fixedAt: commit === null ? null : later!.revision, absentAt: absent ? later!.revision : null,
        closedBy: commit === null ? null : corrections.confirmed.get(commit) ?? null,
        noFault: none === null ? null : { by: none.judged_by, because: none.because }, closedInLog: closed,
      },
    };
  });
};

/** What a person reads: each bug with its state and what is in the way of the next one, or with every item of its checklists. */
export const bugLines = (bugs: readonly Bug[], items: boolean): string[] => bugs.length === 0 ? ["no bug: the rules that ran found nothing wrong"] : bugs.flatMap(({ id, facts }) => {
  const all = bugItemsOf(facts), open = all.find((i) => i.stands !== "yes");
  return [id, `  Bug: ${stateOf(BUG, facts) ?? BEFORE}   ${facts.details?.message.split("\n")[0] ?? ""}`,
    ...(items ? answeredLines(all) : open === undefined ? [] : [`  Bug::${open.state}: "${open.item}" ${open.says}`])];
});
