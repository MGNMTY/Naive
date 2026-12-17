// The decision id allocator's rules on in-memory ids (gaps-first item 4).
import { test } from "node:test";
import assert from "node:assert/strict";
import { collisions, idsOf, nextFree } from "./decisions-ids.ts";

test("ids come from docs/decisions/EE-NNN.json paths only, sorted by number", () => {
  assert.deepEqual(idsOf(["docs/decisions/EE-410.json", "docs/decisions/EE-9.json", "docs/decisions/log.json", "docs/master/EE-1.json"]), ["EE-9", "EE-410"]);
});
test("the next free id is above every id on main and every id an open pull request adds", () => {
  assert.equal(nextFree(["EE-401", "EE-402"], []), "EE-403");
  assert.equal(nextFree(["EE-401"], [{ pr: 9, ids: ["EE-405"] }]), "EE-406");
  assert.equal(nextFree([], []), "EE-001");
});
test("an id main already holds is refused", () => {
  const out = collisions(["EE-402"], ["EE-402"], [], 10);
  assert.match(out[0]!, /EE-402 is already a decision on main/);
  assert.match(out.at(-1)!, /EE-403/);
});
test("an id an earlier open pull request adds is refused; the earlier one keeps it", () => {
  const open = [{ pr: 8, ids: ["EE-403"] }, { pr: 12, ids: ["EE-403"] }];
  assert.match(collisions(["EE-403"], ["EE-402"], open, 12)[0]!, /#8/);
  assert.deepEqual(collisions(["EE-403"], ["EE-402"], open, 8), []);
});
test("a free id passes, and the change's own pull request never collides with itself", () => {
  assert.deepEqual(collisions(["EE-404"], ["EE-402"], [{ pr: 12, ids: ["EE-404"] }], 12), []);
  assert.deepEqual(collisions([], ["EE-402"], [{ pr: 3, ids: ["EE-403"] }], 12), []);
});
test("without a pull request number, any open pull request adding the id collides", () => {
  assert.equal(collisions(["EE-403"], [], [{ pr: 30, ids: ["EE-403"] }], null).length, 2);
});
