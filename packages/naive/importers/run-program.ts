// Runs one level 3 process's program on a business and prints its trace (B15, EE-340).
//
//   node packages/naive/importers/run-program.ts <business dir> <process id> [--subject <id>] [--fixtures <answers.json>] [--answer <wait>=retry|end|confirm:<person>|reject:<person>] [--json]
//
// The program is packages/naive/src/functions/<function>/programs/p<process>.ts. Every write goes through the door,
// so the router is loaded here. With --fixtures the model is a stand-in that replays saved answers by prompt id (the
// generate and judge tasks' fixtures slot), and cited pages are read from the file's `pages` (a URL not there cannot be
// read); without it the business's configured model answers and cited pages are read over fetch. The run lives on the
// durable engine (D4), so a run that waits on a person prints the wait it is on (end-or-retry/<activity>/<n>) and
// stays open; a later call with --answer <wait>=retry|end completes that wait and the run carries on from its journal.
// A person task waits on confirm/<task>/<n>, answered --answer <wait>=confirm:<person> or reject:<person>.
//
// A run whose workflow finished records itself in the business's run log under its program key, `<function>/<process>`
// (B15 section 9): done when every activity is met, failed when a person ended it or it waits on records no activity
// could read, and failed for a program with no activity written yet, which did nothing. The line names the activities
// met (`steps`) and the program version. A run that waits on a person records nothing, stays open and exits 5, and so
// does a start while another process holds the run's claim: the loop (packages/naive/src/engine/loop.ts) reads 5 as a
// run already under way. Exit 0 is a done run, and 1 a failed one.

import { fileURLToPath } from "node:url";
import { Effect, ManagedRuntime } from "effect";
import { CannotRun } from "../src/core/effect/errors.ts";
import { readJson } from "../src/core/effect/fs.ts";
import { ModelFake } from "../src/core/effect/model.ts";
import { out } from "../src/core/effect/print.ts";
import { runMain } from "../src/core/effect/run.ts";
import type { Program } from "../src/engine/program/program.ts";
import { SourceReaderFake } from "../src/engine/program/sources.ts";
import { durableProgramEngine, functionOf, programLayer, runProgram, versionOf, type RunTrace, type WaitAnswer } from "../src/engine/program/run.ts";
import { recordRun, type WorkflowRun } from "../src/engine/due.ts";
import { now } from "../src/platform/clock.ts";
import "../src/router/router.ts";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));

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

/** The exit code of a run already under way: it waits on a person, or another process holds its claim. */
export const UNDER_WAY = 5;

/**
 * The run log line a finished run records, or null for a run that waits on a person, which records nothing. Done when
 * every activity is met, failed when it ended or waits on records. A program with no activity written yet (row B6)
 * finishes at once with nothing done, so it is recorded failed, never done: its schedule stays due and the loop asks a
 * person before it starts it again. Pure.
 */
export const runLine = (p: Program, t: RunTrace, at: string): WorkflowRun | null => {
  if (t.outcome === "waiting" && t.waitsOn) return null;
  // An activity counts by its last state, because one that was met reads as not met again when its record goes back to draft.
  const last = new Map(t.lines.flatMap((l) => l.state ? [[l.activity, l.state] as const] : []));
  const met = [...last].flatMap(([id, state]) => state === "met" ? [id] : []);
  const done = t.outcome === "done" && Object.keys(p.activities).length > 0;
  return { workflow: `${functionOf(p)}/${p.id}`, at, outcome: done ? "done" : "failed", by: `${functionOf(p)}-agent`, steps: met, program: { version: t.version } };
};

/**
 * A person's answer as typed: `retry` or `end` at an end-or-retry wait, `confirm:<person>` or `reject:<person>` at a
 * person task's wait (`confirm/<task>/<n>`). Null when it is neither. Pure.
 */
export const answerOf = (wait: string, said: string | undefined): WaitAnswer | null => {
  if (said === "retry" || said === "end") return { wait, answer: said };
  const [word, by] = said?.split(":") ?? [];
  return (word === "confirm" || word === "reject") && by ? { wait, answer: word, by } : null;
};

