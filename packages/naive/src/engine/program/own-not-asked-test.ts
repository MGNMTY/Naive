// A guard may look only at the records its own process writes (`ofOwn` in ./program.ts). What one of those lacks is the
// process's own to write, so nobody is asked for it. Nor is anybody asked for a part a later step says it sets, or for one
// more record while a new one waits for a yes (docs/master/B8-inputs-import-fail-request/what-a-run-lacks.md, EE-651).
// The runner, the door and the folder are the real ones. The process is made up, asks no model, and the test plays the person.
//   node packages/naive/src/engine/program/own-not-asked-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { Request } from "../../records/types/request.record.ts";
import { Requirement } from "../../records/types/requirement.record.ts";
import { create, modify, own, placeOf } from "./acts.ts";
import { activity, every, ofOwn, process as program, task, type Facts, type Guard, type Program } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
const SRC = new URL("../../", import.meta.url).pathname;
await import(join(SRC, "router/router.ts"));

type Value = Readonly<Record<string, unknown>>;
const REQUIREMENTS = placeOf(Requirement), REQUESTS = placeOf(Request);
const values = (f: Facts, place: string): readonly Value[] => (f.records.get(place) ?? []).map((r) => r.value);
const guard = (says: string, reads: readonly string[], holds: Guard["holds"]): Guard => ({ says, reads, holds });

const owned = guard("a requirement has an owner, and says by which phase it must hold", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).some((r) => Boolean(r["owner"]) && r["must_hold_by"] === "validation"));

const asksFor = (entry: Guard) => activity({ title: "Ask for boxes", entry, exit: every(REQUESTS, "is there", () => null), tasks: {
  "1.1.1.1.N1": task.code.compute({ title: "Write the request", act: create(Request), reads: [Requirement], compute: () => [{ id: "ask-1", value: { id: "ask-1", wants: "boxes", about: "TEST ONLY", from: "1.1.1.1", status: "requested" } }] }),
} });
/** The first process Naive ships, by its number, so the command shows its questions, with an entry made up for the test. */
const waitingOn = (entry: Guard, more: Program["activities"] = {}): Program => program({ id: "1.1.1", level: 3 }, { maxTries: 1, activities: { "1.1.1.1": asksFor(entry), ...more } });

const business = (p: Program) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-own-not-asked-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put("people/people.json", { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: "Test Person", role: "founder" }], updated: "2026-12-26" });
  const has = (id: string, v: Value = {}): void => put(`${REQUIREMENTS}/${id}.json`, { id, statement: `TEST requirement ${id}`, derives_from: ["goal-1"], ...v });
  const run = async (opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(p, dir, {}));
    try { return await rt.runPromise(runProgram(p, dir, opts)); } finally { await rt.dispose(); }
  };
  /** A new requirement a program wrote, waiting for a person's yes. */
  const waits = (id: string, v: Value): void => put(`_drafts/${REQUIREMENTS.replaceAll("/", "__")}__${id}.json.draft`, { id, statement: `TEST requirement ${id}`, derives_from: ["goal-1"], ...v });
  return { has, waits, run };
};
const notes = (t: RunTrace): string => `${t.why}\n${t.lines.map((l) => `${l.activity} ${l.note}`).join("\n")}`;
/** The records the open question about something missing names. */
const asked = (t: RunTrace) => { const q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question; return q?.kind === "lacks" ? q.records : []; };

test("a person is asked for the part that a record lacks", async () => {
  const b = business(waitingOn(owned));
  b.has("r-1");
  const t = await b.run();
  assert.deepEqual(asked(t).map((r) => r.there), ["r-1"], notes(t));
});

test("nobody is asked for what a record of the process's own lacks", async () => {
  const b = business(waitingOn(ofOwn("1.1.1", owned, own(Requirement, ["r-"]))));
  b.has("r-1");
  const t = await b.run();
  assert.notEqual(t.outcome, "done", notes(t));
  assert.deepEqual(asked(t), [], notes(t));
});

test("nobody is asked for the part that a later step a model answers says it sets", async () => {
  const later = activity({ title: "Say who owns it", entry: guard("never yet", [REQUIREMENTS], () => false), exit: every(REQUIREMENTS, "is there", () => null), tasks: {
    "1.1.1.2.N1": task.worker.generate({ title: "Name the owner", reads: [REQUIREMENTS], writes: REQUIREMENTS, schema: "requirement", prompt: { id: "test/owner", text: "TEST ONLY" }, owns: ["owner"] }),
  } });
  const b = business(waitingOn(owned, { "1.1.1.2": later }));
  b.has("r-1");
  const t = await b.run();
  assert.deepEqual(asked(t).flatMap((r) => (r.checks ?? []).map((c) => c.field)), ["must_hold_by"], notes(t));
});

test("nobody is asked for the part that a later question says it puts in the record when a person says yes to another", async () => {
  const later = activity({ title: "Agree to the boxes", entry: guard("never yet", [REQUIREMENTS], () => false), exit: every(REQUESTS, "is there", () => null), tasks: {
    "1.1.1.2.N1": task.person({ title: "Say yes", act: modify(Request, ["status"]), reads: [Request], asks: { id: "boxes", text: "Buy these boxes?" }, confirm: { status: "approved" }, puts: [{ act: modify(Requirement, ["owner"]), records: () => [] }] }),
  } });
  const b = business(waitingOn(owned, { "1.1.1.2": later }));
  b.has("r-1");
  const t = await b.run();
  assert.deepEqual(asked(t).flatMap((r) => (r.checks ?? []).map((c) => c.field)), ["must_hold_by"], notes(t));
});

test("nobody is asked for one more record while a new one waits for a person's yes", async () => {
  const two = guard("two requirements have an owner", [REQUIREMENTS], (f) => values(f, REQUIREMENTS).filter((r) => Boolean(r["owner"])).length > 1);
  const b = business(waitingOn(two));
  b.has("r-1", { owner: "test-person" });
  const before = await b.run();
  assert.deepEqual(asked(before).map((r) => r.there), [null], notes(before));
  const c = business(waitingOn(two));
  c.has("r-1", { owner: "test-person" });
  c.waits("r-2", { owner: "test-person" });
  const t = await c.run();
  assert.deepEqual(asked(t), [], notes(t));
});
