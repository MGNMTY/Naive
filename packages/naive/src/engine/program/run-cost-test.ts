// What a run's model answers cost (the Outcomes and cost metering view, 5.2 and 5.4): one entry for each answer, with the
// tokens the provider counted, kept by run, step and attempt, and written before the answer is used. It checks the two
// properties of docs/master/B11-outcomes-and-cost-metering/models/metering/Metering.tla on the real runner: every answer
// is on the meter once when the run has ended (MeterComplete), and nothing else is (MeterTrue).
//   node packages/naive/src/engine/program/run-cost-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect, Exit, ManagedRuntime } from "effect";
import { type HttpPost, ModelFake, ModelOpenAi, type ModelReply, readCompletion } from "../../core/effect/model.ts";
import { IoError } from "../../core/effect/errors.ts";
import { runPromise } from "../../core/effect/run.ts";
import { NodeFs, nodeFs, VentureFs } from "../../core/effect/fs.ts";
import { useRouter } from "../../core/effect/router-port.ts";
import { checkVenture } from "../../platform/check-timeline.ts";
import { appendLine, headOf, readTimeline } from "../../platform/graph/timeline.ts";
import { folderKeeper } from "./folder-keeper.ts";
import { type CostEntry, Keeper } from "./keeper.ts";
import { activity, every, has, judged, process, task } from "./program.ts";
import { readProgramFacts } from "./read-facts.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

const E1_1_1 = { id: "1.1.1", level: 3, apqc: { name: "Assess the external environment" } };
const DRAFTS = "1.1.1.1.N1", JUDGES = "1.1.1.1.N2";
const program = process(E1_1_1, {
  maxTries: 1,
  activities: {
    "1.1.1.1": activity({
      title: "Identify competitors", entry: has("strategy/problem"), exit: judged(JUDGES, "cited"),
      tasks: {
        [DRAFTS]: task.worker.generate({ title: "draft", reads: ["strategy/problem"], writes: "purpose/competitor", schema: "competitor.schema.json", prompt: { id: "draft", text: "DRAFT competitors." } }),
        [JUDGES]: task.worker.judge({ title: "judge", judges: "purpose/competitor", question: { id: "cited", text: "CITED?" }, answers: ["cited", "uncited"] }),
      },
    }),
    "1.1.1.2": activity({ title: "Check them", entry: has("purpose/competitor"), exit: every("purpose/competitor", "has an offering", (r) => r.value["offering"] ? null : "no offering"), tasks: {} }),
  },
});

const good = JSON.stringify([{ id: "acme", name: "TEST Acme", offering: "TEST An app" }]), wrong = JSON.stringify([{ id: "acme" }]);
const says = (text: string, input: number, output: number): ModelReply => ({ text, calls: [], usage: { input, output }, model: "test-model", request: `answer-${input}` });

/** A business in a folder of its own, whose one problem is written down. */
const business = (): string => {
  const dir = join(mkdtempSync(join(tmpdir(), "naive-run-cost-")), "v");
  mkdirSync(join(dir, "strategy"), { recursive: true });
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "v", name: "TEST V", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"] }));
  writeFileSync(join(dir, "strategy/problem.json"), JSON.stringify({ id: "problem", statement: "TEST a problem" }));
  return dir;
};

/** One start of the process, in a process of its own as far as the engine can tell. The model gives these answers in turn, and one that is not there ends the process. */
const start = async (dir: string, answers: readonly ModelReply[], opts: Parameters<typeof runProgram>[2] = {}): Promise<Exit.Exit<RunTrace, unknown>> => {
  useRouter((args) => Effect.gen(function* () {
    yield* (yield* VentureFs).writeText(join(dir, "competitors", `${args.route.split("/").at(-1)}.json`), JSON.stringify(args.input));
    return { ok: true };
  }));
  await Effect.runPromise(readProgramFacts().pipe(Effect.provideService(VentureFs, nodeFs)));
  const rt = ManagedRuntime.make(programLayer(program, dir, { model: ModelFake((_, turn) => { const a = answers[turn]; if (a === undefined) throw new Error("the process died"); return a; }) }));
  try { return await rt.runPromiseExit(runProgram(program, dir, opts)); } finally { await rt.dispose(); }
};
const ended = (e: Exit.Exit<RunTrace, unknown>): RunTrace => { assert.ok(Exit.isSuccess(e), Exit.isFailure(e) ? String(e.cause) : ""); return e.value; };
const costs = (dir: string, run?: string): Promise<readonly CostEntry[]> => runPromise(folderKeeper(dir).runs.costs(run));
const short = (entries: readonly CostEntry[]) => entries.map((e) => [e.step, e.attempt, e.tokens_in, e.tokens_out]);

