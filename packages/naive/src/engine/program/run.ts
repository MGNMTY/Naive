// Running a level 3 process's program (B15, EE-340). Each program is its own effect/workflow Workflow.make, named
// `naive/program/<process>`, and its body is the same loop for every program: read the facts, work out each
// activity's state (./program.ts, `activityState`), run the open activities' tasks step by step, check each activity's
// exit, send an unmet activity back to its tasks with the reason while tries are left, and once they are used up ask a
// person whether to try again or end the run (a DurableDeferred, so the run suspends until a person answers). The run
// ends when every activity is met, when a person ends it, or when no activity can open, which names what is missing.
//
//   const layer = programLayer(program, dir, { model: ModelFake(...) })
//   const trace = await runProgram(program, dir, { subject: "acme", layer })
//
// Every read of the record store, every model call and every write is one workflow activity (effect/workflow
// Activity), so a run picked up again answers finished steps from its journal and asks no model twice. The journal is
// durable (D4): runs live on the cluster workflow engine over <business>/.naive/durable-programs.sqlite, or over the
// host's Postgres when naive.config.json says `durable.engine: postgres`, so a run that waits on a person survives the
// process and is picked up by the next one. Each wait on a person has its own name, `end-or-retry/<activity>/<n>` for
// the activity's n-th wait in the run, because a DurableDeferred answers once and keeps its answer: one name per
// activity would read an earlier "retry" as the answer to every later wait and call the model without end
// (docs/master/D4-durability-cluster-and-workers/models/durable-run/DurableRun.tla, onewait.cfg). An input in draft reads
// as missing and the reason names it (EE-496; ./program.ts, `seenBy`), for a code step that opens the files itself too
// (./live-files.ts). An activity that was met reopens on the first
// read that shows a record it was met by back in draft (`backInDraft`): that read is in the journal, so a replay reopens
// it at the same place and nothing already journaled is rewritten. When the record is back as it was read and the exit
// check still passes, the activity is met again and its tasks do not run; else they run again. While nothing else can
// open, the run waits on a person and stays open, so its other activities keep their work. Every write goes
// through the door (the router port, ../../core/effect/router-port.ts) under the session `run:<run>/<task>`, so the
// gate and provenance see it, and carries the versions of the inputs it was worked out from (`derived_from`,
// the run lifecycle's basedOn seam). A model never calls a connector and never writes: a worker step's answer is
// validated by code and written by code.
//
// A person task waits the same way, on `confirm/<task>/<n>`: the person confirms or rejects the drafts it asks about,
// and a confirm is written through the door as that person.
//
// Not built: the fetch and send steps (the connection port, B15 section 7), the deadline on a person's step and the
// run budget. A person's answer completes the wait directly; it does not enter as a signed act through the Business
// entity first (D4).

import { createHash } from "node:crypto";
import { basename, dirname } from "node:path";
import { Data, Effect, Layer, Option, Schema } from "effect";
import { Activity, DurableDeferred, Workflow } from "effect/workflow";
import type { WorkflowEngine } from "effect/workflow/WorkflowEngine";
import { claimRun, closeRunEffect, durableEngine, engineLayer, openRunEffect, openRunVersion } from "../../core/effect/durable.ts";
import { pinRunSchemaVersion, unpinRunSchemaVersion } from "./door-migration.ts";
import { CannotRun, type NaiveError } from "../../core/effect/errors.ts";
import { VentureFs, readJson } from "../../core/effect/fs.ts";
import { Model } from "../../core/effect/model.ts";
import { NO_ROUTER, theRouter } from "../../core/effect/router-port.ts";
import { VentureLayer, type VentureOverrides, type VentureServices } from "../../core/effect/runtime.ts";
import { now } from "../../platform/clock.ts";
import { resolve as resolveRoute } from "../../records/routes/routes.ts";
import { validateValue } from "../../records/validate.ts";
import { recordTypeOfPattern } from "../folder-files.ts";
import type { StepContext } from "../workflow-module.ts";
import { draftsLine, readsAsMissing } from "../record-draft.ts";
import {
  DEFAULT_TRIES, activityState, backInDraft, endOf, inputsRead, leftOut, mergeOwned, seenBy, stepsOf, typesOf,
  type Activity as ProgramActivity, type Facts, type GenerateTask, type JudgeTask, type PersonTask, type Program, type ReadRec, type Rec, type Seen, type SourcesTask, type Step, type Task,
} from "./program.ts";
import { withoutDrafts } from "./live-files.ts";
import { SourceReader, SourceReaderLive, citedUrls, rehash, type PageRead } from "./sources.ts";

/** The 13 functions by their APQC category number, so a program knows whose worker it runs as. */
const FUNCTIONS = ["strategy", "products", "marketing-and-sales", "supply-chain", "service-delivery", "customer-service", "human-capital", "it", "finance", "assets", "risk-and-compliance", "external-relationships", "capabilities"] as const;

/** The function a process belongs to, from its id. Pure. */
export const functionOf = (p: Program): string => FUNCTIONS[Number(p.id.split(".")[0]) - 1] ?? "strategy";

/** One line of a run's trace: an activity's state, or one step of one task, with the node it touched. */
export type TraceLine = {
  readonly activity: string;
  readonly state?: string;
  readonly task?: string;
  readonly step?: string;
  readonly op?: string;
  readonly by?: string;
  readonly node?: string | null;
  readonly before?: string | null;
  readonly after?: string | null;
  /** The wait a person answers, on the line where the run starts waiting: `end-or-retry/<activity>/<n>`. */
  readonly wait?: string;
  readonly note: string;
};

