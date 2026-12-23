#!/usr/bin/env node
// What is due (EE-182). Every program, one per level 3 process, says what starts it (`triggers`, B15 section 8.3):
// a request, a schedule or a record reaching a state. This reads those triggers for the functions a venture lists in
// venture.json departments from packages/naive/src/functions/programs-facts.json (B15 section 9), with the venture's
// run log and its provenance log, and says which programs are due now and why. It starts nothing: a person or the
// loop (`naive loop`, EE-183) starts a due program as its function agent, and the run records itself.
//
//   schedule once   due until it has run once (what the old intake workflows were).
//   schedule        due when it has never run, or when the cadence has passed since its last finished run.
//   record state    due when a record of its type went live after its last finished run. A draft held for a person
//                   does not count until the person accepts it. The provenance line does not carry the record's
//                   state, so any live write of the type counts (matching the named state is not built).
//   request         never due on its own: a lead or a person hands it off.
//
// A program may have several triggers. Each is worked out on its own, and the entry reports the most pressing: due,
// then not due, then on request; on the same status the one next due sooner, then the first in the program's order.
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
//   node packages/naive/src/engine/due.ts <venture dir> record <function>/<process> [--outcome done|failed|skipped] [--by <who>] [--at <iso>] [--steps a,b]
//   naive due [record ...]
//
// due() is pure. Reading and writing files is an Effect through VentureFs (EE-125).

import { Effect } from "effect";
import { VentureFs, readJson } from "../core/effect/fs.ts";
import { CannotRun, IoError, Refused } from "../core/effect/errors.ts";
import type { NaiveError } from "../core/effect/errors.ts";
import { runMain } from "../core/effect/run.ts";
import { entriesEffect } from "../core/provenance.ts";
import { freshKey } from "../core/timeline-port.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { loadPhase } from "../phases/phases.ts";
import { programFacts } from "./agents/function-spec.ts";
import { programKeyOf, type ProgramFact, type ProgramFacts, type TriggerFact } from "./program/facts.ts";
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
export type DueProgram = Pick<ProgramFact, "key" | "function" | "title" | "triggers">;
/**
 * One line of the run log. `steps` is the step ids the run finished, when it reported them (the older form, which
 * proves nothing). `run`, `started`, `results` and `observed` are the run's package (EE-227,
 * packages/naive/src/engine/run-proof.ts): one result per step with the provenance lines it wrote, checked against the
 * log, and whether the runner observed each step's window itself.
 */
export type WorkflowRun = {
  workflow: string; at: string; outcome: "done" | "failed" | "skipped"; by: string; steps?: readonly string[];
  run?: string; started?: string; results?: readonly StepResult[]; observed?: boolean;
  /** What this run was about, for a workflow that runs once per thing (`subject`): the subject's id, as --for named it. */
  for?: string;
  /** For a child run (a step that `calls` another workflow): the parent run and the step its own id is derived from. */
  parent?: { run: string; step: string };
  /** For a run a person reran from a step (`naive workflow rerun`): the run it reran and the step it ran from. */
  rerun?: { from: string; step: string };
  /**
   * Set on a run packages/naive/importers/run-program.ts recorded: the program version it ran (B15 section 8.1). Its outcome is the
   * durable engine's, so a done line means every activity's exit check passed.
   */
  program?: { version: string };
  /** Its place in the run log's hash chain (packages/naive/src/platform/run-chain.ts), set by recordRun. */
  prev?: string; hash?: string;
  /** Set on a run another working copy of this business finished and a sync pull brought down (core/log-sync.ts). */
  rechained_from?: { hash: string; prev: string; working_copy: string; seq?: number; timeline_key?: string };
};
/** A write the provenance log holds: the route written and when. */
export type Written = { route: string; at: string };
export type DueStatus = "due" | "not-due" | "on-request" | "blocked";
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
  readonly function: string,
  readonly title: string,
  /** The role that runs it. */
  readonly role: string,
  /** The trigger its status comes from: the most pressing of the program's. */
  readonly trigger: TriggerFact,
  readonly status: DueStatus,
  /** One sentence a person can read. */
  readonly why: string,
  /** When it last finished or a person skipped it, or null. */
  readonly last_done: string | null,
  /** When its last run failed, if nothing has settled it since, or null. */
  readonly last_failed: string | null,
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
const RANK: Readonly<Record<DueStatus, number>> = { "due": 0, "blocked": 0, "not-due": 1, "on-request": 2 };

