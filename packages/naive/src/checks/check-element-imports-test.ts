// Tests check-element-imports' rules on copies: today's modules pass, and each broken copy fails naming its rule (EE-483).
import { runSync } from "../core/effect/run.ts";
import { nodeFs, VentureFs } from "../core/effect/fs.ts";
import { elementModules } from "./element-modules.ts";
import { Effect } from "effect";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { crossCounts, elementOf, importFindings, importProblems, levelOf, parentFile, type Baseline, type Source } from "./check-element-imports.ts";

const root = new URL("../../../..", import.meta.url).pathname;
const fns = `${root}packages/naive/src/functions`;
const sources: readonly Source[] = runSync(elementModules(fns).pipe(Effect.provideService(VentureFs, nodeFs))).filter((m) => m.home === "pcf");
const baseline = JSON.parse(readFileSync(`${root}packages/naive/src/checks/element-imports.json`, "utf8")) as Baseline;
const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => { try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); } };
const one = (file: string, text: string, fn = "service-delivery"): Source[] => [{ fn, file, text }];
const rules = (s: Source[]) => importFindings(s).map((f) => f.rule);

test("a module's element, level and parent module come from its name", () => {
  assert.equal(elementOf("p5-1-1.ts"), "5.1.1"); assert.equal(levelOf("5.0"), 1); assert.equal(levelOf("5.1"), 2); assert.equal(levelOf("5.1.1"), 3);
  assert.equal(parentFile("5.0"), null); assert.equal(parentFile("5.1"), "p5-0.ts"); assert.equal(parentFile("5.1.1"), "p5-1.ts");
});
test("today's element modules pass", () => assert.deepEqual(importProblems(importFindings(sources), baseline), []));
test("the baseline holds today's counts exactly, so it cannot hide a new one", () => assert.deepEqual(crossCounts(importFindings(sources)), baseline.cross_function));
test("a handle of its own function passes", () => assert.deepEqual(rules(one("p5-1-1.ts", 'import { E5_1, E5_4_2 } from "./handles.ts";')), []));
test("a record type module, the metamodel and the record type helpers pass", () => assert.deepEqual(rules(one("p5-1-1.ts", 'import { hole, type Element } from "../../metamodel/element.ts";\nimport { owed } from "../../../records/record-type.ts";\nimport { ServiceLevel } from "../../../records/types/service-level.record.ts";')), []));
test("another function's handle below level 1 is counted, one per name", () => assert.deepEqual(rules(one("p5-1-1.ts", 'import { E8_6_1, E8_6_2 } from "../../it/pcf/handles.ts";')), ["cross-function", "cross-function"]));
test("another function's handle in the level 1 module passes", () => assert.deepEqual(rules(one("p5-0.ts", 'import { E8 } from "../../it/pcf/handles.ts";')), []));
test("one more cross-function name than the baseline fails", () => {
  const more = [...sources, ...one("p5-1-1.ts", 'import { E8_6_1 } from "../../it/pcf/handles.ts";')];
  assert.ok(importProblems(importFindings(more), baseline).some((p) => /^service-delivery: \d+ names .* more than the baseline/.test(p)));
});
test("the parent's full module passes", () => assert.deepEqual(rules(one("p5-1-1.ts", 'import { e5_1 } from "./p5-1.ts";')), []));
test("a sibling's full module fails, and no list can hold it", () => {
  const f = importFindings(one("p5-1-1.ts", 'import { e5_4_2 } from "./p5-4-2.ts";'));
  assert.deepEqual(f.map((x) => x.rule), ["full-import"]);
  assert.ok(importProblems(f, { says: "", cross_function: { "service-delivery": 9999 } }).length === 1);
});
test("what an element hands down is read by the elements inside it, and by no other", () => {
  assert.deepEqual(rules(one("p1-1-4-1.ts", 'import { fromParent } from "./p1-1.from-parent.ts";')), []);
  assert.deepEqual(rules(one("p1-2-1.ts", 'import { fromParent } from "./p1-1.from-parent.ts";')), ["full-import"]);
});
test("a child's full module fails", () => assert.deepEqual(rules(one("p5-1.ts", 'import { e5_1_1 } from "./p5-1-1.ts";')), ["full-import"]));
test("another function's full module fails", () => assert.deepEqual(rules(one("p5-1-1.ts", 'import { e8_6_1 } from "../../it/pcf/p8-6-1.ts";')), ["not-allowed"]));
test("anything else fails", () => assert.deepEqual(rules(one("p5-1-1.ts", 'import { readFileSync } from "node:fs";')), ["not-allowed"]));
test("the function's contract module passes only in the level 1 module", () => {
  assert.deepEqual(rules(one("p1-0.ts", 'import { X } from "../level-1-contract.ts";', "strategy")), []);
  assert.deepEqual(rules(one("p1-1.ts", 'import { X } from "../level-1-contract.ts";', "strategy")), ["not-allowed"]);
});

const failed = results.filter(([, ok]) => !ok);
for (const [name, ok] of results) console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
if (failed.length) process.exit(1);
console.log("all passed");