/**
 * What a run ends with: how it ended, the program version it ran, its grade and every line of its trace. The grade is
 * lower when an activity was met on a weaker footing, such as none found (B16 section 5), and `lowered` says why.
 */
export type RunTrace = {
  readonly process: string; readonly version: string; readonly outcome: "done" | "ended" | "waiting"; readonly why: string;
  readonly grade?: "full" | "lower";
  readonly lowered?: readonly string[];
  /** The wait a person answers to carry the run on, while it waits on one. */
  readonly waitsOn?: string;
  readonly lines: readonly TraceLine[];
};

/**
 * The program's version: a hash of its element and of every prompt, question and title it holds (run lifecycle,
 * seam 1). A run records the version it started on. Pure.
 */
export const versionOf = (p: Program): string => {
  const words = Object.entries(p.activities).map(([id, a]) => [id, a.title, a.entry.says, a.exit.says, Object.entries(a.tasks).map(([t, x]) => [t, x.title, x.kind === "generate" ? x.prompt.text : x.kind === "judge" ? x.question.text : x.kind === "person" ? x.asks.text : ""])]);
  return createHash("sha256").update(JSON.stringify([p.element, words])).digest("hex").slice(0, 16);
};

/** A record value's version, the hash of its JSON: what a write's derived_from names. Pure. */
const versionOfValue = (v: unknown): string => createHash("sha256").update(JSON.stringify(v)).digest("hex").slice(0, 12);

/** What a person answers when an activity used up its tries. */
const Answer = Schema.Literals(["retry", "end"]);
/** A wait point, by its name: the run suspends there until a person answers retry or end. */
export const waitPoint = (name: string) => DurableDeferred.make(name, { success: Answer });
/** The name of an activity's n-th wait on a person in a run. Each wait is its own, so each answer is read once. Pure. */
export const waitName = (activity: string, n: number): string => `end-or-retry/${activity}/${n}`;

/** What a person answers at a person task: confirm or reject the drafts, and who they are. */
const Confirmation = Schema.Struct({ answer: Schema.Literals(["confirm", "reject"]), by: Schema.String });
/** A person task's wait point, by its name: the run suspends there until a person confirms or rejects. */
export const confirmPoint = (name: string) => DurableDeferred.make(name, { success: Confirmation });
/** The name of a person task's n-th wait in a run. Pure. */
export const confirmName = (task: string, n: number): string => `confirm/${task}/${n}`;

/** A person's answer to a wait: retry or end at an end-or-retry wait, confirm or reject (and who) at a person task. */
export type WaitAnswer =
  | { readonly wait: string; readonly answer: "retry" | "end" }
  | { readonly wait: string; readonly answer: "confirm" | "reject"; readonly by: string };

const Facts$ = Schema.Unknown;

