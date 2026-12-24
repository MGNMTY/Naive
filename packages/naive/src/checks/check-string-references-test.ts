// Tests check-string-references' counts on copies: today's code matches the baseline, and one more string of each kind fails (EE-483).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { homeOf, KINDS, stringProblems, stringReferences, type Baseline, type DataModel, type Source } from "./check-string-references.ts";

const root = new URL("../../../..", import.meta.url).pathname;
const fns = `${root}packages/naive/src/functions`;
const sources: Source[] = readdirSync(fns, { recursive: true, encoding: "utf8" }).flatMap((file) => {
  const home = homeOf(file);
  return home ? [{ home, file, text: readFileSync(`${fns}/${file}`, "utf8") }] : [];
});
const model = JSON.parse(readFileSync(`${root}packages/naive/src/records/data-model.json`, "utf8")) as DataModel;
const baseline = JSON.parse(readFileSync(`${root}packages/naive/src/checks/string-references.json`, "utf8")) as Baseline;
const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => { try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); } };
const none: DataModel = { records: [] };
const count = (home: Source["home"], text: string, m: DataModel = none) => stringReferences([{ home, file: "x", text }], m);

test("it reads every program and every element module, wherever its folder is", () => {
  assert.ok(sources.filter((s) => s.home === "programs").length > 300, "the programs");
  assert.ok(sources.filter((s) => s.home === "pcf").length > 300, "the element modules");
  assert.equal(homeOf("strategy/1.1-a/1.1.1-b/program.ts"), "programs");
  assert.equal(homeOf("strategy/1.1-a/1.1.1-b/program-test.ts"), null);
  assert.equal(homeOf("strategy/programs.ts"), null);
});
test("today's code is not past the baseline", () => assert.deepEqual(stringProblems(stringReferences(sources, model), baseline), []));
test("the baseline holds today's counts exactly, so it cannot hide a new one", () => assert.deepEqual(stringReferences(sources, model), baseline.counts));
test("a program's writes count one per string, over several lines too", () => {
  assert.equal(count("programs", `  writes: ["assets/leases/[id]", "decisions/*"],\n`)["program-writes"], 2);
  assert.equal(count("programs", `  writes: [\n    "a/[id]",\n    "b/[id]",\n    "c/*",\n  ],\n`)["program-writes"], 3);
});
test("a program's writes that are imported handles count none", () => assert.equal(count("programs", `  writes: [Lease, AssetRegister, Decision],\n`)["program-writes"], 0));
test("a program's requires count one per string", () => assert.equal(count("programs", `  requires: { meetings: ["assets/10.1.1", "assets/10.1.2"] },\n`)["program-requires"], 2));
test("a program's requires by handle count none", () => assert.equal(count("programs", `  requires: { meetings: [E10_1_1] },\n`)["program-requires"], 0));
test("a title in a program is words a person reads and counts none", () => assert.deepEqual(Object.values(count("programs", `  title: "Manage facilities operations",\n`)), [0, 0, 0, 0, 0]));
test("a string role and a string ref in an element module count; an imported one does not", () => {
  const c = count("pcf", `mechanisms: [{"role":"the planner","place":"x"}], controls: [{ ref: "policy", source: Policy }], trigger: { kind: "event", ref: E5_1 }, also: { role: Planner }`);
  assert.equal(c["element-role"], 1); assert.equal(c["element-ref"], 1);
});
test("a record field that points at another record counts until a check resolves it", () => {
  const m: DataModel = { records: [{ id: "lease", refs: [{ field: "asset_id", to: "asset" }, { field: "owner", to: "person-pointer", checked_by: "check-ventures.ts" }] }] };
  assert.equal(stringReferences([], m)["record-field"], 1);
});
for (const k of KINDS) test(`one more ${k} than the baseline fails and names the kind`, () => {
  const p = stringProblems({ ...baseline.counts, [k]: baseline.counts[k] + 1 }, baseline);
  assert.equal(p.length, 1); assert.ok(p[0]?.startsWith(`${k}: `));
});
test("one fewer of every kind passes", () => assert.deepEqual(stringProblems(Object.fromEntries(KINDS.map((k) => [k, baseline.counts[k] - 1])) as Baseline["counts"], baseline), []));

for (const [name, ok] of results) console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
if (results.some(([, ok]) => !ok)) process.exit(1);
