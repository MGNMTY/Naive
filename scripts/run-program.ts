// Runs one level 3 process's program on a business and prints its trace (B15, EE-340).
//
//   node scripts/run-program.ts <business dir> <process id> [--subject <id>] [--fixtures <answers.json>] [--answer <wait>=retry|end] [--json]
//
// The program is packages/naive/src/functions/<function>/programs/p<process>.ts. Every write goes through the door,
// so the router is loaded here. With --fixtures the model is a stand-in that replays saved answers by prompt id (the
// generate and judge tasks' fixtures slot); without it the business's configured model answers. The run lives on the
// durable engine (D4), so a run that waits on a person prints the wait it is on (end-or-retry/<activity>/<n>) and
// stays open; a later call with --answer <wait>=retry|end completes that wait and the run carries on from its journal.

import { fileURLToPath } from "node:url";
import { Effect, ManagedRuntime } from "effect";
import { CannotRun } from "../packages/naive/src/core/effect/errors.ts";
import { readJson } from "../packages/naive/src/core/effect/fs.ts";
import { ModelFake } from "../packages/naive/src/core/effect/model.ts";
import { out } from "../packages/naive/src/core/effect/print.ts";
import { runMain } from "../packages/naive/src/core/effect/run.ts";
import type { Program } from "../packages/naive/src/engine/program/program.ts";
import { functionOf, programLayer, runProgram, type RunTrace } from "../packages/naive/src/engine/program/run.ts";
import "../packages/naive/src/router/router.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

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

/** Whether a person's word is one a wait takes. Pure. */
const isAnswer = (x: string | undefined): x is "retry" | "end" => x === "retry" || x === "end";

/** One trace as lines a person reads. Pure. */
export const traceText = (t: RunTrace): string => [
  `program ${t.process}, version ${t.version}`,
  ...t.lines.map((l) => l.task
    ? `  ${l.task} ${l.step ?? ""} ${l.op ?? ""}${l.by ? ` (${l.by})` : ""}${l.node ? ` ${l.node}${l.before || l.after ? `: ${l.before ?? "?"} to ${l.after ?? "?"}` : ""}` : ""}. ${l.note}`.replace(/ {2,}/g, " ").replace(/^ /, "  ")
    : `${l.activity} ${l.state}: ${l.note}`),
  `${t.outcome}: ${t.why}${t.waitsOn ? ` (--answer ${t.waitsOn}=retry|end)` : ""}`,
].join("\n");

const main = Effect.gen(function* () {
  const args = process.argv.slice(2);
  const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const [dir, id] = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1]?.startsWith("--") && args[i - 1] !== "--json"));
  if (!dir || !id) return yield* new CannotRun({ message: "usage: node scripts/run-program.ts <business dir> <process id> [--subject <id>] [--fixtures <file>] [--answer <wait>=retry|end] [--json]" });
  const fn = functionOf({ id } as Program);
  const path = `${ROOT}packages/naive/src/functions/${fn}/programs/p${id.replaceAll(".", "-")}.ts`;
  const mod = yield* Effect.tryPromise({ try: () => import(path) as Promise<{ program?: Program }>, catch: (cause) => new CannotRun({ message: `cannot load ${path}`, cause }) });
  if (!mod.program) return yield* new CannotRun({ message: `${path} exports no program` });
  const p = mod.program;
  const fixtures = flag("--fixtures");
  const saved = fixtures ? (yield* readJson(fixtures)) as { answers?: Record<string, string[]> } : null;
  const layer = programLayer(p, dir, saved ? { model: fixtureModel(p, saved.answers ?? {}) } : {});
  const runtime = ManagedRuntime.make(layer);
  const show = (t: RunTrace) => out(args.includes("--json") ? JSON.stringify(t, null, 2) : traceText(t));
  const subject = flag("--subject") ?? "";
  const given = flag("--answer");
  const [wait, said] = given?.split("=") ?? [];
  const answer = wait && isAnswer(said) ? { wait, answer: said } : undefined;
  if (given !== undefined && !answer) return yield* new CannotRun({ message: `--answer takes <wait>=retry|end, as a waiting run prints it; got ${given}` });
  const trace = yield* Effect.promise(() => runtime.runPromise(runProgram(p, dir, { subject, ...(answer ? { answer } : {}) })).finally(() => runtime.dispose()));
  yield* show(trace);
});

if (import.meta.url === `file://${process.argv[1]}`) runMain(main);
