// What a person is asked and what their yes may leave behind, in a program run through the real router. What must hold: the
// question says what the task tells about each record; a yes the task refuses writes nothing and is asked again with the
// reason; a yes to a record that changed underneath is checked against how things stand now, and one the task no longer
// asks about is not asked again; and what code adds to a checked draft is on the record though the model never saw it.
//   node packages/naive/src/engine/program/person-yes-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { KnowledgeArticle } from "../../records/types/knowledge-article.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { create, modify, placeOf } from "./acts.ts";
import { activity, every, has, process, task, type Facts } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

// The router is reached by path, as door-migration-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const ARTICLES = placeOf(KnowledgeArticle), REQUESTS = placeOf(Request);
const wanted = (f: Facts): boolean => (f.records.get(REQUESTS) ?? []).some((r) => r.value["status"] === "requested");
const program = process({ id: "13.5.2", level: 3 }, {
  maxTries: 1,
  activities: { "13.5.2.1": activity({ title: "Write", entry: has(REQUESTS), exit: every(ARTICLES, "is approved", (r) => (r.value["status"] === "approved" ? null : "not approved")), tasks: {
    "13.5.2.1.N1": task.worker.generate({
      title: "Write it", act: create(KnowledgeArticle), reads: [Request], mayRead: [KnowledgeArticle], fills: ["title", "issue", "resolution"], prompt: { id: "article", text: "WRITE" },
      each: (f) => (f.records.get(ARTICLES)?.length ? [] : [{ about: "how", inputs: {}, fixed: { id: "how", status: "in-review", audience: "customer" } }]),
      finish: (d) => ({ ...d, value: { ...d.value, environment: "set by code" } }),
    }),
    "13.5.2.1.N2": task.person({
      title: "Approve it", act: modify(KnowledgeArticle, ["status", "cause"]), reads: [KnowledgeArticle, Request], asks: { id: "approve", text: "May this be shown?" }, confirm: { status: "approved" }, fill: ["cause"],
      only: (_r, f) => wanted(f), shows: (r) => `It is called ${JSON.stringify(r.value["title"])}.${r.value["cause"] === "Rust" ? " You said Rust." : ""}`,
      refuses: (r, f) => !wanted(f) ? "nobody wants it any more" : String(r.value["cause"]).trim() === "" ? "it does not say why it happens" : r.value["cause"] === "Rust" ? "rust does not do that" : null,
    }),
  } }) },
});
const ask = { id: "please", wants: "knowledge-article", about: "how", from: "4.2.4", status: "requested" };
const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-yes-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(`${REQUESTS}/please.json`, ask);
  const model = ModelFake(() => ({ text: JSON.stringify([{ title: "How", issue: "It stops", resolution: "Start it", environment: "the model's guess" }]), calls: [], usage: null, model: "stand-in" }));
  const rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  return {
    put, run: () => rt.runPromise(runProgram(program, dir)), end: () => rt.dispose(),
    say: (t: RunTrace, said: Said) => rt.runPromise(runProgram(program, dir, { answer: { run: t.run!, wait: t.waitsOn!, by: "ana", ...said } })),
    article: () => (existsSync(join(dir, ARTICLES)) ? readdirSync(join(dir, ARTICLES)).map((f) => JSON.parse(readFileSync(join(dir, ARTICLES, f), "utf8")) as Record<string, unknown>)[0] : undefined),
  };
};
const question = (t: RunTrace): string => t.lines.findLast((l) => l.wait === t.waitsOn)?.note ?? "";

test("the question says what the record is, and code's own field is on a draft the model did not see it in", async () => {
  const b = business(), t = await b.run();
  assert.equal(question(t), 'May this be shown?\nhow: It is called "How".\nWaiting on a person to confirm or reject how');
  assert.equal(b.article()?.["environment"], "set by code");
  await b.end();
});

test("a yes that leaves something missing or blank writes nothing, and is asked again with the reason", async () => {
  const b = business();
  let t = await b.say(await b.run(), { answer: "confirm" });
  assert.match(question(t), /how was sent back: it still has no cause/);
  t = await b.say(t, { answer: "confirm", fill: { cause: " " } });
  assert.match(question(t), /was sent back: it does not say why it happens/);
  assert.equal(b.article()?.["status"], "in-review");
  t = await b.say(t, { answer: "confirm", fill: { cause: 7 } });
  assert.match(question(t), /was sent back: .*cause/, "a value of the wrong shape is said, and does not reach the task's own rule");
  assert.equal((await b.say(t, { answer: "confirm", fill: { cause: "Damp" } })).outcome, "done");
  assert.deepEqual([b.article()?.["status"], b.article()?.["cause"]], ["approved", "Damp"]);
  await b.end();
});

test("what a refused yes gave is kept, so the question shows it and nobody types it twice", async () => {
  const b = business(), t = await b.say(await b.run(), { answer: "confirm", fill: { cause: "Rust" } });
  assert.match(question(t), /You said Rust\./);
  assert.match(question(await b.say(t, { answer: "confirm" })), /was sent back: rust does not do that/);
  await b.end();
});

test("what a refused yes gave can be taken back, and the question is then as it was", async () => {
  const b = business(), t = await b.say(await b.run(), { answer: "confirm", fill: { cause: "Rust" } });
  const back = await b.say(t, { answer: "confirm", fill: { cause: null } });
  assert.match(question(back), /was sent back: it still has no cause/); assert.doesNotMatch(question(back), /You said Rust|gave cause/);
  assert.equal(b.article()?.["status"], "in-review");
  await b.end();
});

test("a yes is checked against how things stand when it is given, and what is no longer asked about is not asked again", async () => {
  const b = business(), t = await b.run();
  b.put(`${REQUESTS}/please.json`, { ...ask, status: "withdrawn" });
  const after = await b.say(t, { answer: "confirm", fill: { cause: "Damp" } });
  assert.equal(b.article()?.["status"], "in-review");
  assert.match(after.lines.map((l) => l.note).join("\n"), /how no longer waits for this answer/);
  assert.equal(after.waitsOn?.startsWith("confirm/"), false);
  assert.match(question(after), /1 tries did not finish this: .*not approved.*\. Waiting on a person to try again, to write it by hand, or to end the run/);
  await b.end();
});

test("what a person gave survives the record being written again, unless that field was written again too", async () => {
  const b = business(), t = await b.run(), a = b.article()!;
  b.put(`${ARTICLES}/how.json`, { ...a, title: "Why" });
  const again = await b.say(t, { answer: "confirm", fill: { cause: "Damp" } });
  assert.match(question(again), /It is called "Why"\.[^]*how was sent back: the record changed after it was asked about/);
  assert.equal((await b.say(again, { answer: "confirm" })).outcome, "done");
  assert.equal(b.article()?.["cause"], "Damp");
  await b.end();
  const c = business(), first = await c.run();
  c.put(`${ARTICLES}/how.json`, { ...c.article(), cause: "Heat" });
  const next = await c.say(first, { answer: "confirm", fill: { cause: "Damp" } });
  await c.say(next, { answer: "confirm" });
  assert.equal(c.article()?.["cause"], "Heat");
  await c.end();
});
