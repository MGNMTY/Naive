#!/usr/bin/env node
// What is due (EE-182). Every program, one per level 3 process, says what starts it (`triggers`, B15 section 8.3):
// a request, a schedule or a record reaching a state. This reads those triggers for the functions a venture lists in
// venture.json departments from packages/naive/src/functions/programs-facts.json (B15 section 9), with the venture's
// run log and its provenance log, and says which programs are due now and why. It starts nothing: a person or the
// loop (`naive loop`, EE-183) starts a due program as its function agent, and the run records itself.
//
//   schedule once   due until it has run once (what the old intake workflows were).
//   schedule        due when it has never run, or when the cadence has passed since its last finished run.
//   record state    due when a record of its type went live after its last finished run began, unless that run wrote it
//                   itself. A change made while a run is open may be one the run did not read, and a run that waits on a
//                   person is open for days, so it counts (docs/master/B15-programs/models/subject-runs/, sr-end.cfg is the bug).
//                   A run recorded with no start is counted from its end. A draft held for a person
//                   does not count until the person accepts it. A write counts when it took the record into the state
//                   the trigger names: `created` is a record's first write, any other name a change of `status` to it.
//                   A write whose content was not kept counts, so a program is started once too often, never missed.
//   request         never due on its own: a lead or a person hands it off.
//
// A program may have several triggers. Each is worked out on its own, and the entry reports the most pressing: due,
// then not due, then on request; on the same status the one next due sooner, then the first in the program's order.
//
// A program that runs once for each record of a type (`subject`, program/subject.ts) has one entry for its intake, the
// run that makes those records, and one for each live record that is due or waits. Its triggers are worked out for each
// from that record's own runs. A write starts the run of the record it is, or of the records it names; one that names
// none starts the intake when the intake reads its type, and every live record's run otherwise. What the intake writes on
// a record always starts that record's run. Where the intake only begins an activity and each record's own run finishes it
// (program/intake.ts), a write also starts the run of each live record for the same thing, such as the standards of the
// product an order names, and a record that ends starts the intake, which may owe a new one in its place
// (docs/master/B15-programs/models/split-intake/, si-far.cfg and si-forgets.cfg are the bugs).
//
// A run that waits on a person is `waiting`, whatever its triggers say: it is under way, and the entry names the
// question. What changed since is read when it ends.
//
// Whatever its triggers say, a program whose prerequisites are not met is blocked, never due (EE-217,
// packages/naive/src/engine/prerequisites.ts): its entry carries what it waits on, and the loop never starts it.
//
// A trigger may also say `during` a campaign or a sprint (EE-186). Then it is due only while a time box of that kind
// is open (operations/time-boxes/<id>.json: active, after `starts` and before `ends`) that lists the program or its
// function, and a record state counts only from the time box's start. Each entry names the open time box that covers
// it, of any kind, so the loop can take the time box's mode. A time box whose every exit criterion is met covers
// nothing more, exactly as one past its end does not (EE-264, packages/naive/src/engine/time-box-exit.ts): the verdict
// is attached when the time boxes are read, and `isOpen` reads it.
//
// A run is one line of <venture>/.naive/workflow-runs.jsonl. A failed run does not move a schedule: the program stays
// due. A skipped run is a person saying this occurrence will not run, so it settles the occurrence the way a finished
// run does. The phase module (packages/naive/src/phases/<id>/phase.json) lists the programs active in the venture's
// phase, and each entry says whether its program is one of them.
//
// The run log, the time boxes, the meetings and a venture's config may still name a key from before the programs,
// `<function>/<workflow file>`. The log is hash chained, so it is never rewritten: `underPrograms` reads each old key
// under the program it became (programs-facts.json `renamed`), and so does every reader here. `readRuns` gives the
// lines as written, for the readers that check the chain.
//
// A run may also name the steps it finished (`steps`, from --steps). A run that names none says nothing about its
// steps, never that every step was done; the skipped ledger (packages/naive/src/engine/skipped.ts, EE-213) reads the
// activities a reporting run left out.
//
//   node packages/naive/src/engine/due.ts <venture dir> [--at <iso>] [--function <id>] [--json]
//   node packages/naive/src/engine/due.ts <venture dir> record <function>/<process> [--for <subject id>] [--outcome done|failed|skipped] [--by <who>] [--at <iso>] [--steps a,b]
//   naive due [record ...]
//
// due() is pure. Reading and writing files is an Effect through VentureFs (EE-125).

import { isDeepStrictEqual } from "node:util";
import { Effect } from "effect";
import { VentureFs, readJson } from "../core/effect/fs.ts";
import { CannotRun, IoError, Refused } from "../core/effect/errors.ts";
import type { NaiveError } from "../core/effect/errors.ts";
import { runMain } from "../core/effect/run.ts";
import { readBlobEffect } from "../core/blobs.ts";
import { entriesEffect } from "../core/provenance.ts";
import { freshKey } from "../core/timeline-port.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { loadPhase } from "../phases/phases.ts";
import { programFacts } from "./agents/function-spec.ts";
import { programKeyOf, type ProgramFact, type ProgramFacts, type TriggerFact } from "./program/facts.ts";
import { saidNo, type KeptNo } from "./program/kept-no.ts";
import { openProgramRuns } from "./program/open-runs.ts";
import { DEFAULT_TRIES } from "./program/program.ts";
import { waitingLine } from "./program/questions.ts";
import { readType, typeAt } from "./program/records.ts";
import type { Rec } from "./program/program.ts";
import { isLive, ownersOf, sameThing } from "./program/subject.ts";
import { runOfSession } from "../records/door-migration-store.ts";
import { blockedForEffect } from "./prerequisites.ts";
import type { Missing, Prerequisites } from "./prerequisites.ts";
import { toolLocksOf, workerRefusal } from "./tool-lock.ts";
import type { ToolLock } from "./tool-lock.ts";
import { functionsOfEffect } from "./research-programs.ts";
import { boxState, readTimeBoxes } from "./time-box-exit.ts";
import type { TimeBoxExit } from "./time-box-exit.ts";
import type { TimeBox } from "../records/types/records.d.ts";
import type { StepResult } from "./run-proof.ts";
import { appendLine } from "../platform/graph/timeline.ts";

