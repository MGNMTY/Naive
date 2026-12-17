// Tests the one registry of shrink-only baselines and the meta-check over it (gaps-first item 17).
import { test } from "node:test";
import assert from "node:assert/strict";
import { BASELINES, baselineFindings, isShrinkWork, listSize, looksLikeBaseline, sameBesides, SHRINK_ONLY, type Baseline } from "./preflight-baselines.ts";

const reg: Baseline[] = [{ file: "a.json", check: "check-a.ts", owner: "F-master", routing: "checkable", fixes: [] }];

test("every registered baseline names a check, an owner and checkable routing, once", () => {
  assert.equal(SHRINK_ONLY.size, BASELINES.length);
  for (const b of BASELINES) {
    assert.match(b.check, /\.(ts|mjs)$/);
    assert.equal(b.routing, "checkable");
    assert.ok(b.owner.length > 0);
  }
});
test("a JSON object whose says, about or note says it may only shrink is baseline-shaped; five-step passes are not", () => {
  assert.equal(looksLikeBaseline("x/list.json", { says: "It may only shrink.", items: [] }), true);
  assert.equal(looksLikeBaseline("x/list.json", { about: "a shrink-only list" }), true);
  assert.equal(looksLikeBaseline("x/data.json", { about: "the stack register" }), false);
  assert.equal(looksLikeBaseline("docs/master/five-step/2026-12-17-x.json", { about: "lists may only shrink" }), false);
  assert.equal(looksLikeBaseline("x/list.json", ["may only shrink"]), false);
});
test("an unregistered baseline fails", () => {
  const f = baselineFindings(reg, [{ path: "a.json", baseline: true, base: 3, head: 3 }, { path: "b.json", baseline: true, base: null, head: 2 }]);
  assert.equal(f.length, 1);
  assert.match(f[0], /b\.json: says it may only shrink but is not in the registry/);
});
test("a registered baseline that grew fails; one that shrank, held or is new passes", () => {
  assert.match(baselineFindings(reg, [{ path: "a.json", baseline: true, base: 3, head: 4 }]).join(), /grew from 3 to 4/);
  assert.deepEqual(baselineFindings(reg, [{ path: "a.json", baseline: true, base: 3, head: 2 }]), []);
  assert.deepEqual(baselineFindings(reg, [{ path: "a.json", baseline: true, base: 3, head: 3 }]), []);
  assert.deepEqual(baselineFindings(reg, [{ path: "a.json", baseline: true, base: null, head: 9 }]), []);
});
test("a registered baseline missing at the head fails", () => {
  assert.match(baselineFindings(reg, []).join(), /registered but not found/);
});
test("size counts list entries and numbers, not says or about", () => {
  assert.equal(listSize({ says: "x", missing: { A1: ["gap"], B1: ["a", "b"] } }), 3);
  assert.equal(listSize({ about: "x", files: { "a.ts": { throws: 2 } } }), 2);
});
test("a field-limited fix target changes nothing outside its fields", () => {
  assert.equal(sameBesides({ id: "x", used_by: { views: ["a"] } }, { id: "x", used_by: { views: ["a", "b"] } }, ["used_by.views"]), true);
  assert.equal(sameBesides({ id: "x", used_by: { views: ["a"] } }, { id: "y", used_by: { views: ["a", "b"] } }, ["used_by.views"]), false);
});
test("shrink work: a lowered baseline plus its declared fix targets inside their fields needs no build record", () => {
  const registry: Baseline[] = [{ file: "c.json", check: "c.ts", owner: "F-master", routing: "checkable", fixes: [{ paths: "std/*.json", fields: ["used_by.views"] }] }];
  const docs = (f: string) => f.endsWith(".md");
  const glob = (g: string) => new RegExp(`^${g.replace(/\./g, "\\.").replace(/\*/g, "[^/]*")}$`);
  const changed = ["docs/v/README.md", "c.json", "std/a.json"];
  assert.equal(isShrinkWork(changed, new Set(["c.json"]), registry, new Set(["std/a.json"]), docs, glob), true);
  assert.equal(isShrinkWork(changed, new Set(["c.json"]), registry, new Set(), docs, glob), false, "a fix target changed outside its fields");
  assert.equal(isShrinkWork([...changed, "src/x.ts"], new Set(["c.json"]), registry, new Set(["std/a.json"]), docs, glob), false, "code beside it");
  assert.equal(isShrinkWork(["std/a.json"], new Set(), registry, new Set(["std/a.json"]), docs, glob), false, "nothing lowered");
});