/**
 * Whether one trigger's entry is more pressing than another's: a better status, or on the same status the one next
 * due sooner (a once trigger that has run is never due again, so a cadence beside it says when the program next is).
 * On a full tie the earlier trigger stays. Pure.
 */
const pressing = (e: Pick<DueEntry, "status" | "next_due">, m: Pick<DueEntry, "status" | "next_due">): boolean =>
  RANK[e.status] !== RANK[m.status] ? RANK[e.status] < RANK[m.status] : e.next_due !== null && (m.next_due === null || e.next_due < m.next_due);

/** What is due at `now`, one entry per program, due ones first and then in the order given. */
export function due(programs: readonly DueProgram[], runs: readonly WorkflowRun[], written: readonly Written[], now: string, active: ReadonlySet<string> = new Set(), boxes: readonly DueBox[] = [], blocked: ReadonlyMap<string, Prerequisites> = new Map(), tools: ReadonlyMap<string, ToolLock> = new Map()): DueEntry[] {
  const out = programs.map((p): DueEntry => {
    const key = p.key;
    const cover = openBox(boxes, key, now);
    const boxOf = (b: DueBox | null): CoveringBox | null => b ? { id: b.id, kind: b.kind, loop_mode: b.loop_mode ?? null, set_by: b.set_by?.person ?? null } : null;
    // Each trigger on its own. Due-ness and a record state's window follow a box of the trigger's kind. The entry
    // names the later open box that covers the program, of any kind, and the loop takes that box's mode.
    const each = (p.triggers.length ? p.triggers : [{ kind: "request" } as const]).map((t): DueEntry => {
      const during = t.kind === "request" ? undefined : t.during;
      const duringBox = during ? openBox(boxes, key, now, during) : null;
      const time_box = boxOf(during ? (duringBox ? cover : null) : cover);
      const entry = dueOne(p, t, runs, written, now, active, duringBox ? duringBox.starts : null);
      if (!during || entry.status === "on-request") return { ...entry, time_box, missing: [] };
      if (!duringBox) return { ...entry, status: "not-due", why: `It runs only while a ${during} that lists it is open, and none is.`, next_due: null, time_box, missing: [] };
      return { ...entry, why: `${entry.why} The ${during} ${duringBox.id} is open until ${duringBox.ends.slice(0, 10)}.`, time_box, missing: [] };
    });
    const best = each.reduce((m, e) => (pressing(e, m) ? e : m));
    // Prerequisites (EE-217): a program whose ground is not there is blocked, not due, whatever its triggers say.
    const v = blocked.get(key);
    if (!v || v.met || best.status !== "due") {
      // The tool lock (EE-487) holds workers only, so the program stays due and says what holds a worker.
      const t = tools.get(key);
      if (t?.state === "locked") return { ...best, why: `${best.why} ${workerRefusal(key, t)}.`, tools: t };
      return t?.state === "degraded" ? { ...best, why: `${best.why} Its tools are degraded: ${t.why}.`, tools: t } : best;
    }
    return { ...best, status: "blocked", why: `${best.why} It is blocked: ${v.missing.map((m) => m.why).join("; ")}.`, missing: v.missing };
  });
  return [...out.filter((e) => e.status === "due"), ...out.filter((e) => e.status !== "due")];
}