export const RUNS = ".naive/workflow-runs.jsonl";
/** The provenance activities that put a record's content live. A draft is not one: it waits for a person. */
export const LIVE = new Set(["write", "accept", "merge", "rollback"]);

export type Cadence = "daily" | "weekly" | "monthly" | "quarterly";
/** The part of a program due reads (programs-facts.json). */
export type DueProgram = Pick<ProgramFact, "key" | "function" | "title" | "triggers" | "subject"> & { readonly activities?: ProgramFact["activities"]; readonly asks_model?: ProgramFact["asks_model"] };
/**
 * One line of the run log. `steps` is the step ids the run finished, when it reported them (the older form, which
 * proves nothing). `run`, `started`, `results` and `observed` are the run's package (EE-227,
 * packages/naive/src/engine/run-proof.ts): one result per step with the provenance lines it wrote, checked against the
 * log, and whether the runner observed each step's window itself.
 */
export type WorkflowRun = {
  workflow: string; at: string; outcome: "done" | "failed" | "skipped" | "incomplete"; by: string; steps?: readonly string[];
  run?: string; started?: string; results?: readonly StepResult[]; observed?: boolean;
  /** What this run was about, for a workflow that runs once per thing (`subject`): the subject's id, as --for named it. */
  for?: string;
  /** For a child run (a step that `calls` another workflow): the parent run and the step its own id is derived from. */
  parent?: { run: string; step: string };
  /** For a run a person reran from a step (`naive process rerun`, or `naive workflow rerun` for an old workflow): the run it reran, the step it ran from, and who asked where the program's runner knows. */
  rerun?: { from: string; step: string; by?: string };
  /** On a program's rerun, the steps it took over from the run it reran, which are among `steps` too. */
  carried?: readonly string[];
  /**
   * Set on a run packages/naive/importers/run-program.ts recorded: the program version it ran (B15 section 8.1). Its outcome is the
   * durable engine's, so a done line means every activity's exit check passed.
   */
  program?: { version: string };
  /** Set on a skipped run the runner closed because the record it was for had ended. Nobody skipped it and no work is left. */
  subject_ended?: true;
  /** Set on an incomplete run, which ended with nothing failed because records it needs are missing: the record types it waits for. */
  waits_for?: readonly string[];
  /** What people said no to that still stands, and the first day one of them named to be asked again (EE-644, program/kept-no.ts). */
  noes?: readonly KeptNo[];
  asks_on?: string;
  /** Its place in the run log's hash chain (packages/naive/src/platform/run-chain.ts), set by recordRun. */
  prev?: string; hash?: string;
  /** Set on a run another working copy of this business finished and a sync pull brought down (core/log-sync.ts). */
  rechained_from?: { hash: string; prev: string; working_copy: string; seq?: number; timeline_key?: string };
};
/**
 * A write the provenance log holds: the route written, when, and the states it took the record into (`created` on a
 * first write, and its new `status`), or none when the content was not kept, so the state cannot be told. `changed` is the
 * fields a later write gave another value, or none when either content was not kept. `run` is the run
 * that wrote it, `names` the subjects its content names, by the place of the subject's type, and `near` the live subjects
 * for the same thing, where a program's intake and its subjects' runs share an activity.
 */
export type Written = { route: string; at: string; reached?: readonly string[]; changed?: readonly string[]; holds?: Readonly<Record<string, unknown>>; run?: string; names?: Readonly<Record<string, readonly string[]>>; near?: Readonly<Record<string, readonly string[]>> };
export type DueStatus = "due" | "not-due" | "on-request" | "blocked" | "waiting";
/** A run that waits on a person: its program's key, the record it is for or null, the question, since when, the record somebody wrote that lets it go on unanswered, if one does, and whether what it may read has changed since it asked. */
export type WaitingRun = { readonly workflow: string; readonly subject: string | null; readonly wait: string; readonly since: string; readonly freed?: string | null; readonly moved?: boolean };
/** What stands beside the logs: the ids of the live records of each type a program runs once for, by place, the ids of all of them where a program runs for ended ones too, and the runs that wait. */
export type Standing = { readonly live: ReadonlyMap<string, readonly string[]>; readonly all?: ReadonlyMap<string, readonly string[]>; readonly waits: readonly WaitingRun[]; readonly unread?: ReadonlyMap<string, string> };
/**
 * The part of a time box this reads (time-box.schema.json). `exit` is the verdict on its exit criteria (EE-264),
 * attached by readTimeBoxes and never written to the file: a time box whose every criterion is met covers nothing
 * more, as one past its end does not.
 */
export type DueBox = Pick<TimeBox, "id" | "kind" | "starts" | "ends" | "status" | "workflows" | "loop_mode" | "set_by" | "exit_criteria"> & { functions?: readonly string[]; exit?: TimeBoxExit };
/** The open time box that covers a workflow, as an entry names it. */
export type CoveringBox = { readonly id: string, readonly kind: TimeBox["kind"], readonly loop_mode: TimeBox["loop_mode"] | null, readonly set_by: string | null };
export interface DueEntry {
  /** The program's key, `<function>/<process>`, the way a phase module names it. */
  readonly workflow: string,
  /** The record it is for, by id, in a program that runs once for each record of a type. Null for its intake and for any other program. */
  readonly subject: string | null,
  /** The person's question its open run waits on, or null. */
  readonly waits_on: string | null,
  readonly function: string,
  readonly title: string,
  /** The role that runs it. */
  readonly role: string,
  /** The trigger its status comes from: the most pressing of the program's. */
  readonly trigger: TriggerFact,
  readonly status: DueStatus,
  /** One sentence a person can read. */
  readonly why: string,
  /** When it last finished, found its records missing or a person skipped it, or null. */
  readonly last_done: string | null,
  /** When its last run failed, if nothing has settled it since, or null. */
  readonly last_failed: string | null,
  /** Why a person is asked before it starts, though nothing failed; unset when nobody needs to be. */
  readonly asks?: string,
  /** Set when its run asks no model, so the loop may start it where none is named. */
  readonly no_model?: true,
  /** Set when none of its steps is written, so there is nothing to start whatever its triggers say. */
  readonly unwritten?: true,
  /** For a schedule that has run: when it is next due. */
  readonly next_due: string | null,
  /** Whether the venture's phase lists it as active. */
  readonly in_phase: boolean,
  /** The open time box that covers it, or null. With a trigger `during`, one of that kind. */
  readonly time_box: CoveringBox | null,
  /** What its prerequisites are waiting on (EE-217), empty when nothing is. A blocked program is never started. */
  readonly missing: readonly Missing[],
  /** The tools its role requires that are not bound (EE-487), set only when they lock or degrade it. A locked program keeps its status, because a person may do it by hand: a worker is not started on it. */
  readonly tools?: ToolLock,
}

