// Starting one run of a process, for whoever asks: a person at the terminal (`naive process`), the loop
// (../../../importers/run-program.ts) and any later door. What may start, how a finished run is written in the run log
// and what each ending exits with are decided here once. The router and the program come from the caller, because the
// engine imports neither.

import { Effect } from "effect";
import { CannotRun, type NaiveError } from "../../core/effect/errors.ts";
import { ModelFake } from "../../core/effect/model.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { actingAgent } from "../../core/provenance.ts";
import { now } from "../../platform/clock.ts";
import type { WorkflowRun } from "../due.ts";
import { activitiesOf } from "./intake.ts";
import { Keeper, type KeeperShape } from "./keeper.ts";
import { freedBy, PROGRAMS } from "./open-runs.ts";
import type { Program } from "./program.ts";
import { secretKinds } from "../screen.ts";
import { type AskAgain, answerOf, functionOf, programKey, programLayer, runName, runProgram, type RunTrace, type WaitAnswer } from "./run.ts";
import type { AskRerun, Rerun } from "./rerun.ts";
import { RepositoryReaderFake, RepositoryReaderLive, type SavedRepository } from "./repository.ts";
import { type Found, HarnessCall, WebSearchFake, WebSearchLive } from "./search.ts";
import { SourceReaderFake } from "./sources.ts";

/** Saved answers that stand in for a model, by prompt id, saved pages by address, saved repositories by address, and saved searches by the words looked for. With no searches saved, a search finds the saved pages. With no repositories saved, a rehearsal reads the real repository. */
export type SavedAnswers = { readonly answers?: Readonly<Record<string, readonly string[]>>; readonly pages?: Readonly<Record<string, string>>; readonly repositories?: Readonly<Record<string, SavedRepository>>; readonly searches?: Readonly<Record<string, Found["pages"]>> };

/** A stand-in model that answers each prompt from saved answers, found by which prompt's text the request holds. */
export const fixtureModel = (p: Program, answers: Readonly<Record<string, readonly string[]>>) => {
  const prompts = Object.values(p.activities).flatMap((a) => Object.values(a.tasks).flatMap((t) =>
    t.kind === "generate" ? [t.prompt] : t.kind === "judge" ? [t.question] : t.kind === "person" ? [t.asks] : []));
  const used = new Map<string, number>();
  return ModelFake((ask) => {
    const said = ask.messages.map((m) => m.content).join("\n");
    const prompt = prompts.find((x) => said.startsWith(x.text));
    if (!prompt) return "no saved answer matches this request";
    const list = answers[prompt.id] ?? [];
    const n = used.get(prompt.id) ?? 0;
    used.set(prompt.id, n + 1);
    const text = list[Math.min(n, list.length - 1)];
    return text === undefined ? `no saved answer for ${prompt.id}` : { text, calls: [], usage: null, model: "fixtures" };
  });
};

/** The exit code of a run that found records missing and ended with nothing failed. */
export const INCOMPLETE = 4;
/** The exit code of a run already under way: it waits on a person, or another process holds its claim. */
export const UNDER_WAY = 5;

/**
 * The run log line a finished run records, or null for a run that waits on a person, which records nothing. It says when
 * the run began, because a change made after that is one the run may have missed (../due.ts). A run closed because its
 * subject ended is recorded skipped. Done when
 * every activity is met, incomplete when nothing failed and records it needs are missing, with what it waits for, and
 * failed when a person ended it or it waits on work nobody has written. A program with no activity written yet (row B6)
 * finishes at once with nothing done, so it is recorded failed, never done: its schedule stays due and the loop asks a
 * person before it starts it again. Pure.
 */
export const runLine = (p: Program, t: RunTrace, at: string): WorkflowRun | null => {
  if (t.outcome === "waiting" && t.waitsOn) return null;
  const met = [...new Set(t.lines.filter((l) => l.state === "met").map((l) => l.activity))];
  const carried = [...new Set(t.lines.filter((l) => l.carried !== undefined).map((l) => l.activity))];
  const done = t.outcome === "done" && Object.keys(p.activities).length > 0;
  return {
    workflow: programKey(p), at, outcome: t.subjectEnded ? "skipped" : done ? "done" : t.waitsFor?.length ? "incomplete" : "failed", by: `${functionOf(p)}-agent`, steps: met, program: { version: t.version },
    ...(t.run ? { run: t.run } : {}), ...(t.started ? { started: t.started } : {}), ...(t.rerun ? { rerun: t.rerun, carried } : {}), ...(t.subjectEnded ? { subject_ended: true as const } : t.waitsFor?.length ? { waits_for: t.waitsFor } : {}), ...(t.noes?.length ? { noes: t.noes } : {}), ...(t.asksOn ? { asks_on: t.asksOn } : {}),
  };
};

/** What became of a request to run: another process holds the run, or its trace, with the line it left in the run log unless it still waits on a person. */
export type Started = { readonly kind: "under-way"; readonly why: string } | { readonly kind: "ran"; readonly trace: RunTrace; readonly recorded: WorkflowRun | null };

/**
 * The exit code of each ending: 0 done, 1 failed, 4 incomplete, 5 under way. A run that met what it could and stopped
 * at a part nobody has written is incomplete too: nothing failed, though the run log keeps it as not finished. Pure.
 */