/** One trigger's entry, before time boxes. With `from`, a record state counts only from then. */
function dueOne(p: DueProgram, t: TriggerFact, runs: readonly WorkflowRun[], written: readonly Written[], now: string, active: ReadonlySet<string>, from: string | null): Omit<DueEntry, "time_box" | "missing" | "tools"> {
  const key = p.key;
  const mine = runs.filter((r) => r.workflow === key && r.at <= now);
  const last = mine.reduce<string | null>((m, r) => (m === null || r.at > m ? r.at : m), null);
  const last_done = mine.filter((r) => r.outcome !== "failed").reduce<string | null>((m, r) => (m === null || r.at > m ? r.at : m), null);
  const failed = last !== null && last !== last_done;
  const base = { workflow: key, function: p.function, title: p.title, role: `${p.function}-agent`, trigger: t, last_done, last_failed: failed ? last : null, in_phase: active.has(key) };
  if (t.kind === "request") return { ...base, status: "on-request", why: "It starts when a lead or a person hands it off.", next_due: null };
  if (t.kind === "schedule" && t.every === "once") {
    return last_done
      ? { ...base, status: "not-due", why: `It runs once, and ran on ${last_done.slice(0, 10)}.`, next_due: null }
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
  const hits = written.filter((e) => e.at <= now && (last_done === null || e.at > last_done) && (from === null || Date.parse(e.at) >= Date.parse(from)) && ofType(t.type, e.route));
  return hits.length
    ? { ...base, status: "due", why: `${hits.length} ${hits.length === 1 ? "write" : "writes"} to ${t.type} since ${last_done ? `it last finished on ${last_done.slice(0, 10)}` : "the start"}, the latest to ${hits[hits.length - 1].route}; it starts when a record of it is ${t.state}.`, next_due: null }
    : { ...base, status: "not-due", why: `Nothing was written to ${t.type}${last_done ? ` since it last finished on ${last_done.slice(0, 10)}` : ""}; it starts when a record of it is ${t.state}.`, next_due: null };
}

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
  // A business that lists no functions yet, as every new one does, may run any of them by hand.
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

/** The programs the venture's phase lists as active, by key; none before it has a phase. */
const activeIn = Effect.fnUntraced(function* (dir: string, facts: ProgramFacts) {
  const { phase } = (yield* readJson(ventureFile(dir, "venture.json"))) as { phase?: string };
  return phase ? new Set((yield* loadPhase(phase)).workflows.map((w) => programKeyOf(facts, w))) : new Set<string>();
});

/**
 * What is due for a venture at `now`, of the functions it lists, or of the one named. A new business lists none yet, so
 * what its phase lists as active is read instead: otherwise a founder's first `naive due` would say there is nothing to do.
 */
export const dueFor = Effect.fnUntraced(function* (dir: string, now: string, only?: string): Effect.fn.Return<DueEntry[], NaiveError, "kernel/Files"> {
  const facts = programFacts(), active = yield* activeIn(dir, facts);
  const written = (yield* entriesEffect(dir)).flatMap((e) => (e.route && e.at && LIVE.has(e.activity) ? [{ route: e.route, at: e.at }] : []));
  // A time box written before the programs names old workflow keys; each is read under its program.
  const boxes = (yield* readTimeBoxes(dir)).map((b) => (b.workflows ? { ...b, workflows: b.workflows.map((w) => programKeyOf(facts, w)) } : b));
  const none = only === undefined && !(yield* functionsOfEffect(dir)).length;
  const programs = none ? facts.programs.filter((p) => active.has(p.key)) : yield* programsOf(dir, only);
  return due(programs, underPrograms(yield* readRuns(dir), facts), written, now, active, boxes, yield* blockedForEffect(dir), yield* toolLocksOf(dir, programs.map((p) => p.key)));
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const flag = (name: string): string | undefined => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
  const valued = ["--at", "--function", "--outcome", "--by", "--steps", "--run", "--started", "--results"];
  const [dir, cmd, target] = args.filter((a, i) => !a.startsWith("--") && !valued.includes(args[i - 1]));
  const at = flag("--at") ?? clockNow().toISOString();
  const usage = "usage: node packages/naive/src/engine/due.ts <venture dir> [--at <iso>] [--function <id>] [--json]\n       node packages/naive/src/engine/due.ts <venture dir> record <function>/<process> [--outcome done|failed|skipped] [--by <who>] [--at <iso>] [--steps a,b] [--run <id> --started <iso> --results <file.json>]";
  const program: Effect.Effect<void, NaiveError, "kernel/Files"> = Effect.gen(function* () {
    if (!dir || Number.isNaN(Date.parse(at)) || (cmd !== undefined && cmd !== "record") || (cmd === "record" && !target)) return yield* new CannotRun({ message: usage });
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
      const run = yield* recordRun(dir, { workflow: target, at: now, outcome, by, ...(steps.length ? { steps } : {}), ...(pkg ?? {}) });
      console.log(args.includes("--json") ? JSON.stringify(run) : `recorded ${run.workflow} ${run.outcome} at ${run.at} by ${run.by}${run.steps ? `, having finished ${run.steps.join(", ")}` : ""}${run.results ? `, with ${run.results.length} step results (run ${run.run}): naive runs verify ${run.run}` : ""}`);
      return;
    }
    const found = yield* dueFor(dir, now, flag("--function"));
    if (args.includes("--json")) { console.log(JSON.stringify({ at: now, due: found }, null, 2)); return; }
    if (!found.length) console.log("Nothing is due: this business lists no function, and its phase names no process as active.");
    for (const e of found) console.log(`${e.status.padEnd(10)} ${e.workflow.padEnd(28)} ${e.title.slice(0, 48).padEnd(48)} ${e.why}${e.in_phase ? "" : "  (not listed as active in this phase)"}`);
  });
  await runMain(program);
}
