// Several new records left to a person in one question (EE-582, ./ask-first.ts), on the real runner, the real door and a
// folder. The person is played by the test.
//   node packages/naive/src/engine/program/ask-first-several-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { ManagedRuntime } from "effect";
import { ventureFile } from "../../core/venture-paths.ts";
import { Project } from "../../records/types/project.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { create, placeOf } from "./acts.ts";
import { faultOf, leaving, without } from "./ask-first.ts";
import { activity, every, has, process as program, task } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const PROJECTS = placeOf(Project), SUPPLIERS = placeOf(Supplier);
/** One project for each supplier, worked out beside the projects there are, so each write changes what the others were worked out from. */
const p = program({ id: "13.2.3", level: 3 }, { maxTries: 1, activities: { "13.2.3.1": activity({
  title: "Set up projects", entry: has(SUPPLIERS), exit: every(PROJECTS, "has a sponsor", (r) => (r.value["sponsor"] ? null : "has none")),
  tasks: {
    "13.2.3.1.N1": leaving(task.code.compute({ title: "Set them up", act: create(Project), reads: [Supplier], mayRead: [Project], compute: (f) => (f.records.get(SUPPLIERS) ?? []).map((s) => ({ id: s.id, value: { id: s.id, name: `TEST ${s.id}`, purpose: `TEST ONLY: ${String(s.value["name"])}` } })) }), ["sponsor"]),
    "13.2.3.1.N2": task.person({ title: "Say who answers for each", act: create(Project), reads: [], asks: { id: "sponsor", text: "Who answers for each?" }, fill: ["sponsor"], confirm: {} }),
  },
}) } });

const business = (suppliers: readonly string[]) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-ask-several-"));
  const put = (rel: string, v: unknown) => { const at = ventureFile(dir, rel); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, JSON.stringify(v)); };
  const supplier = (id: string, name = id) => put(`${SUPPLIERS}/${id}.json`, { id, name, status: "approved" });
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, finance: true } });
  for (const id of suppliers) supplier(id);
  const once = async (opts: Parameters<typeof runProgram>[2] = {}): Promise<RunTrace> => { const rt = ManagedRuntime.make(programLayer(p, dir)); try { return await rt.runPromise(runProgram(p, dir, opts)); } finally { await rt.dispose(); } };
  return {
    supplier, run: () => once(),
    says: (t: RunTrace, records: Readonly<Record<string, Said>>) => once({ answer: { answer: "confirm", run: t.run!, wait: String(t.waitsOn), by: "ana", records } }),
    projects: () => { const at = ventureFile(dir, PROJECTS); return existsSync(at) ? readdirSync(at).toSorted().map((f) => { const v = JSON.parse(readFileSync(join(at, f), "utf8")); return `${v.id}: ${v.sponsor}, ${v.purpose}`; }) : []; },
  };
};
const asked = (t: RunTrace): readonly string[] => { const q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question; return q?.kind === "confirm" ? q.records.map((r) => `${r.id}${r.back ? " again" : ""}`) : [`not asked: ${t.outcome} ${t.waitsOn ?? ""}`]; };
const yes = (sponsor: string): Said => ({ answer: "confirm", fill: { sponsor } });

test("one answer speaks for the records it names, and a record written beside another makes neither old", async () => {
  const b = business(["a", "b", "c"]), t = await b.run();
  assert.deepEqual(asked(t), ["a", "b", "c"]);
  const rest = await b.says(t, { a: yes("ana"), b: { answer: "reject" } });
  assert.deepEqual([asked(rest), b.projects()], [["c"], ["a: ana, TEST ONLY: a"]]);
  const end = await b.says(rest, { c: yes("ben") });
  assert.equal(end.outcome, "done");
  assert.deepEqual(b.projects(), ["a: ana, TEST ONLY: a", "c: ben, TEST ONLY: c"]);
});

test("what comes new when it is worked out again is asked about too, and a no before it still stands", async () => {
  const b = business(["a", "b"]), t = await b.run();
  b.supplier("a", "other"); b.supplier("d");
  const again = await b.says(t, { a: yes("ana"), b: { answer: "reject" } });
  assert.deepEqual([asked(again), b.projects()], [["a again", "d"], []]);
  await b.says(again, { a: { answer: "confirm" }, d: yes("ben") });
  assert.deepEqual(b.projects(), ["a: ana, TEST ONLY: other", "d: ben, TEST ONLY: d"]);
});

test("a record with a fault of its own is refused, and only the fields left to a person may be missing", () => {
  const good = { id: "a", name: "A", purpose: "P" };
  assert.equal(faultOf(Project.schema, good, ["sponsor"]), null);
  assert.match(String(faultOf(Project.schema, { id: "a", name: "A" }, ["sponsor"])), /purpose/);
  assert.match(String(faultOf(Project.schema, { ...good, name: 7 }, ["sponsor"])), /name/);
  assert.deepEqual(without({ ...good, sponsor: "made up" }, ["sponsor"]), good);
});