test("each answer of a model leaves one entry with the tokens the provider counted, the refused one too", async () => {
  const dir = business();
  const t = ended(await start(dir, [says(wrong, 100, 10), says(good, 120, 20), says("cited", 30, 1)]));
  assert.equal(t.outcome, "done", t.why);
  const entries = await costs(dir, t.run);
  assert.deepEqual(short(entries), [[DRAFTS, 1, 100, 10], [DRAFTS, 2, 120, 20], [JUDGES, 1, 30, 1]]);
  const { at, ...first } = entries[0]!;
  assert.ok(!Number.isNaN(Date.parse(at)));
  assert.deepEqual(first, { run: t.run, process: "1.1.1", step: DRAFTS, attempt: 1, engine: "model", model: "test-model", tokens_in: 100, tokens_out: 10, request: "answer-100" });
});

test("a process that dies halfway keeps what it spent, and the one that carries the run on adds only its own answers", async () => {
  const dir = business();
  assert.ok(Exit.isFailure(await start(dir, [says(good, 100, 10)])), "it dies when it asks for the second answer");
  assert.deepEqual(short(await costs(dir)), [[DRAFTS, 1, 100, 10]]);
  await start(dir, [says("uncited", 30, 1), says("uncited", 31, 1), says("uncited", 32, 1)]);
  const all = await costs(dir), keys = all.map((e) => `${e.run}/${e.step}/${e.attempt}`);
  assert.equal(new Set(keys).size, keys.length, "no attempt is there twice");
  assert.equal(all.filter((e) => e.tokens_in === 100).length, 1);
});

test("a run that waits for a person and goes on in a new process does not count its earlier answers again", async () => {
  const dir = business();
  const waits = ended(await start(dir, [says(good, 100, 10), says("uncited", 30, 1)]));
  assert.equal(waits.outcome, "waiting", waits.why);
  const before = await costs(dir, waits.run);
  assert.equal(before.length, 2);
  const t = ended(await start(dir, [], { answer: { run: waits.run!, wait: waits.waitsOn!, answer: "end" } }));
  assert.equal(t.outcome, "ended");
  assert.deepEqual(await costs(dir, waits.run), before);
});

test("an answer whose provider counted no tokens is counted by Naive and marked as an estimate", async () => {
  const dir = business();
  const t = ended(await start(dir, [{ ...says(good, 0, 0), usage: null }, says("cited", 30, 1)]));
  const [mine, theirs] = await costs(dir, t.run);
  assert.equal(mine?.estimate, true);
  assert.ok(mine!.tokens_in > 0);
  assert.equal(mine!.tokens_out, Math.ceil(good.length / 4));
  assert.equal(theirs?.estimate, undefined);
});

/** One start of the process against a provider that does this with the request, and what the run was told. */
const against = async (dir: string, post: HttpPost): Promise<readonly CostEntry[]> => {
  const rt = ManagedRuntime.make(programLayer(program, dir, { model: ModelOpenAi(post, { NAIVE_MODEL_BASE_URL: "https://model.example.com/v1", NAIVE_MODEL: "test-model" }) }));
  try { await rt.runPromiseExit(runProgram(program, dir)); } finally { await rt.dispose(); }
  return costs(dir);
};
const fails = (code: string): HttpPost => () => Promise.reject(new TypeError("fetch failed", { cause: Object.assign(new Error(code), { code }) }));

for (const [what, post] of Object.entries<HttpPost>({
  "the connection dropped": fails("ECONNRESET"),
  "the provider failed": () => Promise.resolve({ status: 503, text: "overloaded" }),
  "it can't be read": () => Promise.resolve({ status: 200, text: '{"choices":[]}' }),
})) test(`an answer that never came leaves an entry that says so, with no tokens made up: ${what}`, async () => {
  const [entry, ...more] = await against(business(), post);
  assert.ok(entry, "the attempt is written down");
  const { at: _at, run: _run, ...rest } = entry;
  assert.deepEqual(rest, { process: "1.1.1", step: DRAFTS, attempt: 1, engine: "model", model: "test-model", unanswered: true });
  assert.ok(more.every((e) => e.unanswered));
});