export { timeBoxSpan } from "./time-box-span.ts";
import { now as clockNow } from "../platform/clock.ts";

/** Whether a time box is open at `now`: active, started, not yet ended, and not met on its exit criteria (EE-264). */
export const isOpen = (b: DueBox, now: string): boolean => boxState(b, now, b.exit) === "open";
/** Whether a time box lists a workflow by name or its function. */
export const covers = (b: DueBox, workflow: string): boolean => (b.workflows ?? []).includes(workflow) || (b.functions ?? []).some((f) => f === workflow.split("/")[0]);
/** The open time box covering a workflow at `now`, of one kind if given: the latest to start, then the first by id. */
export function openBox(boxes: readonly DueBox[], workflow: string, now: string, kind?: TimeBox["kind"]): DueBox | null {
  const open = boxes.filter((b) => (kind === undefined || b.kind === kind) && isOpen(b, now) && covers(b, workflow));
  open.sort((a, b) => Date.parse(b.starts) - Date.parse(a.starts) || a.id.localeCompare(b.id));
  return open[0] ?? null;
}

/** The moment one cadence after `from`, in UTC. A month is a calendar month, and a day past the month's end is its last day. */
export function after(from: string, cadence: Cadence): string {
  const d = new Date(from);
  if (cadence === "daily" || cadence === "weekly") return new Date(d.getTime() + (cadence === "daily" ? 1 : 7) * 86_400_000).toISOString();
  const months = cadence === "monthly" ? 1 : 3;
  const day = d.getUTCDate();
  const first = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1, d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), d.getUTCMilliseconds()));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  first.setUTCDate(Math.min(day, last));
  return first.toISOString();
}

/** Whether a written route matches a route pattern: `[id]` and `*` each stand for one segment. */
export function routeMatches(pattern: string, route: string): boolean {
  const p = pattern.split("/"), r = route.split("/");
  return p.length === r.length && p.every((seg, i) => seg === "*" || /^\[[^\]]+\]$/.test(seg) || seg === r[i]);
}

/** How pressing a status is, before prerequisites: due, then not due, then on request. */
const RANK: Readonly<Record<DueStatus, number>> = { "due": 0, "blocked": 0, "waiting": 0, "not-due": 1, "on-request": 2 };

/**
 * Whether one trigger's entry is more pressing than another's: a better status, or on the same status the one next
 * due sooner (a once trigger that has run is never due again, so a cadence beside it says when the program next is).
 * Of two that are due, a record that arrived says more than a date that passed. On a full tie the earlier trigger stays. Pure.
 */
const pressing = (e: Pick<DueEntry, "status" | "next_due" | "trigger">, m: Pick<DueEntry, "status" | "next_due" | "trigger">): boolean =>
  RANK[e.status] !== RANK[m.status] ? RANK[e.status] < RANK[m.status] : e.status === "due" && (e.trigger.kind === "record-state") !== (m.trigger.kind === "record-state") ? e.trigger.kind === "record-state" : e.next_due !== null && (m.next_due === null || e.next_due < m.next_due);

/** One thing a program runs for: all of it (`subject` null, which is the intake where there is one), or one record, with that lane's own runs, the writes that start it, and in `about` every write that is not about another record, which is what a run that found records missing waits for. */
type Lane = { readonly about: readonly Written[]; readonly subject: string | null; readonly runs: readonly WorkflowRun[]; readonly written: readonly Written[]; readonly handed: ReadonlySet<Written> };

/** Whether a program's intake only begins an activity that each subject's own run finishes (./program/intake.ts). Pure. */
const isSplit = (p: Pick<DueProgram, "activities">): boolean => p.activities?.some((a) => a.intake === "part") ?? false;

/** The lanes of one program. A program with no subject has one, with every run and every write. Pure. */
function lanesOf(p: DueProgram, runs: readonly WorkflowRun[], written: readonly Written[], live: Standing["live"]): Lane[] {
  const mine = runs.filter((r) => r.workflow === p.key), none: ReadonlySet<Written> = new Set();
  if (!p.subject) return [{ subject: null, runs: mine, written, about: written, handed: none }];
  const { place, intake } = p.subject, ids = live.get(place) ?? [];
  const intakeRuns = mine.filter((r) => r.for === undefined), intakeIds = new Set(intakeRuns.flatMap((r) => r.run ?? []));
  const toIntake: Written[] = [], toAll: Written[] = [], unnamed: Written[] = [], to = new Map<string, Written[]>(ids.map((id) => [id, []])), handed = new Set<Written>(), ended = new Set<Written>();
  const split = isSplit(p);
  for (const w of written) {
    const own = w.route.startsWith(`${place}/`) && ofType(place, w.route), id = w.route.slice(place.length + 1);
    const names = own ? [id] : w.names?.[place] ?? [], begun = own && w.run !== undefined && intakeIds.has(w.run);
    if (begun) handed.add(w);
    if (split && own && !to.has(id)) { ended.add(w); toIntake.push(w); }
    if (!names.length) unnamed.push(w);
    if (!own && !names.length && !intake.some((t) => ofType(t, w.route))) { toAll.push(w); continue; }
    if (!names.length) toIntake.push(w);
    // A draft the intake makes is for its own run alone, so it wakes no other for the same thing.
    for (const x of new Set([...names, ...(split && !begun ? w.near?.[place] ?? [] : [])])) to.get(x)?.push(w);
  }
  const byAt = (a: Written, b: Written): number => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0);
  return [
    { subject: null, runs: intakeRuns, written: toIntake, about: unnamed, handed: ended },
    ...ids.map((id): Lane => ({ subject: id, runs: mine.filter((r) => r.for === id), written: toAll.length ? [...to.get(id)!, ...toAll].sort(byAt) : to.get(id)!, about: [...new Set([...to.get(id)!, ...unnamed])].sort(byAt), handed })),
  ];
}