/** One trace as lines a person reads. Pure. */
export const traceText = (t: RunTrace): string => [
  `program ${t.process}, version ${t.version}`,
  ...t.lines.map((l) => l.task
    ? `  ${l.task} ${l.step ?? ""} ${l.op ?? ""}${l.by ? ` (${l.by})` : ""}${l.node ? ` ${l.node}${l.before || l.after ? `: ${l.before ?? "?"} to ${l.after ?? "?"}` : ""}` : ""}. ${l.note}`.replace(/ {2,}/g, " ").replace(/^ /, "  ")
    : `${l.activity} ${l.state}: ${l.note}`),
  `${t.outcome}: ${t.why}${t.waitsOn ? ` (--answer ${t.waitsOn}=${t.waitsOn.startsWith("confirm/") ? "confirm:<person>|reject:<person>" : "retry|end"})` : ""}`,
  ...(t.grade === "lower" ? [`graded lower: ${(t.lowered ?? []).join("; ")}`] : []),
].join("\n");

const main = Effect.gen(function* () {
  const args = process.argv.slice(2);
  const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const [dir, id] = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1]?.startsWith("--") && args[i - 1] !== "--json"));
  if (!dir || !id) return yield* new CannotRun({ message: "usage: node packages/naive/importers/run-program.ts <business dir> <process id> [--subject <id>] [--fixtures <file>] [--answer <wait>=retry|end|confirm:<person>|reject:<person>] [--json]" });
  const fn = functionOf({ id } as Program);
  // Compiled into the package's dist/ (EE-159) this file is .mjs, and so is every program beside it.
  const ext = import.meta.url.endsWith(".mjs") ? ".mjs" : ".ts";
  const path = `${ROOT}packages/naive/src/functions/${fn}/programs/p${id.replaceAll(".", "-")}${ext}`;
  const mod = yield* Effect.tryPromise({ try: () => import(path) as Promise<{ program?: Program }>, catch: (cause) => new CannotRun({ message: `cannot load ${path}`, cause }) });
  if (!mod.program) return yield* new CannotRun({ message: `${path} exports no program` });
  const p = mod.program;
  const fixtures = flag("--fixtures");
  const saved = fixtures ? (yield* readJson(fixtures)) as { answers?: Record<string, string[]>; pages?: Record<string, string> } : null;
  const layer = saved
    ? programLayer(p, dir, { model: fixtureModel(p, saved.answers ?? {}) }, durableProgramEngine(dir), SourceReaderFake(saved.pages ?? {}))
    : programLayer(p, dir);
  const runtime = ManagedRuntime.make(layer);
  const show = (t: RunTrace) => out(args.includes("--json") ? JSON.stringify(t, null, 2) : traceText(t));
  const subject = flag("--subject") ?? "";
  const given = flag("--answer");
  const [wait, said] = given?.split("=") ?? [];
  const answer = wait ? answerOf(wait, said) ?? undefined : undefined;
  if (given !== undefined && !answer) return yield* new CannotRun({ message: `--answer takes <wait>=retry|end, or <wait>=confirm:<person>|reject:<person> at a person task, as a waiting run prints it; got ${given}` });
  const ran = yield* Effect.promise(() => runtime.runPromise(runProgram(p, dir, { subject, ...(answer ? { answer } : {}) }).pipe(
    Effect.catchTag("Refused", (e) => e.rule === "one-run" ? Effect.succeed(e) : Effect.fail(e)))).finally(() => runtime.dispose()));
  if (!("lines" in ran)) {
    yield* out(`${p.id}: ${ran.message}. It is already under way, so nothing was started or recorded.`);
    process.exitCode = UNDER_WAY;
    return;
  }
  yield* show(ran);
  const line = runLine(p, ran, now().toISOString());
  if (line === null) { process.exitCode = UNDER_WAY; return; }
  const recorded = yield* recordRun(dir, subject ? { ...line, for: subject } : line);
  if (!args.includes("--json")) yield* out(`recorded ${recorded.workflow} ${recorded.outcome} at ${recorded.at} (program version ${versionOf(p)})`);
  if (recorded.outcome !== "done") {
    if (!Object.keys(p.activities).length && !args.includes("--json")) yield* out(`${functionOf(p)}/${p.id} has no activity written yet (row B6), so its run did nothing and is recorded failed.`);
    process.exitCode = 1;
  }
});

if (import.meta.url === `file://${process.argv[1]}`) runMain(main);
