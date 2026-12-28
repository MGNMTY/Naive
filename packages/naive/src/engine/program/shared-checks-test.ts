// Two processes that lack one record and check different things in it get one question that asks for both (EE-544 with
// RL-15, docs/master/B8-inputs-import-fail-request/what-a-run-lacks.md). The runner, the door, the folder and the command
// that shows a question are the real ones. Both processes are made up for the test, ask no model, and the test plays the
// person.
//   node packages/naive/src/engine/program/shared-checks-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { Request } from "../../records/types/request.record.ts";
import { Requirement } from "../../records/types/requirement.record.ts";
import { create, placeOf } from "./acts.ts";
import { bothCheck } from "./looked-at.ts";
import { activity, every, process as program, task, type Facts, type Guard, type Program } from "./program.ts";
import { programLayer, runProgram, type RunTrace } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
const SRC = new URL("../../", import.meta.url).pathname;
await import(join(SRC, "router/router.ts"));

type Value = Readonly<Record<string, unknown>>;
const REQUIREMENTS = placeOf(Requirement), REQUESTS = placeOf(Request);
const some = (says: string, ok: (r: Value) => boolean): Guard => ({ says, reads: [REQUIREMENTS], holds: (f: Facts) => (f.records.get(REQUIREMENTS) ?? []).some((r) => ok(r.value)) });
const binds = some("a requirement that binds the assets function is on record", (r) => Array.isArray(r["constrains"]) && r["constrains"].includes("assets"));
const state = (is: string): Guard => some(`a requirement is ${is}`, (r) => r["status"] === is);
const by = (phase: string): Guard => some(`a requirement has to hold by ${phase}`, (r) => r["must_hold_by"] === phase);

const waitingOn = (id: "1.1.1" | "1.1.4", entry: Guard): Program => program({ id, level: 3 }, { maxTries: 1, activities: {
  [`${id}.1`]: activity({ title: `Work of ${id}`, entry, exit: every(REQUESTS, "is there", () => null), tasks: {
    [`${id}.1.N1`]: task.code.compute({ title: "Write the request", act: create(Request), reads: [Requirement], compute: () => [{ id: `ask-${id.replaceAll(".", "-")}`, value: { id: `ask-${id.replaceAll(".", "-")}`, wants: "boxes", about: "TEST ONLY", from: `${id}.1`, status: "requested" } }] }),
  } }),
} });

const business = (first: Guard, second: Guard) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-shared-checks-")), of = { "1.1.1": waitingOn("1.1.1", first), "1.1.4": waitingOn("1.1.4", second) };
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put("people/people.json", { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: "Test Person", role: "founder" }], updated: "2026-12-27" });
  const run = async (id: keyof typeof of, opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => {
    const rt = ManagedRuntime.make(programLayer(of[id], dir, {}));
    try { return await rt.runPromise(runProgram(of[id], dir, opts)); } finally { await rt.dispose(); }
  };
  const says = (id: keyof typeof of, t: RunTrace, fill: Value) => run(id, { answer: { run: t.run!, wait: String(t.waitsOn), answer: "confirm", by: "Test Person", records: { [REQUIREMENTS]: { answer: "confirm", fill } } } });
  /** The questions about the requirement a founder reads when they type `naive process`, or `naive process <id>`. */
  const shown = (...only: string[]): readonly string[] => {
    const r = spawnSync(process.execPath, [join(SRC, "interfaces/cli/naive.ts"), "process", ...only, "--venture", dir], { encoding: "utf8" });
    return (r.stdout + r.stderr).split(/(?=^Question \w+\. )/m).filter((q) => /^Question \w+\. .*requirement is not written down yet/s.test(q));
  };
  const kept = (): readonly Value[] => readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.includes("requirement") && f.endsWith(".json") && !f.includes("requests/")).map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Value);
  return { run, says, shown, kept };
};
const TEN = { statement: "TEST requirement: a room that seats ten", derives_from: ["goal-1"] };

test("one question asks for what both processes check, and one answer sets both going", async () => {
  const b = business(binds, state("active")), first = await b.run("1.1.1");
  await b.run("1.1.4");
  const asked = b.shown();
  assert.equal(asked.length, 1, asked.join("\n"));
  for (const says of [/Work of 1\.1\.1/, /Work of 1\.1\.4/, /^ +constrains/m, /^ +status/m, /goes on once a requirement that binds the assets function is on record, and once a requirement is active/, /status has to be active/]) assert.match(asked[0]!, says);
  assert.equal((await b.says("1.1.1", first, { ...TEN, constrains: ["assets"], status: "active" })).outcome, "done");
  assert.equal(b.kept()[0]?.["status"], "active", "the first process keeps what only the second one checks");
  assert.equal((await b.run("1.1.4")).outcome, "done");
});

test("each process's own question asks for both too", async () => {
  const b = business(binds, state("active"));
  await b.run("1.1.1"); await b.run("1.1.4");
  for (const id of ["1.1.1", "1.1.4"]) {
    const own = b.shown(id);
    assert.equal(own.length, 1, id);
    assert.match(own[0]!, /^ +constrains/m); assert.match(own[0]!, /status has to be active/);
  }
});

test("two processes that no one value suits keep a question each", async () => {
  const b = business(by("validation"), by("beachhead"));
  await b.run("1.1.1"); await b.run("1.1.4");
  const asked = b.shown();
  assert.equal(asked.length, 2, asked.join("\n"));
  for (const phase of ["validation", "beachhead"]) assert.equal(asked.filter((q) => q.includes(`must_hold_by has to be ${phase}`)).length, 1);
});

test("a field both check keeps only the values both accept, and nothing is said twice", () => {
  const a = { checks: [{ field: "status", has: ["draft", "active"] }, { field: "owner" }], until: ["one", "two"] };
  assert.deepEqual(bothCheck(a, { checks: [{ field: "status", has: ["active", "met"] }], until: ["two", "three"] }), { checks: [{ field: "status", has: ["active"] }, { field: "owner" }], until: ["one", "two", "three"] });
  assert.deepEqual(bothCheck(a, { checks: [{ field: "owner", has: ["x"] }] })?.checks?.[1], { field: "owner", has: ["x"] });
  assert.equal(bothCheck(a, { checks: [{ field: "status", has: ["met"] }] }), null);
  assert.deepEqual(bothCheck({}, {}), {});
});