/** What is due at `now`, one entry per program and one for each record a program runs for that is due or waits: due ones first and then in the order given. */
export function due(programs: readonly DueProgram[], runs: readonly WorkflowRun[], written: readonly Written[], now: string, active: ReadonlySet<string> = new Set(), boxes: readonly DueBox[] = [], blocked: ReadonlyMap<string, Prerequisites> = new Map(), tools: ReadonlyMap<string, ToolLock> = new Map(), standing: Standing = { live: new Map(), waits: [] }): DueEntry[] {
  const out = programs.flatMap((p) => {
    // Which subjects are live is unknown while one of them cannot be read, so nothing of the program starts and its entry names the record.
    const broken = p.subject && standing.unread?.get(p.subject.place);
    if (p.subject && broken !== undefined) {
      const [first] = lanesOf(p, runs, written, new Map()).map((lane) => laneEntry(p, lane, now, active, boxes, blocked, tools, standing.waits));
      return [{ ...first!, status: "blocked" as const, why: `It runs once for each record of ${p.subject.place}, and ${broken}.`, next_due: null, missing: [{ kind: "record" as const, ref: p.subject.place, why: broken, state: "unresolved" as const }] }];
    }
    const lanes = lanesOf(p, runs, written, p.subject?.evenEnded ? standing.all ?? standing.live : standing.live).map((lane) => laneEntry(p, lane, now, active, boxes, blocked, tools, standing.waits));
    if (!p.subject) return lanes;
    // A program whose subject another process makes has no intake, so its first entry only says that nothing is due.
    const [first, ...rest] = lanes, each = rest.filter((e) => e.status === "due" || e.status === "blocked" || e.status === "waiting");
    if (p.activities?.some((a) => a.intake)) return [first!, ...each];
    return each.length ? each : [{ ...first!, status: "not-due" as const, why: `It runs once for each record of ${p.subject.place}, and none is due.`, next_due: null, missing: [] }];
  });
  return [...out.filter((e) => e.status === "due"), ...out.filter((e) => e.status !== "due")];
}

/** The entry of one lane: its most pressing trigger, unless its run waits on a person or its prerequisites are not met. */
function laneEntry(p: DueProgram, lane: Lane, now: string, active: ReadonlySet<string>, boxes: readonly DueBox[], blocked: ReadonlyMap<string, Prerequisites>, tools: ReadonlyMap<string, ToolLock>, waits: readonly WaitingRun[]): DueEntry {
  const key = p.key;
  const cover = openBox(boxes, key, now);
  const boxOf = (b: DueBox | null): CoveringBox | null => b ? { id: b.id, kind: b.kind, loop_mode: b.loop_mode ?? null, set_by: b.set_by?.person ?? null } : null;
  // Each trigger on its own. Due-ness and a record state's window follow a box of the trigger's kind. The entry
  // names the later open box that covers the program, of any kind, and the loop takes that box's mode.
  const each = (p.triggers.length ? p.triggers : [{ kind: "request" } as const]).map((t): DueEntry => {
    const during = t.kind === "request" ? undefined : t.during;
    const duringBox = during ? openBox(boxes, key, now, during) : null;
    const time_box = boxOf(during ? (duringBox ? cover : null) : cover);
    const entry = dueOne(p, t, lane, now, active, duringBox ? duringBox.starts : null);
    if (!during || entry.status === "on-request") return { ...entry, time_box, missing: [] };
    if (!duringBox) return { ...entry, status: "not-due", why: `It runs only while a ${during} that lists it is open, and none is.`, next_due: null, time_box, missing: [] };
    return { ...entry, why: `${entry.why} The ${during} ${duringBox.id} is open until ${duringBox.ends.slice(0, 10)}.`, time_box, missing: [] };
  });
  const first = shortOf(each.reduce((m, e) => (pressing(e, m) ? e : m)), lane, now);
  const best = first.unwritten && first.status === "due" ? { ...first, why: `${first.last_failed ? "" : `${first.why} `}Its steps are not in Naive yet, so there is nothing to start.` } : first;
  const wait = waits.find((w) => w.workflow === key && w.subject === lane.subject && w.since <= now);
  // A run out of tries is due again once somebody wrote by hand what it could not (./program/open-runs.ts, freedBy).
  if (wait?.freed) return { ...best, status: "due", waits_on: wait.wait, why: `Its run ran out of tries, and ${wait.freed} was written since, so it goes on.`, next_due: null };
  // A question is held against the records again once they change, however they were written: it may be settled, or miss what is new.
  if (wait?.moved) return { ...best, status: "due", waits_on: wait.wait, why: `What it may read has changed since it asked a person at ${wait.wait}, so it looks at the records again.`, next_due: null };
  if (wait) return { ...best, status: "waiting", waits_on: wait.wait, why: `Its run has waited on a person since ${wait.since.slice(0, 10)}. naive process shows what it asks.`, next_due: null };
  // Prerequisites (EE-217): a program whose ground is not there is blocked, not due, whatever its triggers say.
  const v = blocked.get(key);
  if (!v || v.met || best.status !== "due") {
    // The tool lock (EE-487) holds workers only, so the program stays due and says what holds a worker.
    const t = tools.get(key);
    if (t?.state === "locked") return { ...best, why: `${best.why} ${workerRefusal(key, t)}.`, tools: t };
    return t?.state === "degraded" ? { ...best, why: `${best.why} Its tools are degraded: ${t.why}.`, tools: t } : best;
  }
  return { ...best, status: "blocked", why: `${best.why} It is blocked: ${v.missing.map((m) => m.why).join("; ")}.`, missing: v.missing };
}

/** How many runs in a row may find their records missing, started by other programs' writes alone, before a person is asked. An unvalidated prior. */
const SHORT_RUNS = DEFAULT_TRIES;

/**
 * The entry of a lane whose last run found its records missing (Programs view, models/missing-records). It is due again
 * once one of them is written after that run began, by anybody but the run itself, and waits until then. A write by hand
 * always starts it; writes by programs start it at most SHORT_RUNS times in a row, and then a person is asked, so
 * two programs that wait on each other never start each other without end. Pure.
 */
