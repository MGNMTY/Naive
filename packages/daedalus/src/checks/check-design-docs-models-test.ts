// Breaks each rule of check-design-docs-models.ts on copies, and runs it on the repository (EE-346).
import { test } from "node:test";
import assert from "node:assert/strict";
import type { View } from "./check-design-docs-baseline.ts";
import { bugPathFindings, clauses, distinctStems, hasRuntimeView, MODEL_GATES, modelFindings, modelPinFindings, resolveName, runtimeLines, runtimeViewFindings } from "./check-design-docs-models.ts";
import { runMain } from "../../../naive/src/core/effect/run.ts";

const view = (id: string, text: string): View => ({ id, folder: `${id}-x`, file: `docs/master/${id}-x/README.md`, text });
const kindTable = "## Gap table for the `worker` kind\n\n| # | State | Answer |\n|---|---|---|\n| 1 | answered | [a](#a) |\n";
const subjects = (fs: { subject: string }[]) => fs.map((f) => f.subject);

test("runtime-view: a view with a kind's gap table needs a Runtime view heading or a No run line", () => {
  assert.deepEqual(subjects(runtimeViewFindings([view("B9", kindTable)])), ["B9"]);
  assert.deepEqual(runtimeViewFindings([view("B9", `${kindTable}\n### 4.2 Runtime view: a worker starts\n`)]), []);
  assert.deepEqual(runtimeViewFindings([view("B9", `${kindTable}\nNo run: a pure function; worked example: f(2) is 4.\n`)]), []);
});
test("runtime-view: a view's own gap table needs nothing, and a heading or No run line in a fence does not count", () => {
  assert.deepEqual(runtimeViewFindings([view("B9", "## Gap table\n\n| # | State | Answer |\n")]), []);
  assert.deepEqual(subjects(runtimeViewFindings([view("B9", `${kindTable}\n\`\`\`\n## Runtime view\nNo run: x\n\`\`\`\n`)])), ["B9"]);
  assert.equal(hasRuntimeView("No run:"), false, "a No run line with no reason does not count");
});
test("a Runtime view section runs to the next heading of the same or a higher level", () => {
  const text = ["## 8. Other", "### 8.8 Runtime views: two", "a", "#### step", "b", "### 8.9 Next", "c"].join("\n");
  assert.deepEqual(runtimeLines(text), [false, true, true, true, true, false, false]);
});

const CFGS = ["build/cached.cfg", "build/derived.cfg", "decision/fresh.cfg", "need/fresh.cfg", "version-pin/vp-noguard.cfg", "activity/noguard.cfg", "metric/MetricBreachStored.cfg"];

test("a name resolves by its folder, then by base name, then by the folder the line or the view names", () => {
  assert.deepEqual(resolveName("metric/MetricBreachStored.cfg", "", "", CFGS), ["metric/MetricBreachStored.cfg"]);
  assert.deepEqual(resolveName("../models/build/cached.cfg", "", "", CFGS), ["build/cached.cfg"]);
  assert.deepEqual(resolveName("cached.cfg", "", "", CFGS), ["build/cached.cfg"]);
  assert.deepEqual(resolveName("fresh.cfg", "models/need (Need.tla, fresh.cfg)", "", CFGS), ["need/fresh.cfg"]);
  assert.deepEqual(resolveName("fresh.cfg", "- `fresh.cfg`: no error", "[Decision](../models/decision/Decision.tla)", CFGS), ["decision/fresh.cfg"]);
  assert.deepEqual(resolveName("fresh.cfg", "", "", CFGS), ["decision/fresh.cfg", "need/fresh.cfg"], "unresolved, it is named for all");
  assert.deepEqual(resolveName("ghost.cfg", "", "", CFGS), []);
});
test("a clause says a config breaks; no error does not, and a list shares its clause", () => {
  const verdict = (line: string) => clauses(line, CFGS).map((c) => `${c.name}:${/break|fail|violat|bug|counterexample|error/i.test(c.clause)}`);
  assert.deepEqual(verdict("TLC (derived.cfg: no error, 156 states; cached.cfg: bug path below)"), ["derived.cfg:false", "cached.cfg:true"]);
  assert.deepEqual(verdict("Bug path (`cached.cfg`, readiness stored): it merges. `derived.cfg` holds."), ["cached.cfg:true", "derived.cfg:false"]);
  assert.deepEqual(verdict("(design.cfg passes, noguard.cfg and cached.cfg fail)"), ["design.cfg:false", "noguard.cfg:true", "cached.cfg:true"]);
  assert.deepEqual(verdict("| `cached.cfg` (stored) | breaks in 5 steps |"), ["cached.cfg:true"]);
  assert.deepEqual(verdict("| [vp-noguard](x) | holds |"), ["vp-noguard.cfg:false"], "a distinct stem names its config without .cfg");
  assert.deepEqual(verdict("| noguard (no entry guard) | breaks |"), ["noguard.cfg:true"], "a lowercase stem names its config as a row's first cell");
  assert.deepEqual(verdict("the noguard path, the Role table, MetricBreachStored.tla"), [], "a plain word, or a module's name, is not a config");
  assert.deepEqual(distinctStems(CFGS), ["MetricBreachStored", "vp-noguard"]);
});
test("bug-paths: a bug config needs a Runtime view that names it, and every config needs a view that names it", () => {
  const cfgs = ["build/cached.cfg", "build/derived.cfg"];
  const rule = "## The rule\n\nTLC: derived.cfg holds; cached.cfg breaks.\n";
  assert.deepEqual(subjects(bugPathFindings([view("D11", rule)], cfgs)), ["build/cached.cfg"]);
  assert.deepEqual(bugPathFindings([view("D11", `${rule}\n## Runtime view: a build\n\nThe bug path of cached.cfg, step by step.\n`)], cfgs), []);
  assert.deepEqual(bugPathFindings([view("D11", rule), view("D12", "## Runtime view: x\n\ncached.cfg\n")], cfgs), [], "a Runtime view of another view counts");
  const found = bugPathFindings([view("D11", "derived.cfg holds")], cfgs);
  assert.deepEqual(subjects(found), ["build/cached.cfg"]);
  assert.match(found[0]!.message, /no view names it/);
});
test("model-pins: a model needs a README.md pinning code lines; a pin into docs/master names design, not code", () => {
  const found = modelPinFindings([
    { model: "build", dir: "docs/master/daedalus/models/build", readme: null },
    { model: "metric", dir: "docs/master/B17-nouns-definitions-and-metrics/models/metric", readme: "# Metric\n\nNo pins here.\n" },
    { model: "need", dir: "docs/master/B5-needs-amendments-and-the-membership-test/models/need", readme: "[the tla](Need.tla#L1-L4) only\n" },
    { model: "roadmap", dir: "docs/master/daedalus/models/roadmap", readme: "`[in code](../../../../../src/a.ts#L1-L2)`\n" },
    { model: "phase", dir: "docs/master/C1-the-venture-and-the-13-functions/models/phase", readme: "[advance](../../../../../packages/naive/src/phases/phase.ts#L3-L9) moves the phase\n" },
  ]);
  assert.deepEqual(subjects(found), ["models/build", "models/metric", "models/need", "models/roadmap"]);
  assert.match(found[0]!.message, /missing/);
});
test("the repository: every finding is one of the three gates", async () => {
  const found = await runMain(modelFindings());
  assert.ok(found);
  for (const f of found) assert.ok((MODEL_GATES as readonly string[]).includes(f.gate), f.gate);
});
