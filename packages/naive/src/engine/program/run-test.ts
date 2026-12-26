// The program runner (B15, EE-340) on an in-memory business with a stand-in model and a stand-in door. It checks the
// two TLC properties of docs/master/B15-programs/models/activity/Activity.tla on the real runner: an activity never opens before
// the records it reads exist (NeverOpenWithoutInputs), and an unmet activity goes back to its tasks with the reason
// while tries are left (UnmetCanRetry); and the bug path's end: once tries are used up the run waits on a person,
// whose "end" ends it. It also checks that every write goes through the door with what it was worked out from, and
// that a draft that fails its schema is refused and asked for again.
import { test } from "node:test";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { MemoryFs, nodeFs, VentureFs } from "../../core/effect/fs.ts";
import { readProgramFacts } from "./read-facts.ts";
import { ModelFake } from "../../core/effect/model.ts";
import { useRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { activity, every, has, judged, met, process, task } from "./program.ts";
import { programKey, programLayer, runProgram, versionOf, type RunTrace } from "./run.ts";
import { lastFinished } from "../workflow-facts.ts";

// The elements as the engine reads them (the engine imports nothing from the functions unit).
const e1_1_1 = { id: "1.1.1", level: 3, apqc: { name: "Assess the external environment" } };

const DIR = `${tmpdir()}/naive-program-test`;
const problem = JSON.stringify({ id: "problem", statement: "Parents stop training" });

/** Two activities: A2 reads what A1 writes, as in the TLC model. */
const program = process(e1_1_1, {
  maxTries: 2,
  activities: {
    "1.1.1.1": activity({
      title: "Identify competitors",
      entry: has("strategy/problem"),
      exit: judged("1.1.1.1.N2", "cited"),
      tasks: {
        "1.1.1.1.N1": task.worker.generate({ title: "draft", reads: ["strategy/problem"], writes: "purpose/competitor", schema: "competitor.schema.json", prompt: { id: "draft", text: "DRAFT competitors." } }),
        "1.1.1.1.N2": task.worker.judge({ title: "judge", judges: "purpose/competitor", question: { id: "cited", text: "CITED?" }, answers: ["cited", "uncited"] }),
      },
    }),
    "1.1.1.2": activity({
      title: "Analyze competition",
      entry: met("1.1.1.1"),
      exit: every("purpose/competitor", "has an offering", (r) => r.value.offering ? null : "no offering"),
      tasks: {},
    }),
  },
});

/** A door that writes each record to its route's folder in the in-memory store, and remembers every call. */
const door = (calls: RouterArgs[]) => (args: RouterArgs) => Effect.gen(function* () {
  calls.push(args);
  const id = args.route.split("/").at(-1);
  yield* (yield* VentureFs).writeText(`${DIR}/competitors/${id}.json`, JSON.stringify(args.input));
  return { ok: true };
});

/** A model that answers draft and judge prompts from two lists, repeating the last. */
const model = (drafts: string[], verdicts: string[]) => {
  let d = 0, v = 0;
  return ModelFake((ask) => {
    const said = ask.messages[0]?.content ?? "";
    if (said.startsWith("DRAFT")) return { text: drafts[Math.min(d++, drafts.length - 1)] ?? "[]", calls: [], usage: null, model: "fake" };
    if (said.startsWith("CITED")) return { text: verdicts[Math.min(v++, verdicts.length - 1)] ?? "cited", calls: [], usage: null, model: "fake" };
    return "unexpected prompt";
  });
};

const good = JSON.stringify([{ id: "acme", name: "Acme", offering: "An app" }]);

const run = async (files: Record<string, string>, drafts: string[], verdicts: string[], answer?: "end" | "retry") => {
  const calls: RouterArgs[] = [];
  useRouter(door(calls));
  const rt = ManagedRuntime.make(programLayer(program, DIR, { fs: MemoryFs(files), model: model(drafts, verdicts) }, layerMemory));
  try {
    const first: RunTrace = await rt.runPromise(runProgram(program, DIR));
    const second = answer && first.waitsOn ? await rt.runPromise(runProgram(program, DIR, { answer: { run: first.run!, wait: first.waitsOn, answer } })) : null;
    return { first, second, calls };
  } finally { await rt.dispose(); }
};

test("no activity opens before the records it reads exist (NeverOpenWithoutInputs)", async () => {
  // The business is held in memory, and the facts of every program are in the package on disk.
  await Effect.runPromise(readProgramFacts().pipe(Effect.provideService(VentureFs, nodeFs)));
  const { first, calls } = await run({}, [good], ["cited"]);
  assert.equal(first.outcome, "waiting");
  const asks = first.lines.findLast((l) => l.wait === first.waitsOn)?.question;
  assert.ok(asks?.kind === "lacks", "a person is asked for what is missing");
  assert.deepEqual(asks.records.map((r) => r.place).toSorted(), ["strategy/problem"]);
  assert.deepEqual(calls.map((c) => c.route.split("/").slice(0, -1).join("/")), ["operations/requests"], "the only write is the request itself");
});

test("an unmet activity goes back to its tasks with the reason, then meets, and the next one opens (UnmetCanRetry)", async () => {
  const { first, calls } = await run({ [`${DIR}/strategy/problem.json`]: problem }, [good], ["uncited", "cited"]);
  assert.equal(first.outcome, "done");
  const states = first.lines.filter((l) => l.state).map((l) => `${l.activity} ${l.state}`);
  assert.deepEqual(states, ["1.1.1.1 open", "1.1.1.1 unmet", "1.1.1.1 open", "1.1.1.1 met", "1.1.1.2 open", "1.1.1.2 met"]);
  assert.match(first.lines.find((l) => l.state === "open" && l.note.startsWith("back"))?.note ?? "", /1\.1\.1\.1\.N2: acme is uncited/);
  assert.equal(calls.length, 2);
  assert.equal(calls[0]?.route, "purpose/competitor/acme");
  assert.match(calls[0]?.provenance?.agent?.session ?? "", /^run:[0-9a-f-]{36}\/1\.1\.1\.1\.N1$/);
  assert.match(calls[0]?.provenance?.derived_from?.[0] ?? "", /^strategy\/problem@[0-9a-f]{12}$/);
});

test("a draft that fails its schema is refused and asked for again, and only the valid one is written", async () => {
  const { first, calls } = await run({ [`${DIR}/strategy/problem.json`]: problem }, [JSON.stringify([{ id: "acme" }]), good], ["cited"]);
  assert.equal(first.outcome, "done");
  assert.ok(first.lines.some((l) => l.op === "validate" && l.note.startsWith("refused: draft 1")));
  assert.equal(calls.length, 1);
});

test("the model is shown the shape its record has to have, with what that shape refers to, and not only the schema's name", async () => {
  const asked: string[] = [];
  useRouter(door([]));
  const seen = ModelFake((ask) => { const said = ask.messages[0]?.content ?? ""; asked.push(said); return { text: said.startsWith("DRAFT") ? good : "cited", calls: [], usage: null, model: "fake" }; });
  const rt = ManagedRuntime.make(programLayer(program, DIR, { fs: MemoryFs({ [`${DIR}/strategy/problem.json`]: problem }), model: seen }, layerMemory));
  try { await rt.runPromise(runProgram(program, DIR)); } finally { await rt.dispose(); }
  assert.match(asked[0]!, /Its published price, as stated on the page read/, "a field and what it means");
  assert.match(asked[0]!, /signal\.schema\.json#\/\$defs\/address":\{/, "what it refers to in another schema");
});

test("a hash the model writes on a page is not kept, because only code that read the page knows it", async () => {
  const forged = JSON.stringify([{ id: "acme", name: "Acme", offering: "An app", sources: [{ url: "https://acme.example.com", read: "2026-01-01", sha256: "a".repeat(64), fetched: "2026-01-01" }] }]);
  const { calls } = await run({ [`${DIR}/strategy/problem.json`]: problem }, [forged], ["cited"]);
  assert.deepEqual((calls[0]?.input as { sources?: unknown }).sources, [{ url: "https://acme.example.com", read: "2026-01-01" }]);
});

test("a model that keeps getting one record wrong loses that record and no other, and a person is told in words", async () => {
  const mixed = JSON.stringify([...JSON.parse(good) as unknown[], { id: "Not An Id", name: "Broken" }]);
  const { first, calls } = await run({ [`${DIR}/strategy/problem.json`]: problem }, [mixed], ["cited"]);
  assert.equal(first.outcome, "done", first.why);
  assert.deepEqual(calls.map((x) => x.route), ["purpose/competitor/acme"]);
  assert.equal(first.lines.filter((l) => l.op === "validate" && l.note.startsWith("refused: draft 2")).length, 3, "the model is asked again before a record is left out");
  assert.match(first.lowered?.join() ?? "", /1 of the 2 records the model wrote was left out: draft 2: id: "Not An Id" is not written the way this record needs it/);
});

test("once tries are used up the run waits on a person, and a person's end ends it", async () => {
  const { first, second, calls } = await run({ [`${DIR}/strategy/problem.json`]: problem }, [good], ["uncited"], "end");
  assert.equal(first.outcome, "waiting");
  assert.match(first.why, /waiting on a person at 1\.1\.1\.1/);
  assert.equal(first.waitsOn, "end-or-retry/1.1.1.1/1");
  assert.equal(second?.outcome, "ended");
  assert.equal(calls.length, 2, "the replay answers the finished writes from the journal and writes nothing twice");
});

// docs/master/D4-durability-cluster-and-workers/models/durable-run/DurableRun.tla. On the durable engine, each process that picks the run up is a new
// runtime over the same SQLite journal, as a new process is.
test("a run waits on a person across processes, asks no model twice, and each wait is answered once (DurableRun)", async () => {
  const dir = mkdtempSync(`${tmpdir()}/naive-durable-run-`);
  mkdirSync(`${dir}/strategy`, { recursive: true });
  writeFileSync(`${dir}/strategy/problem.json`, problem);
  const once = process(e1_1_1, { maxTries: 1, activities: { "1.1.1.1": program.activities["1.1.1.1"]! } });
  let asks = 0;
  const counting = ModelFake((ask) => {
    asks++;
    const said = ask.messages[0]?.content ?? "";
    return { text: said.startsWith("DRAFT") ? good : "uncited", calls: [], usage: null, model: "fake" };
  });
  useRouter((args) => Effect.sync(() => {
    mkdirSync(`${dir}/competitors`, { recursive: true });
    writeFileSync(`${dir}/competitors/${args.route.split("/").at(-1)}.json`, JSON.stringify(args.input));
    return { ok: true };
  }));
  const inProcess = async (opts: Parameters<typeof runProgram>[2] = {}) => {
    const rt = ManagedRuntime.make(programLayer(once, dir, { model: counting }));
    try { return await rt.runPromise(runProgram(once, dir, opts)); } finally { await rt.dispose(); }
  };

  const first = await inProcess();
  assert.equal(first.outcome, "waiting");
  assert.equal(first.waitsOn, "end-or-retry/1.1.1.1/1");
  assert.equal(asks, 2, "one draft and one verdict");

  const again = await inProcess();
  assert.equal(again.waitsOn, "end-or-retry/1.1.1.1/1", "a later process finds the run waiting where it was");
  assert.equal(asks, 2, "the replay answers from the journal and asks no model");

  // TLC's onewait bug path: a second time the tries run out, the run waits on a person again.
  const retried = await inProcess({ answer: { run: again.run!, wait: "end-or-retry/1.1.1.1/1", answer: "retry" } });
  assert.equal(retried.outcome, "waiting");
  assert.equal(retried.waitsOn, "end-or-retry/1.1.1.1/2");
  assert.equal(asks, 4, "one more try, then the person is asked again");

  const ended = await inProcess({ answer: { run: retried.run!, wait: "end-or-retry/1.1.1.1/2", answer: "end" } });
  assert.equal(ended.outcome, "ended");
  assert.equal(asks, 4);

  await assert.rejects(inProcess({ answer: { run: retried.run!, wait: "end-or-retry/1.1.1.1/2", answer: "end" } }), /is not open, so the answer/, "the same answer sent again settles nothing");
  const next = await inProcess();
  await assert.rejects(inProcess({ answer: { run: retried.run!, wait: "end-or-retry/1.1.1.1/1", answer: "retry" } }), /is not open/, "an old run's answer never reaches a new run");
  await assert.rejects(inProcess({ answer: { run: next.run!, wait: "end-or-retry/1.1.1.1/2", answer: "retry" } }), /waits on end-or-retry\/1\.1\.1\.1\/1 and not on/, "nobody answers before they are asked");
  assert.equal(next.waitsOn, "end-or-retry/1.1.1.1/1", "an ended run is closed, so the next request starts a new run");
  assert.equal(asks, 6);
});

// A run is pinned to its program version (B1 R5, B15 8.1, RunVersion.tla rv-nopin). Build spec b1-run-pin, tests 6 to 8.
const v1 = process(e1_1_1, { maxTries: 1, activities: { "1.1.1.1": program.activities["1.1.1.1"]! } });
const v2 = process(e1_1_1, { maxTries: 1, activities: { "1.1.1.1": activity({ ...program.activities["1.1.1.1"]!, tasks: {
  ...program.activities["1.1.1.1"]!.tasks,
  "1.1.1.1.N2": task.worker.judge({ title: "judge", judges: "purpose/competitor", question: { id: "cited", text: "CITED, WITH A SOURCE?" }, answers: ["cited", "uncited"] }),
} }) } });
const pinnedDir = () => {
  const dir = mkdtempSync(`${tmpdir()}/naive-run-pin-`);
  mkdirSync(`${dir}/strategy`, { recursive: true });
  writeFileSync(`${dir}/strategy/problem.json`, problem);
  useRouter((args) => Effect.sync(() => {
    mkdirSync(`${dir}/competitors`, { recursive: true });
    writeFileSync(`${dir}/competitors/${args.route.split("/").at(-1)}.json`, JSON.stringify(args.input));
    return { ok: true };
  }));
  return dir;
};
const uncited = ModelFake((ask) => ({ text: (ask.messages[0]?.content ?? "").startsWith("DRAFT") ? good : "uncited", calls: [], usage: null, model: "fake" }));
const runOn = async (p: typeof v1, dir: string, opts: Parameters<typeof runProgram>[2] = {}) => {
  const rt = ManagedRuntime.make(programLayer(p, dir, { model: uncited }));
  try { return await rt.runPromise(runProgram(p, dir, opts)); } finally { await rt.dispose(); }
};

test("pin 6: a run on v1 waits; after v2 ships its resume is refused, and it stays waiting on v1 (rv-nopin)", async () => {
  const dir = pinnedDir();
  const first = await runOn(v1, dir);
  assert.equal(first.outcome, "waiting");
  assert.equal(first.version, versionOf(v1));
  const resumed = await runOn(v2, dir, { answer: { run: first.run!, wait: "end-or-retry/1.1.1.1/1", answer: "retry" } });
  assert.equal(resumed.outcome, "waiting");
  assert.equal(resumed.version, versionOf(v1), "the run keeps the version it started on");
  assert.match(resumed.why, /pinned to/);
});
test("pin 7: a run started on v2 runs under v2", async () => {
  const dir = pinnedDir();
  const r = await runOn(v2, dir);
  assert.equal(r.version, versionOf(v2));
  assert.equal(r.waitsOn, "end-or-retry/1.1.1.1/1");
});
test("pin 8: the version changes with a prompt and with nothing else", () => {
  assert.notEqual(versionOf(v1), versionOf(v2));
  assert.equal(versionOf(v1), versionOf(process(e1_1_1, { maxTries: 1, activities: { "1.1.1.1": program.activities["1.1.1.1"]! } })));
});

test("a rule finds this program's own last finished run, because it is given the key the run log uses", async () => {
  const last = task.code.rule("last", { element: "1.1.1.1", from: "test", step: "last", kind: "body", run: (ctx) => Effect.map(lastFinished(ctx), (at) => ({ ok: true, why: `last finished ${at}` })) });
  const p = process(e1_1_1, { activities: { "1.1.1.1": activity({ title: "Read the log", entry: has("strategy/problem"), exit: every("strategy/problem", "exists", () => null), tasks: { "1.1.1.1.N1": last } }) } });
  const log = JSON.stringify({ workflow: programKey(p), run: "r0", outcome: "done", at: "2026-12-01T00:00:00Z" });
  const rt = ManagedRuntime.make(programLayer(p, DIR, { fs: MemoryFs({ [`${DIR}/strategy/problem.json`]: problem, [`${DIR}/.naive/workflow-runs.jsonl`]: `${log}\n` }) }, layerMemory));
  try {
    const t = await rt.runPromise(runProgram(p, DIR));
    assert.equal(t.outcome, "done");
    assert.ok(t.lines.some((l) => l.note.includes("last finished 2026-12-01T00:00:00Z")), JSON.stringify(t.lines));
  } finally { await rt.dispose(); }
});