function shortOf(best: DueEntry, lane: Lane, now: string): DueEntry {
  const mine = lane.runs.filter((r) => r.at <= now).toSorted((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)), last = mine.at(-1);
  if (last?.outcome !== "incomplete" || !last.waits_for?.length) return best;
  const no = last.noes?.filter((n) => n.holds) ?? [], day = last.asks_on;
  if (day !== undefined && day <= now.slice(0, 10)) return { ...best, status: "due", why: `${no.map((n) => saidNo(n)).join("; ")}, and ${day} is the day to ask again.`, next_due: null };
  const from = last.started ?? last.at, types = last.waits_for, missing = no.length ? `${no.map((n) => saidNo(n)).join("; ")}, and it waits until ${types.join(" or ")} changes` : `its last run, on ${last.at.slice(0, 10)}, found records missing and waits for ${types.join(", ")}`;
  const watched = lane.about.filter((e) => e.at <= now && types.some((t) => ofType(t, e.route)));
  const arrived = watched.filter((e) => e.at > from && (e.run === undefined || e.run !== last.run));
  if (!arrived.length) return best.status === "due" ? best : { ...best, status: "waiting", why: `Nothing failed: ${missing}. It starts again when one of them is written${day === undefined ? "" : `, or on ${day}`}.`, next_due: best.next_due };
  const byHand = watched.filter((e) => e.run === undefined).at(-1)?.at ?? "";
  const inARow = mine.slice(mine.findLastIndex((r) => r.outcome !== "incomplete") + 1).filter((r) => (r.started ?? r.at) >= byHand).length;
  const why = `${arrived.at(-1)!.route} was written since, and ${missing}.`;
  return { ...best, status: "due", why, next_due: null, ...(inARow >= SHORT_RUNS ? { asks: `It found its records missing in ${inARow} runs in a row` } : {}) };
}

/** Whether a program is known by its title alone: none of its activities is written. A program given with no activities at all, as a caller may, says nothing about it. Pure. */
const isUnwritten = (p: DueProgram): boolean => p.activities !== undefined && !p.activities.some((a) => a.written);

/** Whether a run did all that is written of its program: it stopped only because the parts after that are not written. Once one of them is, the same run no longer counts. Pure. */
const didAllThereIs = (p: DueProgram, r: WorkflowRun): boolean => {
  const written = (p.activities ?? []).filter((a) => a.written);
  return written.length > 0 && written.length < p.activities!.length && written.every((a) => r.steps?.includes(a.id));
};

/** One trigger's entry, before time boxes. With `from`, a record state counts only from then. */
function dueOne(p: DueProgram, t: TriggerFact, lane: Lane, now: string, active: ReadonlySet<string>, from: string | null): Omit<DueEntry, "time_box" | "missing" | "tools"> {
  const mine = lane.runs.filter((r) => r.at <= now);
  const last = mine.reduce<string | null>((m, r) => (m === null || r.at > m ? r.at : m), null);
  const settled = mine.filter((r) => r.outcome !== "failed" || didAllThereIs(p, r)).reduce<WorkflowRun | null>((m, r) => (m === null || r.at > m.at ? r : m), null);
  const last_done = settled?.at ?? null;
  const failed = last !== null && last !== last_done;
  const base = { workflow: p.key, subject: lane.subject, waits_on: null, function: p.function, title: p.title, role: `${p.function}-agent`, trigger: t, last_done, last_failed: failed ? last : null, in_phase: active.has(p.key),
    ...(isUnwritten(p) ? { unwritten: true as const } : {}), ...(p.activities && !p.asks_model?.includes(lane.subject === null ? "intake" : "subject") ? { no_model: true as const } : {}) };
  if (t.kind === "request") return { ...base, status: "on-request", why: "It starts when a lead or a person hands it off.", next_due: null };
  if (t.kind === "schedule" && t.every === "once") {
    return last_done
      ? { ...base, status: "not-due", why: `It runs once, and ran on ${last_done.slice(0, 10)}.${settled!.outcome === "failed" ? " Its later parts are not in Naive yet." : ""}`, next_due: null }
      : { ...base, status: "due", why: failed ? "It runs once and has not finished: its last run failed." : "It runs once and has not run.", next_due: null };
  }
  if (t.kind === "schedule") {
    const cadence: Cadence = t.every === "once" ? "weekly" : t.every;
    if (!last_done) return { ...base, status: "due", why: failed ? `It runs ${cadence} and its only runs failed.` : `It runs ${cadence} and has never run.`, next_due: null };
    const next_due = after(last_done, cadence);
    return next_due <= now
      ? { ...base, status: "due", why: `It runs ${cadence}, last finished on ${last_done.slice(0, 10)} and was due on ${next_due.slice(0, 10)}${failed ? "; its last run failed" : ""}.`, next_due }
      : { ...base, status: "not-due", why: `It runs ${cadence}, last finished on ${last_done.slice(0, 10)} and is next due on ${next_due.slice(0, 10)}.`, next_due };
  }
  // What the last run read, it read after it began. Anything later may have been missed, except what the run wrote itself.
  const read = settled?.program && settled.started !== undefined ? settled.started : last_done, own = new Set(mine.flatMap((r) => r.run ?? []));
  const hits = lane.written.filter((e) => e.at <= now && (read === null || e.at > read) && !(e.run !== undefined && own.has(e.run)) && (from === null || Date.parse(e.at) >= Date.parse(from))
    && (lane.handed.has(e) || (ofType(t.type, e.route) && (starts(e, t)))));
  const since = last_done === null ? "the start" : read === last_done ? `it last finished on ${last_done.slice(0, 10)}` : `its last run began on ${read!.slice(0, 10)}`;
  const latest = hits.at(-1);
  if (latest && lane.subject === null && lane.handed.has(latest)) return { ...base, status: "due", why: `${latest.route} ended since ${since}, so what it was for is looked at again.`, next_due: null };
  return hits.length
    ? { ...base, status: "due", why: `${hits.length} ${hits.length === 1 ? "write" : "writes"} to ${t.type} since ${since}, the latest to ${hits[hits.length - 1].route}; it starts when ${listensFor(t)}.`, next_due: null }
    : { ...base, status: "not-due", why: `Nothing was written to ${t.type}${last_done ? ` since ${since}` : ""}; it starts when ${listensFor(t)}.`, next_due: null };
}