test("a model that takes too long leaves such an entry too", async () => {
  const dir = business(), rt = ManagedRuntime.make(programLayer(program, dir, { model: ModelOpenAi(() => new Promise(() => {}), { NAIVE_MODEL_BASE_URL: "https://model.example.com/v1", NAIVE_MODEL: "test-model" }, "20 millis") }));
  try { await rt.runPromiseExit(runProgram(program, dir)); } finally { await rt.dispose(); }
  assert.equal((await costs(dir))[0]?.unanswered, true);
});

for (const [what, post] of Object.entries<HttpPost>({
  "nobody was there to take it": fails("ECONNREFUSED"),
  "the address is wrong": fails("ENOTFOUND"),
  "the provider turned it down": () => Promise.resolve({ status: 400, text: "no such model" }),
})) test(`a request that no model worked on leaves no entry: ${what}`, async () => {
  assert.deepEqual(await against(business(), post), []);
});

test("an answer whose cost can't be written down is not used", async () => {
  const dir = business(), was = folderKeeper(dir);
  const broken = { ...was, runs: { ...was.runs, spent: () => Effect.fail(new IoError({ path: dir, op: "append", cause: "TEST the disk is full" })) } };
  let wrote = false;
  useRouter(() => Effect.sync(() => { wrote = true; return { ok: true }; }));
  const rt = ManagedRuntime.make(programLayer(program, dir, { model: ModelFake(() => says(good, 100, 10)) }));
  try { await rt.runPromiseExit(runProgram(program, dir).pipe(Effect.provideService(Keeper, () => broken))); } finally { await rt.dispose(); }
  assert.equal(wrote, false, "no record is written from it");
});

test("the entries are on the one timeline, in a chain, and hold nothing that was asked or answered", async () => {
  const dir = business();
  ended(await start(dir, [says(good, 100, 10), says("cited", 30, 1)]));
  const text = readFileSync(join(dir, ".naive/costs.jsonl"), "utf8"), lines = text.trim().split("\n").map((l) => JSON.parse(l) as { seq: number; prev: string; hash: string });
  assert.doesNotMatch(text, /DRAFT|TEST|Acme/);
  assert.equal(lines[1]?.prev, lines[0]?.hash);
  assert.deepEqual(checkVenture(dir).errors.filter((e) => /cost|sequence/.test(e)), []);
  writeFileSync(join(dir, ".naive/costs.jsonl"), text.replace('"tokens_in":100', '"tokens_in":1'));
  assert.ok(checkVenture(dir).errors.some((e) => e.includes("cost")), "a changed entry breaks the chain");
});

test("a business that has no entry yet keeps the timeline head it had, so what was signed over it still holds", async () => {
  const dir = business();
  const line = (at: string) => appendLine(dir, "runs", { workflow: "strategy/1.1.1", at }, [], at);
  const head = await runPromise(line("2026-12-26T00:00:00Z").pipe(Effect.andThen(readTimeline(dir, () => null)), Effect.map((t) => headOf(t.lines)), Effect.provide(NodeFs)));
  const parts = ["provenance", "workspace", "runs", "judge", "detection", "experiments", "definitions"];
  const hash = (JSON.parse(readFileSync(join(dir, ".naive/workflow-runs.jsonl"), "utf8")) as { hash: string }).hash;
  const { createHash } = await import("node:crypto");
  assert.equal(head, createHash("sha256").update(parts.map((p) => p === "runs" ? `runs:1:${hash}` : `${p}:0:`).join("\n")).digest("hex"));
});

test("the provider's own name for an answer is read, so its count can be checked with the provider later", () => {
  const read = readCompletion({ id: "chatcmpl-1", model: "m", choices: [{ message: { content: "x" } }], usage: { prompt_tokens: 3, completion_tokens: 1 } }, "m");
  assert.ok(typeof read !== "string");
  assert.equal(read.request, "chatcmpl-1");
});