export const codeOf = (s: Started): number => {
  if (s.kind === "under-way" || s.recorded === null) return UNDER_WAY;
  if (s.recorded.outcome === "done") return 0;
  return s.recorded.outcome === "incomplete" || (s.trace.outcome === "waiting" && s.trace.lines.some((l) => l.state === "met")) ? INCOMPLETE : 1;
};

/** Every reason a person gave in one answer, and any day they named, which the model that works the next draft reads. Pure. */
const whysOf = (a: WaitAnswer): readonly string[] => {
  const said = answerOf(a);
  if (said === null || !("by" in said)) return [];
  return [said.why, ...Object.values(said.records ?? {}).map((r) => r.why)].filter((w) => typeof w === "string");
};

/**
 * What a person asked to run again, once it is known that a person of this business asked, that the run finished, that it
 * was a run of this process, and that the process has the step now. Fails in the words they are told.
 */
const rerunOf = Effect.fnUntraced(function* (p: Program, runs: KeeperShape["runs"], stranger: KeeperShape["stranger"], ask: AskRerun) {
  const by = ask.by.trim(), agent = actingAgent(by), why = agent ? `an agent (${agent}) is acting` : by ? yield* stranger(by) : "nobody is named";
  if (why !== null) return yield* new CannotRun({ message: `only a person runs a process again, and ${why}` });
  const line = yield* runs.ran(ask.run);
  if (!line) return yield* new CannotRun({ message: `there is no finished run ${ask.run} here` });
  if (line.workflow !== programKey(p) || !line.program) return yield* new CannotRun({ message: `run ${ask.run} is a run of ${line.workflow}${line.program ? "" : ", from before processes were programs"}, so ${p.id} cannot be run again from it` });
  const subject = line.for ?? "", steps = activitiesOf(p, subject ? "subject" : "intake");
  if (!steps.includes(ask.step)) return yield* new CannotRun({ message: `${p.id} has no step ${ask.step}. Its steps are ${steps.map((s) => `${s} (${p.activities[s]!.title})`).join(", ")}` });
  return { subject, rerun: { from: ask.run, step: ask.step, by, met: line.steps ?? [] } satisfies Rerun };
});

/**
 * Starts or continues the run of one process for one subject, and writes a finished one in the run log. What the loop
 * would not start is not started by hand either: a process of a function the business does not run, or a blocked one. A run
 * that is open already was started, so its prerequisites are not asked about again. One that needs a record or a tool it
 * does not have starts, does what it can, and asks a person for it (./lacks.ts).
 *
 * With `rerun` it runs a finished run again from one of its steps, for the record that run was for (./rerun.ts).
 */
export const startRun = Effect.fn("startRun")(function* (p: Program, dir: string, opts: { readonly subject?: string | undefined; readonly answer?: WaitAnswer | undefined; readonly again?: AskAgain | undefined; readonly rerun?: AskRerun | undefined; readonly saved?: SavedAnswers } = {}): Effect.fn.Return<Started, NaiveError, VentureServices> {
  const { answer, saved } = opts;
  const shows = answer ? secretKinds(whysOf(answer).join("\n")) : [];
  if (shows.length) return yield* new CannotRun({ message: `your reason holds what looks like a secret (${shows.join(", ")}), and a model reads it. Your answer was not taken, and the question still waits. Leave the secret out and answer again` });
  const { runs, stranger } = (yield* Keeper)(dir), engine = runs.engine ?? undefined;
  const asked = opts.rerun ? yield* rerunOf(p, runs, stranger, opts.rerun) : null, subject = asked?.subject ?? opts.subject ?? "";
  if (!(yield* runs.standing(runName(p, subject)))) yield* runs.may(programKey(p), functionOf(p), p.id);
  const harness = yield* HarnessCall, layer = saved
    ? programLayer(p, dir, { model: fixtureModel(p, saved.answers ?? {}) }, engine, SourceReaderFake(saved.pages ?? {}), saved.repositories ? RepositoryReaderFake(saved.repositories) : RepositoryReaderLive, WebSearchFake(saved.searches ?? (() => Object.entries(saved.pages ?? {}).map(([url, words]) => ({ url, title: url, words })))))
    : programLayer(p, dir, {}, engine, undefined, undefined, WebSearchLive(harness));
  const ran = yield* runProgram(p, dir, { subject, ...(answer ? { answer } : {}), ...(opts.again ? { again: opts.again } : {}), ...(asked ? { rerun: asked.rerun } : {}) }).pipe(
    Effect.map((trace) => ({ kind: "ran" as const, trace })),
    Effect.catchTag("Refused", (e) => e.rule === "one-run" ? Effect.succeed({ kind: "under-way" as const, why: e.message }) : Effect.fail(e)),
    Effect.provide(layer),
    runs.within,
    // A run that crashed is closed and its records stay (./run.ts), so whoever started it is told that and not shown a stack.
    Effect.catchDefect((e) => Effect.fail(new CannotRun({ message: `${p.id} stopped part way: ${(e instanceof Error ? e.message : String(e)).replace(/\.$/, "")}. What it wrote is kept, and starting it again goes on from there`, cause: e }))));
  if (ran.kind === "under-way") return ran;
  const line = runLine(p, ran.trace, now().toISOString());
  return { ...ran, recorded: line === null ? null : yield* runs.ended(subject ? { ...line, for: subject } : line) };
});