type StateTrigger = Extract<TriggerFact, { readonly kind: "record-state" }>;
/** Whether a write is one the trigger listens for. A write whose content was not kept counts, because it cannot be told. Pure. */
const starts = (e: Written, t: StateTrigger): boolean => (t.ids === undefined || t.ids.some((id) => e.route.slice(t.type.length + 1).startsWith(id))) && Object.entries(t.where ?? {}).every(([f, any]) => e.holds === undefined || any.includes(String(e.holds[f]))) && (t.fields === undefined
  ? e.reached === undefined || e.reached.includes(t.state)
  : e.changed === undefined ? e.reached === undefined || !e.reached.includes("created") : t.fields.some((f) => e.changed!.includes(f)));
const listensFor = (t: StateTrigger): string => {
  const which = `a record of it${t.ids ? ` whose id begins with ${t.ids.join(" or ")}` : ""}${Object.entries(t.where ?? {}).map(([f, any]) => `${t.ids ? " and" : ""} whose ${f} is ${any.join(" or ")}`).join("")}`;
  return t.fields === undefined ? `${which} is ${t.state}` : `${t.fields.join(" or ")} of ${which} changes`;
};

/** Whether a written route is a record of a type: the type itself, or one item under it (`support/cases/c-1`). Pure. */
export const ofType = (type: string, route: string): boolean => route === type || routeMatches(`${type}/[id]`, route);

/** The programs of the functions a venture lists, from programs-facts.json, in their order there. */
export const programsOf = Effect.fnUntraced(function* (dir: string, only?: string): Effect.fn.Return<ProgramFact[], NaiveError, "kernel/Files"> {
  const fns = new Set((yield* functionsOfEffect(dir)).filter((x) => only === undefined || x === only));
  return programFacts().programs.filter((p) => fns.has(p.function));
});

/** The program key a key names: an old workflow key as the program it became, any other key as it is. */
export const programKey = (key: string): string => programKeyOf(programFacts(), key);

/**
 * The run log's lines with each old workflow key read under the program it became (programs-facts.json `renamed`).
 * The log is hash chained and never rewritten, so this is how due, skipped and phase proof read it. Pure.
 */
export const underPrograms = (runs: readonly WorkflowRun[], facts: ProgramFacts = programFacts()): WorkflowRun[] =>
  runs.map((r) => { const k = programKeyOf(facts, r.workflow); return k === r.workflow ? r : { ...r, workflow: k }; });

/** The venture's run log, oldest first. A missing log is no runs. */
export const readRuns = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<WorkflowRun[], NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const file = ventureFile(dir, RUNS);
  if (!(yield* fs.exists(file))) return [];
  const text = yield* fs.readText(file);
  return text.split("\n").filter((l) => l.trim()).map((l): WorkflowRun => JSON.parse(l));
});

/**
 * The keys a run, a mode or a prerequisite may name in this venture: its programs' keys, and the old workflow keys
 * that became one of them, which the observed runner still records until the workflow files are deleted (row D2).
 */
export const knownKeys = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<string[], NaiveError, "kernel/Files"> {
  // A business that lists no functions yet, as every new one on the structured layout, may run any of them by hand.
  const keys = ((yield* functionsOfEffect(dir)).length ? yield* programsOf(dir) : programFacts().programs).map((p) => p.key);
  const mine = new Set(keys);
  return [...keys, ...Object.entries(programFacts().renamed).filter(([, to]) => mine.has(to)).map(([from]) => from)];
});

/**
 * Record that a program ran. Refused for a program of a function the venture does not list, when it lists any. The line is chained to
 * the one before it under the one timeline lock, and it takes the next `seq` from the same counter as provenance.
 */
export const recordRun = Effect.fnUntraced(function* (dir: string, run: WorkflowRun): Effect.fn.Return<WorkflowRun, NaiveError, "kernel/Files"> {
  const known = yield* knownKeys(dir);
  if (!known.includes(run.workflow)) return yield* new Refused({ rule: "known-workflow", message: `${run.workflow} is not a program of a function this venture lists`, hint: `one of: ${(yield* programsOf(dir)).map((p) => p.key).join(", ") || "none"}` });
  const body: Record<string, unknown> = { ...run };
  delete body.prev;
  delete body.hash;
  const key = freshKey(JSON.stringify(body));
  const written = yield* appendLine(dir, "runs", body, [], key).pipe(Effect.mapError((e): NaiveError =>
    e._tag === "Refused" || e._tag === "IoError" || e._tag === "ParseError" ? e : new IoError({ path: ventureFile(dir, RUNS), op: "append", cause: e })));
  return written.line as WorkflowRun;
});

/**
 * A reported run's package: the step results from a JSON file (an array of { step, status, why? }), each done step's
 * evidence gathered from the provenance log under its session `run:<run>/<step>`. A run id is required, because the
 * sessions name it; the start time bounds every step's window.
 */
export const reportedPackage = Effect.fnUntraced(function* (dir: string, { file, run, started }: { file: string; run?: string; started?: string }): Effect.fn.Return<Pick<WorkflowRun, "run" | "started" | "results" | "observed"> | null, NaiveError, "kernel/Files"> {
  if (!run || !started || Number.isNaN(Date.parse(started))) return null;
  const raw = (yield* readJson(file)) as unknown;
  if (!Array.isArray(raw)) return yield* new Refused({ rule: "run-results", message: `${file} must hold an array of step results`, hint: '[{ "step": "<id>", "status": "done" }, { "step": "<id>", "status": "skipped", "why": "<why>" }]' });
  const lines = yield* entriesEffect(dir);
  const results = raw.map((r: { step?: unknown; status?: unknown; why?: unknown }): StepResult => {
    const step = String(r.step ?? "");
    const status = (["done", "not-needed", "nothing-to-record", "skipped"].includes(String(r.status)) ? r.status : "skipped") as StepResult["status"];
    const session = `run:${run}/${step}`;
    return { step, status, session, ...(typeof r.why === "string" ? { why: r.why } : {}), ...(status === "done" ? { evidence: lines.filter((l) => l.agent?.session === session && l.hash && ["write", "draft", "accept", "merge", "rollback", "confirm"].includes(l.activity)).map((l) => l.hash as string) } : {}) };
  });
  return { run, started: new Date(started).toISOString(), results, observed: false };
});