/** A record's id, as its file is named. */
const idOfFile = (path: string): string => path.replace(/^.*\//, "").replace(/\.json$/, "");

/** The records of one type, read from the files its route names, each in draft marked with why it reads as missing (EE-496). */
const readType = Effect.fnUntraced(function* (dir: string, type: string) {
  const fs = yield* VentureFs;
  const files = (() => { try { return resolveRoute(type).r?.files ?? []; } catch { return []; } })();
  const out: ReadRec[] = [];
  for (const pattern of files) {
    const star = pattern.lastIndexOf("/*"), claimed = recordTypeOfPattern(pattern);
    const take = (file: string, v: unknown) => {
      if (v === null || typeof v !== "object") return;
      const draft = readsAsMissing(claimed, file, v);
      out.push({ id: idOfFile(file), value: v as Record<string, unknown>, ...(draft === null ? {} : { draft }) });
    };
    if (star < 0) {
      const at = `${dir}/${pattern}`;
      if (!(yield* fs.exists(at))) continue;
      take(pattern, yield* readJson(at).pipe(Effect.orElseSucceed((): unknown => null)));
      break;
    }
    const folder = `${dir}/${pattern.slice(0, star)}`;
    if (!(yield* fs.exists(folder))) continue;
    for (const name of (yield* fs.list(folder)).toSorted()) {
      if (!name.endsWith(".json")) continue;
      take(`${pattern.slice(0, star)}/${name}`, yield* readJson(`${folder}/${name}`).pipe(Effect.orElseSucceed((): unknown => null)));
    }
  }
  return out;
});

/** The records of every type named, read now. */
const readTypes = (dir: string, types: readonly string[]) => Effect.forEach(types, (t) => Effect.map(readType(dir, t), (rs) => [t, rs] as const));

/**
 * The id of the one record a type keeps in a single file (strategy/swot, its file's name), or null for a type kept one
 * file per record. The door writes the first at the place itself and the second at the place and the id (`patternOf`).
 */
const onlyIdOf = (type: string): string | null => {
  const files = (() => { try { return resolveRoute(type).r?.files ?? []; } catch { return []; } })();
  return files.length > 0 && files.every((f) => !f.includes("/*")) ? idOfFile(files[0]!) : null;
};

/** The run's state the loop carries: activities met, tries, the last failure, judge verdicts and the trace. */
type Carried = {
  today: string;
  met: Set<string>;
  tries: Map<string, number>;
  failed: Map<string, string>;
  ended: Set<string>;
  /** How many times each activity, or each person task, has waited on a person in this run, which names its next wait. */
  waits: Map<string, number>;
  /** Why the run is graded lower: each activity met on a weaker footing. */
  lowered: string[];
  verdicts: Map<string, Map<string, string>>;
  /** The inputs each activity read since it last opened, by `type/id`, with the version read: what it is met by. */
  metBy: Map<string, Map<string, string>>;
  /** The activities that were met, went back because a record they were met by is in draft, and are not open again. */
  back: Set<string>;
  /** How many times each activity opened, which names what its second opening asks again. */
  opened: Map<string, number>;
  lines: TraceLine[];
};

/** The run's grade from what it carries: lower when any activity was met on a weaker footing. Pure. */
const gradeOf = (c: Carried): Pick<RunTrace, "grade" | "lowered"> =>
  c.lowered.length ? { grade: "lower", lowered: [...c.lowered] } : { grade: "full" };

/** The facts as guards and checks read them, from records just read and what the run carries. Pure. */
const factsOf = (records: ReadonlyMap<string, readonly Rec[]>, c: Carried): Facts => ({ today: c.today, records, met: c.met, verdicts: c.verdicts });

/** The step of a task that performs the given operation. */
const stepAt = (t: Task, op: Step["op"]): Step | undefined => stepsOf(t).find((s) => s.op === op);

const lineOf = (activity: string, task: string, s: Step | undefined, note: string): TraceLine =>
  ({ activity, task, ...(s ? { step: s.id, op: s.op, by: s.by, node: s.node, before: s.before, after: s.after } : {}), note });

/** The line of one write: the node, its state before (absent, or as it stood) and after, and what the door answered. */
const writeLine = (activity: string, task: string, t: Task, before: readonly Rec[], id: string, w: { readonly ok: boolean; readonly error?: string | undefined }): TraceLine => {
  const s = stepAt(t, "write");
  const node = `${s?.node ?? "?"}/${id}`;
  const was = before.some((r) => r.id === id) ? "written" : "absent";
  return { activity, task, ...(s ? { step: s.id, op: s.op, by: s.by } : {}), node, before: was, after: w.ok ? s?.after ?? null : was, note: w.ok ? "through the door" : `refused by the door: ${w.error}` };
};

/** The text of a model's reply as JSON, or the reason it is not. Pure. */
const parseReply = (text: string | null): { ok: true; value: unknown } | { ok: false; why: string } => {
  if (!text) return { ok: false, why: "the model answered no text" };
  const body = text.trim().replace(/^```(?:json)?\s*/, "").replace(/```\s*$/, "");
  try { return { ok: true, value: JSON.parse(body) }; } catch (e) { return { ok: false, why: `the answer is not JSON: ${e instanceof Error ? e.message : String(e)}` }; }
};

/** How many times a worker's draft may fail validation before the task fails. An unvalidated prior. */
const DRAFT_TRIES = 3;

/**
 * The workflow of one program. Its execution is keyed by the run, and a run is open for one business, process and
 * subject until it is done or ended (run lifecycle, seam 8), so the same subject asked again while its run is open
 * joins that run, and asked again after it closed starts a new one.
 */
export const workflowOf = (p: Program) => Workflow.make(`naive/program/${p.id}`, {
  payload: { dir: Schema.String, run: Schema.String, subject: Schema.String, version: Schema.optional(Schema.String) },
  success: Schema.String,
  idempotencyKey: (x) => x.run,
});

/**
 * A replay refused because the run is pinned to another program version (B1 R5, B15 8.1): the run stays waiting, and
 * a person ends it and starts a new one. Never replayed under the new version.
 */
export class VersionMismatch extends Data.TaggedError("VersionMismatch")<{ run: string; pinned: string; current: string; message: string }> {}

/**
 * Checks a run's pin before anything replays: fails with VersionMismatch when the payload's version is not the
 * program's version now. A payload with no version (a run opened before pinning) passes. The open run's record
 * holds the pinned version, so a resume builds its payload, and so its wait tokens, from the version it started on.
 */
export const pinCheck = Effect.fn("program.pinCheck")(function* (p: Program, payload: { readonly run: string; readonly version?: string }): Effect.fn.Return<void, VersionMismatch> {
  const current = versionOf(p);
  const pinned = payload.version;
  if (pinned === undefined || pinned === current) return;
  return yield* new VersionMismatch({
    run: payload.run, pinned, current,
    message: `run ${payload.run} is pinned to ${pinned}, and this program is ${current}; a person ends the run and starts a new one`,
  });
});

/** The name a business's open run of one process and subject is held by. Pure. */
export const runName = (p: Program, subject: string): string => `${p.id}#${subject}`;

/**
 * What each run this process is driving carries, by run, so a run that suspends on a person still shows what it did.
 * Process state only, rebuilt by the replay: the journal is what a run resumes from.
 */
const live = new Map<string, Carried>();

/** The line of an activity whose record is back in draft, so it reads as not met, and why. Pure. */
const backLine = (activity: string, why: readonly string[]): TraceLine => ({ activity, state: "waiting", note: `not met: ${draftsLine(why)}` });

/** The body of one program's workflow: the loop at the top of this file. Its result is the run's trace, as JSON. */
const bodyOf = (p: Program) => Effect.fn(`program ${p.id}`)(function* (payload: { readonly dir: string; readonly run: string; readonly subject: string }) {
  const { dir, run } = payload;
  const version = versionOf(p);
  const actor = `${functionOf(p)}-agent`;
  const types = typesOf(p);
  const max = p.maxTries ?? DEFAULT_TRIES;
  const today = yield* Activity.make({ name: "today", success: Schema.String, execute: Effect.sync(() => now().toISOString().slice(0, 10)) });
  const c: Carried = { today, met: new Set(), tries: new Map(), failed: new Map(), ended: new Set(), waits: new Map(), lowered: [], verdicts: new Map(), metBy: new Map(), back: new Set(), opened: new Map(), lines: [] };
  live.set(run, c);
  let reads = 0, asks = 0, writes = 0, fetches = 0;

  const readAll = Effect.fnUntraced(function* () {
    const got = yield* Activity.make({
      name: `read/${reads++}`, success: Facts$, error: Schema.String,
      execute: readTypes(dir, types).pipe(Effect.mapError((e) => e.message)),
    });
    // The journal keeps each record with its draft mark, so a run picked up again sees what it saw, and reopens an
    // activity at the read that reopened it.
    const seen = seenBy(p, new Map(got as readonly (readonly [string, readonly ReadRec[]])[]));
    for (const id of [...c.met]) goBack(id, seen);
    return seen;
  });

  /** Takes an activity back to waiting when a record it is met by is in draft on this read, and answers whether it did. */
  const goBack = (id: string, seen: Seen): boolean => {
    const why = backInDraft(seen, c.metBy.get(id) ?? new Map());
    if (!why.length) return false;
    c.met.delete(id); c.back.add(id); c.tries.delete(id);
    c.lowered = c.lowered.filter((l) => !l.startsWith(`${id}: `));
    c.lines.push(backLine(id, why));
    return true;
  };

  /** Adds what an activity reads on this read to what this try read. The first version read stays, because the tasks worked from it. */
  const keep = (aid: string, a: ProgramActivity, seen: Seen) => {
    const by = c.metBy.get(aid);
    for (const [at, r] of inputsRead(p, a, seen)) if (by?.has(at) === false) by.set(at, versionOfValue(r.value));
  };
  /** The end of a journal name for what an activity asks again after it reopened: empty the first time it opened. */
  const nth = (aid: string): string => { const n = c.opened.get(aid) ?? 1; return n > 1 ? `/opening/${n}` : ""; };

  /** One code step over the business's files, on which an input in draft is not there. Its answer names each draft left out. */
  const codeStep = Effect.fnUntraced(function* <A extends { readonly why: string }>(step: (_ctx: StepContext) => Effect.Effect<A, NaiveError, "naive/VentureFs">, at: string) {
    const live = withoutDrafts(p, dir, yield* VentureFs);
    const r = yield* step({ dir, workflow: `program/${p.id}`, run, step: at }).pipe(Effect.provideService(VentureFs, live.fs));
    return { ...r, why: r.why + endOf(live.left()) };
  });

  /** Waits on a person to try an activity again or end the run, and answers which. */
  const retryOrEnd = Effect.fnUntraced(function* (activity: string, state: string, note: string) {
    const n = (c.waits.get(activity) ?? 0) + 1;
    c.waits.set(activity, n);
    const wait = waitName(activity, n);
    c.lines.push({ activity, state, wait, note });
    const answer = yield* DurableDeferred.await(waitPoint(wait));
    if (answer === "end") { c.ended.add(activity); c.lines.push({ activity, state: "ended", note: "a person ended the run" }); }
    return answer;
  });

  const ask = Effect.fnUntraced(function* (prompt: string) {
    const said = yield* Activity.make({
      name: `model/${asks++}`, success: Schema.NullOr(Schema.String), error: Schema.String,
      execute: Effect.gen(function* () { return (yield* (yield* Model).ask({ dir, messages: [{ role: "user", content: prompt }] })).text; }).pipe(
        Effect.mapError((e) => e.message)),
    });
    return said;
  });

  const write = Effect.fnUntraced(function* (task: string, type: string, rec: Rec, basedOn: readonly string[], person?: string) {
    return yield* Activity.make({
      name: `write/${writes++}`, success: Schema.Struct({ ok: Schema.Boolean, error: Schema.optional(Schema.String) }),
      execute: Effect.gen(function* () {
        const call = theRouter();
        if (!call) return { ok: false, error: NO_ROUTER };
        const a = yield* call({
          venture: `./${basename(dir)}`, workspace: dirname(dir), route: onlyIdOf(type) === null ? `${type}/${rec.id}` : type, action: "write", input: rec.value, actor: person ? "person" : "agent", actor_id: person ?? actor, via: "program",
          provenance: { agent: { id: person ?? actor, session: `run:${run}/${task}` }, derived_from: [...basedOn] },
        }).pipe(Effect.catch((e: NaiveError) => Effect.succeed({ ok: false, error: e.message })));
        return a.ok ? { ok: true } : { ok: false, error: a.error ?? "the door refused the write" };
      }),
    });
  });

  /** The versions of every record a task read, as `type/id@version`: what its writes were worked out from. */
  const basedOnOf = (records: ReadonlyMap<string, readonly Rec[]>, read: readonly string[]) =>
    read.flatMap((t) => (records.get(t) ?? []).map((r) => `${t}/${r.id}@${versionOfValue(r.value)}`));

  const generate = Effect.fnUntraced(function* (aid: string, tid: string, t: GenerateTask, seen: Seen, reason: string | null) {
    const { records } = seen;
    c.lines.push(lineOf(aid, tid, stepAt(t, "read"), `read ${t.reads.map((r) => `${r} (${records.get(r)?.length ?? 0})`).join(", ")}${leftOut(seen, t.reads)}`));
    for (const s of stepsOf(t).filter((x) => x.op === "fetch")) c.lines.push(lineOf(aid, tid, s, "not built: the connection port, so nothing was fetched"));
    const inputs = Object.fromEntries(t.reads.map((r) => [r, (records.get(r) ?? []).map((x) => x.value)]));
    let error: string | null = null;
    for (let i = 1; i <= DRAFT_TRIES; i++) {
      const prompt = [
        t.prompt.text,
        `Answer with a JSON array of ${t.writes} records only, each valid against ${t.schema}.`,
        `Inputs: ${JSON.stringify(inputs)}`,
        ...(reason ? [`The last check failed: ${reason}`] : []),
        ...(error ? [`Your last answer was refused: ${error}`] : []),
      ].join("\n\n");
      const text = yield* ask(prompt);
      c.lines.push(lineOf(aid, tid, stepAt(t, "generate"), `asked the model with ${t.prompt.id}${i > 1 ? ` (draft ${i})` : ""}`));
      const parsed = parseReply(text);
      const given = parsed.ok ? (Array.isArray(parsed.value) ? parsed.value : [parsed.value]) : [];
      const current = records.get(t.writes) ?? [], only = onlyIdOf(t.writes);
      // Code takes from each draft only the fields the task owns, into the record as it stands.
      const drafts = given.map((d): Rec => {
        const v = (d !== null && typeof d === "object" ? d : {}) as Record<string, unknown>;
        const id = only ?? (typeof v.id === "string" ? v.id : "");
        const was = current.find((r) => r.id === id);
        return { id, value: t.owns && was ? mergeOwned(was.value, v, t.owns) : v };
      });
      const bad = "why" in parsed ? parsed.why : only !== null && drafts.length > 1 ? `${drafts.length} drafts of ${t.writes}, which holds one record` : drafts.flatMap((d, n) => {
        if (!d.id) return [`draft ${n + 1}: no id`];
        const r = validateValue(t.schema, d.value);
        return r.status === 0 ? [] : [`draft ${n + 1}: ${(r.stdout || r.stderr).trim().split("\n")[0]}`];
      }).join("; ");
      if (bad) { error = bad; c.lines.push(lineOf(aid, tid, stepAt(t, "validate"), `refused: ${bad}`)); continue; }
      c.lines.push(lineOf(aid, tid, stepAt(t, "validate"), `${drafts.length} draft${drafts.length === 1 ? "" : "s"} valid against ${t.schema}${t.owns ? `, taking only ${t.owns.join(", ")}` : ""}`));
      const based = basedOnOf(records, t.reads);
      for (const d of drafts) {
        const w = yield* write(tid, t.writes, d, based);
        c.lines.push(writeLine(aid, tid, t, current, d.id, w));
      }
      return;
    }
    c.lines.push(lineOf(aid, tid, stepAt(t, "validate"), `no valid draft after ${DRAFT_TRIES} tries`));
  });

  const judge = Effect.fnUntraced(function* (aid: string, tid: string, t: JudgeTask, seen: Seen) {
    const rs = seen.records.get(t.judges) ?? [];
    c.lines.push(lineOf(aid, tid, stepAt(t, "read"), `read ${rs.length} ${t.judges} record${rs.length === 1 ? "" : "s"}${leftOut(seen, [t.judges])}`));
    const v = new Map<string, string>();
    for (const r of rs) {
      const text = yield* ask(`${t.question.text}\n\nAnswer with exactly one word: ${t.answers.join(" or ")}.\n\nRecord: ${JSON.stringify(r.value)}`);
      const said = (text ?? "").trim().toLowerCase().replace(/[^a-z-]/g, "");
      const answer = t.answers.find((a) => a === said) ?? null;
      v.set(r.id, answer ?? "unanswered");
      c.lines.push(lineOf(aid, tid, stepAt(t, "judge"), answer ? `${r.id}: ${answer}` : `${r.id}: the answer ${JSON.stringify(text)} is not one of ${t.answers.join(", ")}`));
    }
    c.verdicts.set(tid, v);
    c.lines.push(lineOf(aid, tid, stepAt(t, "write"), `${v.size} verdict${v.size === 1 ? "" : "s"} held in the run`));
  });

  /**
   * A person task: the drafts it picks that are not yet confirmed go to a person, who confirms or rejects them at a
   * durable wait. A confirm writes the confirm fields into each draft through the door as that person; a reject writes
   * nothing, so the activity's exit check says what is missing.
   */
  const person = Effect.fnUntraced(function* (aid: string, tid: string, t: PersonTask, seen: Seen) {
    const { records } = seen;
    const confirmed = (r: Rec) => Object.entries(t.confirm).every(([k, v]) => JSON.stringify(r.value[k]) === JSON.stringify(v));
    const facts = factsOf(records, c);
    const open = (records.get(t.writes) ?? []).filter((r) => (t.only ? t.only(r, facts) : true) && !confirmed(r));
    if (!open.length) { c.lines.push(lineOf(aid, tid, stepAt(t, "read"), `nothing of ${t.writes} to confirm, so no one is asked${leftOut(seen, t.reads)}`)); return; }
    c.lines.push(lineOf(aid, tid, stepAt(t, "read"), `read ${open.map((r) => r.id).join(", ")}${leftOut(seen, t.reads)}`));
    const n = (c.waits.get(tid) ?? 0) + 1;
    c.waits.set(tid, n);
    const wait = confirmName(tid, n);
    c.lines.push({ ...lineOf(aid, tid, stepAt(t, "ask"), `${t.asks.text} Waiting on a person to confirm or reject ${open.map((r) => r.id).join(", ")}`), wait });
    const said = yield* DurableDeferred.await(confirmPoint(wait));
    if (said.answer === "reject") { c.lines.push(lineOf(aid, tid, stepAt(t, "write"), `${said.by} rejected ${open.map((r) => r.id).join(", ")}, so nothing is written`)); return; }
    for (const r of open) {
      const w = yield* write(tid, t.writes, { id: r.id, value: { ...r.value, ...t.confirm } }, basedOnOf(records, [t.writes]), said.by);
      c.lines.push({ ...writeLine(aid, tid, t, records.get(t.writes) ?? [], r.id, w), note: w.ok ? `confirmed by ${said.by}, through the door as that person` : `refused by the door: ${w.error}` });
    }
  });

  /** Reads every page the records of `t.of` cite, once each, and writes back the records whose citations changed (E8). */
  const sources = Effect.fnUntraced(function* (aid: string, tid: string, t: SourcesTask, records: ReadonlyMap<string, readonly Rec[]>) {
    const recs = t.of.flatMap((type) => (records.get(type) ?? []).map((r) => [type, r] as const));
    const urls = [...new Set(recs.flatMap(([, r]) => citedUrls(r.value)))];
    c.lines.push(lineOf(aid, tid, stepAt(t, "read"), `read ${t.of.map((o) => `${o} (${records.get(o)?.length ?? 0})`).join(", ")}: ${urls.length} cited page${urls.length === 1 ? "" : "s"}`));
    const reads = new Map<string, PageRead>();
    for (const url of urls) {
      const got = yield* Activity.make({
        name: `fetch/${fetches++}`, success: Schema.Struct({ ok: Schema.Boolean, sha256: Schema.optional(Schema.String), why: Schema.optional(Schema.String) }),
        execute: Effect.gen(function* () { return yield* (yield* SourceReader).read(url); }),
      });
      reads.set(url, got.ok && got.sha256 ? { ok: true, sha256: got.sha256 } : { ok: false, why: got.why ?? "not read" });
    }
    const unread = [...reads].filter(([, r]) => !r.ok).length;
    c.lines.push(lineOf(aid, tid, stepAt(t, "fetch"), `fetched ${urls.length - unread} of ${urls.length}${unread ? `, ${unread} could not be read` : ""}`));
    const out = recs.map(([type, r]) => ({ type, r, ...rehash(r.value, reads, c.today) })).filter((x) => x.touched > 0);
    c.lines.push(lineOf(aid, tid, stepAt(t, "compute"), out.length ? `${out.reduce((n, x) => n + x.touched, 0)} citation${out.length === 1 && out[0]?.touched === 1 ? "" : "s"} hashed or marked changed in ${out.length} record${out.length === 1 ? "" : "s"}` : "every citation as it was"));
    for (const x of out) {
      const w = yield* write(tid, x.type, { id: x.r.id, value: x.value as Rec["value"] }, [`${x.type}/${x.r.id}@${versionOfValue(x.r.value)}`]);
      c.lines.push(writeLine(aid, tid, t, records.get(x.type) ?? [], x.r.id, w));
    }
  });

  /** Runs one activity's tasks once. Answers the reasons rule tasks gave for failing. */
  const tasksOnce = Effect.fnUntraced(function* (aid: string, a: ProgramActivity, reason: string | null) {
    const ruleFails: string[] = [];
    for (const [tid, t] of Object.entries(a.tasks)) {
      const seen = yield* readAll(), { records } = seen;
      keep(aid, a, seen);
      switch (t.kind) {
        case "generate": yield* generate(aid, tid, t, seen, reason); break;
        case "judge": yield* judge(aid, tid, t, seen); break;
        case "compute": {
          c.lines.push(lineOf(aid, tid, stepAt(t, "read"), `read ${t.reads.join(", ")}${leftOut(seen, t.reads)}`));
          const out = t.compute(factsOf(records, c));
          c.lines.push(lineOf(aid, tid, stepAt(t, "compute"), `worked out ${out.length} ${t.writes} record${out.length === 1 ? "" : "s"}`));
          for (const r of out) {
            const w = yield* write(tid, t.writes, r, basedOnOf(records, t.reads));
            c.lines.push(writeLine(aid, tid, t, records.get(t.writes) ?? [], r.id, w));
          }
          break;
        }
        case "rule": {
          const r = yield* Activity.make({
            name: `rule/${tid}/${c.tries.get(aid) ?? 0}${nth(aid)}`, success: Schema.Struct({ ok: Schema.Boolean, why: Schema.String }), error: Schema.String,
            execute: codeStep(t.code.run, tid).pipe(Effect.mapError((e) => e.message)),
          });
          c.lines.push(lineOf(aid, tid, stepAt(t, "compute"), `${t.code.from}#${t.code.step}: ${r.why}`));
          if (!r.ok) ruleFails.push(`${tid}: ${r.why}`);
          break;
        }
        case "hole": c.lines.push(lineOf(aid, tid, undefined, `not written yet: ${t.reason}`)); break;
        case "person": yield* person(aid, tid, t, seen); break;
        case "sources": yield* sources(aid, tid, t, records); break;
        case "send":
          c.lines.push(lineOf(aid, tid, undefined, `not built: a ${t.kind} task in a program run`)); break;
      }
    }
    return ruleFails;
  });

  /** Runs one open activity to met, or to ended. */
  const runActivity = Effect.fnUntraced(function* (aid: string, a: ProgramActivity, opening: Seen) {
    const before = c.metBy.get(aid);
    c.opened.set(aid, (c.opened.get(aid) ?? 0) + 1);
    let read = new Map<string, string>();
    c.metBy.set(aid, read);
    keep(aid, a, opening);
    if (c.back.delete(aid) && before && [...before].every(([at, version]) => read.get(at) === version)) {
      // Every record it was met by is out of draft as it was read, so what its tasks wrote still rests on them.
      const v = a.exit.check(factsOf(opening.records, c));
      if (v.ok) {
        c.met.add(aid); c.metBy.set(aid, before);
        if (v.lowers) c.lowered.push(`${aid}: ${v.lowers}`);
        c.lines.push({ activity: aid, state: "open", note: `entry guard holds again: ${a.entry.says}` });
        c.lines.push({ activity: aid, state: "met", note: `met again with nothing run or written, because every record it read is as it was: ${v.why}` });
        return;
      }
    }
    for (const w of a.when ?? []) {
      const r = yield* Activity.make({
        name: `when/${aid}/${w.step}${nth(aid)}`, success: Schema.Struct({ holds: Schema.Boolean, why: Schema.String }), error: Schema.String,
        execute: codeStep(w.run, aid).pipe(Effect.mapError((e) => e.message)),
      });
      if (!r.holds) {
        c.met.add(aid);
        c.lines.push({ activity: aid, state: "met", note: `not needed now (${w.from}#${w.step}): ${r.why}` });
        return;
      }
    }
    while (true) {
      const tries = (c.tries.get(aid) ?? 0) + 1;
      c.tries.set(aid, tries);
      c.metBy.set(aid, new Map());
      c.lines.push({ activity: aid, state: "open", note: tries === 1 ? `entry guard holds: ${a.entry.says}` : `back to its tasks, try ${tries}: ${c.failed.get(aid)}` });
      const ruleFails = yield* tasksOnce(aid, a, c.failed.get(aid) ?? null);
      const seen = yield* readAll();
      keep(aid, a, seen);
      // What this try read, and what an earlier try or the opening read and this one did not.
      read = new Map([...read, ...c.metBy.get(aid) ?? []]);
      c.metBy.set(aid, read);
      const v = a.exit.check(factsOf(seen.records, c));
      const why = [...ruleFails, ...(v.ok ? [] : [v.why + leftOut(seen, a.exit.reads)])].join("; ");
      if (!why) {
        c.failed.delete(aid);
        if (goBack(aid, seen)) return;
        c.met.add(aid);
        if (v.lowers) c.lowered.push(`${aid}: ${v.lowers}`);
        c.lines.push({ activity: aid, state: "met", note: `exit check passes: ${v.why}${v.lowers ? ` (graded lower: ${v.lowers})` : ""}` });
        return;
      }
      c.failed.set(aid, why);
      c.lines.push({ activity: aid, state: "unmet", note: `exit check fails: ${why}` });
      if (tries < max) continue;
      if ((yield* retryOrEnd(aid, "unmet", `${max} tries used up: waiting on a person to try again or end the run`)) === "end") return;
      c.tries.set(aid, 0);
    }
  });

  const ids = Object.keys(p.activities);
  while (true) {
    const seen = yield* readAll(), facts = factsOf(seen.records, c);
    const states = ids.map((id) => [id, activityState(p.activities[id]!, facts, id, { tries: c.tries.get(id) ?? 0, failed: false, ended: c.ended.has(id) })] as const);
    if (c.ended.size) {
      const t: RunTrace = { process: p.id, version, outcome: "ended", why: `a person ended it at ${[...c.ended].join(", ")}`, lines: c.lines };
      return JSON.stringify(t);
    }
    if (states.every(([, s]) => s === "met")) {
      const t: RunTrace = { process: p.id, version, outcome: "done", why: `every activity is met: ${ids.join(", ")}`, ...gradeOf(c), lines: c.lines };
      return JSON.stringify(t);
    }
    const open = states.find(([, s]) => s === "open");
    if (!open) {
      const missing = states.filter(([, s]) => s === "waiting").map(([id]) => {
        const { says, reads } = p.activities[id]!.entry;
        return `${id} waits on ${says}${leftOut(seen, reads.filter((r) => !seen.records.get(r)?.length))}`;
      });
      // An activity went back and nothing else can open. The run stays open, because a new run would do again, and write
      // again, what the other activities have done.
      const back = states.find(([id]) => c.back.has(id));
      if (back) { yield* retryOrEnd(back[0], "waiting", `${missing.join("; ")}. Try again once it counts, or end the run`); continue; }
      const t: RunTrace = { process: p.id, version, outcome: "waiting", why: missing.join("; ") || "no activity is written", ...gradeOf(c), lines: c.lines };
      return JSON.stringify(t);
    }
    yield* runActivity(open[0], p.activities[open[0]]!, seen);
  }
}, Effect.orDie);

/** The services a program run needs: the workflow engine and the business's own services. */
export type ProgramServices = WorkflowEngine | VentureServices | "naive/SourceReader";

/**
 * The durable engine a business's program runs live on (D4): SingleRunner over <business>/.naive/durable-programs.sqlite,
 * or the host's Postgres when naive.config.json says so. Never the in-memory engine, which forgets a waiting run when
 * the process ends.
 */
export const durableProgramEngine = (dir: string): Layer.Layer<WorkflowEngine> =>
  Layer.unwrap(Effect.promise(() => engineLayer(dir, "programs", durableEngine(dir) === "postgres" ? "postgres" : "sqlite")));

/**
 * A layer that registers the program's workflow and provides the business's services and the durable workflow
 * engine. A test passes the in-memory engine (`layerMemory` from effect/workflow/WorkflowEngine) as `engine`, and saved
 * pages (`SourceReaderFake` from ./sources.ts) as `sources`; a real run reads cited pages over fetch.
 */
export const programLayer = (p: Program, dir: string, overrides: VentureOverrides = {}, engine: Layer.Layer<WorkflowEngine> = durableProgramEngine(dir), sources: Layer.Layer<"naive/SourceReader"> = SourceReaderLive) =>
  workflowOf(p).toLayer(bodyOf(p)).pipe(Layer.provideMerge(engine), Layer.provideMerge(sources), Layer.provideMerge(VentureLayer(dir, overrides)));

/**
 * Starts or continues the open run of one process and subject, and answers its trace. A run that waits on a person
 * answers `waiting` with the wait to answer (`waitsOn`); `answer` completes that wait first, so the run carries on,
 * in this process or a later one. While a process drives a run it holds the run's claim (rule one-run). The run stays
 * open while it waits on a person and closes once its workflow finishes, done, ended or waiting on records, so the
 * next request after that starts a new run.
 */
export const runProgram = Effect.fn("runProgram")(function* (p: Program, dir: string, opts: { readonly subject?: string; readonly answer?: WaitAnswer } = {}) {
  const flow = workflowOf(p);
  const subject = opts.subject ?? "";
  const name = runName(p, subject);
  return yield* Effect.scoped(Effect.gen(function* () {
    yield* claimRun(dir, "programs", name);
    const run = yield* openRunEffect(dir, "programs", name, undefined, versionOf(p));
    yield* pinRunSchemaVersion(dir, run);
    // A resume builds its payload, and so its wait tokens, from the version the run was opened under (B15 8.1), and
    // the pin is checked before anything replays: a run whose program changed since it was opened is refused, and it
    // stays waiting on its pinned version, because a person ends it and starts a new one.
    const pinned = yield* openRunVersion(dir, "programs", name);
    const payload = { dir, run, subject, ...(pinned === null ? {} : { version: pinned }) };
    const mismatch = yield* pinCheck(p, payload).pipe(Effect.catchTag("VersionMismatch", (m) => Effect.succeed(m)));
    if (mismatch) {
      const lines = live.get(run)?.lines ?? [];
      return { process: p.id, version: mismatch.pinned, outcome: "waiting", why: `${mismatch.message} The person's answer is not taken; the run still waits on ${mismatch.pinned}.`, ...(opts.answer ? { waitsOn: opts.answer.wait } : {}), lines } satisfies RunTrace;
    }
    const a = opts.answer;
    if (a && (a.answer === "confirm" || a.answer === "reject")) {
      const point = confirmPoint(a.wait);
      yield* DurableDeferred.succeed(point, { token: yield* DurableDeferred.tokenFromPayload(point, { workflow: flow, payload }), value: { answer: a.answer, by: a.by } });
    } else if (a && (a.answer === "retry" || a.answer === "end")) {
      const point = waitPoint(a.wait);
      yield* DurableDeferred.succeed(point, { token: yield* DurableDeferred.tokenFromPayload(point, { workflow: flow, payload }), value: a.answer });
    }
    const id = yield* flow.execute(payload, { discard: true });
    while (true) {
      const polled = yield* flow.poll(id);
      if (Option.isNone(polled)) { yield* Effect.sleep(2); continue; }
      if (polled.value._tag === "Complete") {
        // The engine keeps a finished workflow's result, a crash included, so its run closes whatever the outcome and
        // the next request is a new run that reads the records afresh. The pin goes first: a process that dies between
        // the two leaves an open run, which the next request finishes, and never a pin no run will drop.
        yield* unpinRunSchemaVersion(dir, run);
        yield* closeRunEffect(dir, "programs", name);
        const text = yield* polled.value.exit.pipe(Effect.mapError((e) => new CannotRun({ message: String(e) })));
        const trace = JSON.parse(text) as RunTrace;
        return trace;
      }
      const c = live.get(run), lines = c?.lines ?? [];
      const at = lines.findLast((l) => l.wait !== undefined);
      // A wait just answered resumes the run; until the replay has passed it, the engine still reports it suspended.
      if (opts.answer && (at === undefined || at.wait === opts.answer.wait)) { yield* Effect.sleep(2); continue; }
      const on = at?.task ?? at?.activity ?? "an activity";
      const words = at?.wait?.startsWith("confirm/") ? "confirm or reject" : "retry or end";
      // The run reads nothing while it waits, so what is back in draft since is read here, for this answer alone: the
      // run reopens the activity itself, on its first read after the person answers.
      const seen = seenBy(p, new Map(c?.met.size ? yield* readTypes(dir, typesOf(p)) : []));
      const since = [...c?.met ?? []].flatMap((id) => { const why = backInDraft(seen, c?.metBy.get(id) ?? new Map()); return why.length ? [backLine(id, why)] : []; });
      return { process: p.id, version: versionOf(p), outcome: "waiting", why: `waiting on a person at ${on}: answer ${words}${at?.state === "waiting" ? `; ${at.note}` : ""}`, ...(at?.wait ? { waitsOn: at.wait } : {}), lines: [...lines, ...since] } satisfies RunTrace;
    }
  }));
});