/** A record's status, or null when it has none. Pure. */
const statusOf = (value: Readonly<Record<string, unknown>>): string | null => typeof value.status === "string" ? value.status : null;

/** The JSON record a text holds, or undefined when it holds none. Pure. */
const recordIn = (text: string): Readonly<Record<string, unknown>> | undefined => {
  try {
    const v: unknown = JSON.parse(text);
    return typeof v === "object" && v !== null ? v as Record<string, unknown> : undefined;
  } catch { return undefined; }
};

/**
 * Every live write of the log, in order, with the run that made it. For the types a trigger listens for, each says which
 * states it took its record into, the values of the fields a trigger asks about (`told`), and which of the `subjects` (places of the types programs run once for) it names, read
 * from the content the log keeps (../core/blobs.ts). `shared` holds the live subjects of each split program, by place.
 */
export const writtenOf = Effect.fnUntraced(function* (dir: string, listened: ReadonlySet<string>, subjects: ReadonlySet<string>, shared: ReadonlyMap<string, readonly Rec[]> = new Map(), told: ReadonlyMap<string, readonly string[]> = new Map()) {
  const before = new Map<string, Readonly<Record<string, unknown>> | undefined>(), out: Written[] = [];
  for (const e of yield* entriesEffect(dir)) {
    if (!e.route || !e.at || !LIVE.has(e.activity)) continue;
    const { route, at } = e, run = runOfSession(e.agent?.session), line: Written = { route, at, ...(run === null ? {} : { run }) };
    const type = [...listened].find((t) => ofType(t, route));
    if (type === undefined) { out.push(line); continue; }
    const first = !before.has(route), old = before.get(route), was = old === undefined ? undefined : statusOf(old);
    const value = e.sha256 ? yield* readBlobEffect(dir, e.sha256).pipe(Effect.map((b) => recordIn(b.toString("utf8"))), Effect.orElseSucceed(() => undefined)) : undefined;
    before.set(route, value);
    if (value === undefined) { out.push(line); continue; }
    const status = statusOf(value), changed = old && [...new Set([...Object.keys(old), ...Object.keys(value)])].filter((k) => !isDeepStrictEqual(old[k], value[k]));
    const rec = { id: route.slice(type.length + 1), value };
    const byPlace = (places: Iterable<string>, idsAt: (_place: string) => readonly string[]) => Object.fromEntries([...places].flatMap((place) => { const ids = idsAt(place); return ids.length ? [[place, ids]] : []; }));
    const names = byPlace(subjects, (place) => [...ownersOf({ id: typeAt(place) }, typeAt(type), rec)]);
    const near = byPlace(shared.keys(), (place) => shared.get(place)!.filter((s) => sameThing({ id: typeAt(place) }, s, typeAt(type), rec)).map((s) => s.id));
    out.push({ ...line, reached: [...(first ? ["created"] : []), ...(status !== null && status !== was ? [status] : [])], ...(changed ? { changed } : {}), ...(told.has(type) ? { holds: Object.fromEntries(told.get(type)!.map((f) => [f, value[f]])) } : {}), ...(Object.keys(names).length ? { names } : {}), ...(Object.keys(near).length ? { near } : {}) });
  }
  return out;
});

/** What stands beside the logs: the live records of each type the programs run once for, those of a split program in full (`shared`), and the runs that wait on a person. */
const standingOf = Effect.fnUntraced(function* (dir: string, programs: readonly ProgramFact[]) {
  const live = new Map<string, readonly string[]>(), shared = new Map<string, readonly Rec[]>(), unread = new Map<string, string>(), keys = new Map(programs.map((p) => [p.process, p.key]));
  const ended = new Set(programs.flatMap((p) => p.subject?.evenEnded ? [p.subject.place] : [])), all = new Map<string, readonly string[]>();
  for (const place of new Set(programs.flatMap((p) => p.subject?.place ?? []))) {
    const got = yield* readType(dir, place).pipe(Effect.catchTag("SchemaInvalid", (e) => Effect.sync(() => { unread.set(place, e.errors.join("; ")); return []; })));
    const now = got.filter((r) => isLive({ id: typeAt(place) }, r));
    live.set(place, now.map((r) => r.id));
    if (programs.some((p) => p.subject?.place === place && isSplit(p))) shared.set(place, now);
    if (ended.has(place)) all.set(place, got.map((r) => r.id));
  }
  const waits = (yield* openProgramRuns(dir)).flatMap((r): WaitingRun[] => {
    const workflow = keys.get(r.process);
    return r.wait && workflow !== undefined ? [{ workflow, subject: r.subject, ...r.wait }] : [];
  });
  return { live, all, waits, unread, shared };
});

/** The programs the venture's phase lists as active, by key; none before it has a phase. */
const activeIn = Effect.fnUntraced(function* (dir: string) {
  const { phase } = (yield* readJson(ventureFile(dir, "venture.json"))) as { phase?: string };
  return phase ? new Set((yield* loadPhase(phase)).workflows.map(programKey)) : new Set<string>();
});

/**
 * What is due for a venture at `now`, of the functions it lists, or of the one named. A new business lists none yet, so
 * what its phase lists as active, and what it has run before, is read instead: otherwise a founder's first `naive due` would say there is nothing to do.
 */
export const dueFor = Effect.fnUntraced(function* (dir: string, now: string, only?: string): Effect.fn.Return<DueEntry[], NaiveError, "kernel/Files"> {
  const none = only === undefined && !(yield* functionsOfEffect(dir)).length, active = none ? yield* activeIn(dir) : null;
  if (!active) return yield* dueAmong(dir, now, yield* programsOf(dir, only));
  // A process it ran, or has under way, is one it uses, whatever its phase names.
  const ran = new Set(underPrograms(yield* readRuns(dir)).map((r) => r.workflow)), open = new Set((yield* openProgramRuns(dir)).map((r) => r.process));
  return yield* dueAmong(dir, now, programFacts().programs.filter((p) => active.has(p.key) || ran.has(p.key) || open.has(p.process)));
});

/** What of these programs is due at `now`, whether or not the venture lists their function: a person may start any of them. */
export const dueAmong = Effect.fnUntraced(function* (dir: string, now: string, programs: readonly ProgramFact[]): Effect.fn.Return<DueEntry[], NaiveError, "kernel/Files"> {
  const facts = programFacts();
  const active = yield* activeIn(dir);
  // A time box written before the programs names old workflow keys; each is read under its program.
  const boxes = (yield* readTimeBoxes(dir)).map((b) => (b.workflows ? { ...b, workflows: b.workflows.map((w) => programKeyOf(facts, w)) } : b));
  const standing = yield* standingOf(dir, programs);
  const told = new Map<string, readonly string[]>();
  for (const t of programs.flatMap((p) => p.triggers)) if (t.kind === "record-state" && t.where) told.set(t.type, [...(told.get(t.type) ?? []), ...Object.keys(t.where)]);
  const written = yield* writtenOf(dir, new Set(programs.flatMap((p) => p.triggers.flatMap((t) => (t.kind === "record-state" ? [t.type] : [])))), new Set(programs.flatMap((p) => p.subject?.place ?? [])), standing.shared, told);
  return due(programs, underPrograms(yield* readRuns(dir), facts), written, now, active, boxes, yield* blockedForEffect(dir), yield* toolLocksOf(dir, programs.map((p) => p.key)), standing);
});

/** Whether an entry is worth a founder's reading now: work the phase names that can start or is stuck, work a record or a waiting question asks for, and work due again that the business has done before, whatever the phase. Pure. */
export const isNews = (e: Pick<DueEntry, "status" | "in_phase" | "trigger" | "unwritten"> & { readonly last_done?: string | null }): boolean => !e.unwritten && wouldBeNews(e);
/** The same, for a process whose steps may not be written yet, which is named apart because nothing of it can start. Pure. */
const wouldBeNews = (e: Pick<DueEntry, "status" | "in_phase" | "trigger"> & { readonly last_done?: string | null }): boolean =>
  e.status === "waiting" || (e.status === "due" && (e.in_phase || e.trigger.kind === "record-state" || Boolean(e.last_done))) || (e.status === "blocked" && e.in_phase);

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const flag = (name: string): string | undefined => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
  const valued = ["--at", "--function", "--outcome", "--by", "--steps", "--run", "--started", "--results", "--for"];
  const [dir, cmd, target] = args.filter((a, i) => !a.startsWith("--") && !valued.includes(args[i - 1]));
  const at = flag("--at") ?? clockNow().toISOString();
  const usage = "usage: naive due [<function>] [--at <iso>] [--all] [--json]\n       naive due record <function>/<process> [--for <subject id>] [--outcome done|failed|skipped] [--by <who>] [--at <iso>] [--steps a,b] [--run <id> --started <iso> --results <file.json>]";
  const program: Effect.Effect<void, NaiveError, "kernel/Files"> = Effect.gen(function* () {
    if (!dir || Number.isNaN(Date.parse(at)) || (cmd === "record" && !target)) return yield* new CannotRun({ message: usage });
    // A function may be named alone, as `naive due products`, because that is what a founder types.
    const only = flag("--function") ?? (cmd === "record" ? undefined : cmd), known = [...new Set(programFacts().programs.map((p) => p.function))].toSorted();
    if (only !== undefined && !known.includes(only)) return yield* new CannotRun({ message: `there is no function named "${only}". The functions are ${known.join(", ")}` });
    const now = new Date(at).toISOString();
    if (cmd === "record") {
      const outcome = flag("--outcome") ?? "done";
      if (outcome !== "done" && outcome !== "failed" && outcome !== "skipped") return yield* new CannotRun({ message: usage });
      const steps = (flag("--steps") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
      const by = flag("--by") ?? process.env.MENTURA_ACTOR_ID ?? "person";
      // A package (EE-227): the step results come from a file, and each done step's evidence is gathered from the
      // provenance log by its session, so the run never lists evidence by hand.
      const resultsFile = flag("--results");
      const pkg = resultsFile ? yield* reportedPackage(dir, { file: resultsFile, run: flag("--run"), started: flag("--started") }) : null;
      if (resultsFile && !pkg) return yield* new CannotRun({ message: usage });
      const run = yield* recordRun(dir, { workflow: target, ...(flag("--for") === undefined ? {} : { for: flag("--for")! }), at: now, outcome, by, ...(steps.length ? { steps } : {}), ...(pkg ?? {}) });
      console.log(args.includes("--json") ? JSON.stringify(run) : `recorded ${run.workflow}${run.for ? ` for ${run.for}` : ""} ${run.outcome} at ${run.at} by ${run.by}${run.steps ? `, having finished ${run.steps.join(", ")}` : ""}${run.results ? `, with ${run.results.length} step results (run ${run.run}): naive runs verify ${run.run}` : ""}`);
      return;
    }
    const found = yield* dueFor(dir, now, only);
    if (args.includes("--json")) { console.log(JSON.stringify({ at: now, due: found }, null, 2)); return; }
    if (!found.length) console.log("Nothing is due: this business lists no function, and its phase names no process as active.");
    const shown = args.includes("--all") ? found : found.filter(isNews);
    for (const e of shown) console.log(`${e.status.padEnd(10)} ${(e.subject === null ? e.workflow : `${e.workflow} ${e.subject}`).padEnd(28)} ${e.title.slice(0, 48).padEnd(48)} ${e.why}${e.in_phase ? "" : "  (not listed as active in this phase)"}`);
    const later = args.includes("--all") ? [] : found.filter((e) => e.unwritten && wouldBeNews(e)), hidden = found.length - shown.length - later.length;
    if (later.length) console.log(`${shown.length ? "" : "Nothing needs you now. "}${later.length} more ${later.length === 1 ? "belongs" : "belong"} to this phase and ${later.length === 1 ? "is" : "are"} not in Naive yet, so there is nothing to start: ${later.map((e) => `${e.workflow} ${e.title}`).join("; ")}.`);
    if (hidden) console.log(`${shown.length + later.length ? "" : "Nothing needs you now. "}${hidden} more ${hidden === 1 ? "process waits" : "processes wait"} for a later phase, a later date or somebody to ask. naive due --all lists them.`);
    const waiting = yield* waitingLine(dir);
    if (waiting) console.log(waiting);
  });
  await runMain(program);
}
