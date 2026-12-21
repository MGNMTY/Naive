// The builder queue (gaps-first item 5): one command lists what an outside agent such as Hermes may take, the open
// builds with whether each is claimed and the shrink-only lists with the check that decides each.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkOf, listSize, queueLines } from "./claims.ts";

test("a list's size counts array items and the leaves of nested objects, a number counting as itself", () => {
  assert.equal(listSize({ says: "x", builds: ["a", "b", "c"] }), 3);
  assert.equal(listSize({ says: "x", missing: { A0: ["context", "models"], B1: ["gap"] } }), 3);
  assert.equal(listSize({ about: "x", files: { "a.ts": { throws: 2, runSync: 1 }, "b.ts": { throws: 4 } } }), 7);
  assert.equal(listSize({ says: "x", missing: {} }), 0);
});
test("the check a list names is the first packages/... .ts path in its says or about", () => {
  assert.equal(checkOf({ says: "counted by packages/daedalus/src/checks/check-effect-foundation.ts. Effect is" }), "packages/daedalus/src/checks/check-effect-foundation.ts");
  assert.equal(checkOf({ about: "read by packages/daedalus/scripts/preflight.ts" }), "packages/daedalus/scripts/preflight.ts");
  assert.equal(checkOf({ builds: [] }), null);
});
test("the queue lists each open build with its claim, then each list with entries left and its check; empty lists drop", () => {
  const out = queueLines(
    [{ pr: 656, title: "build(B8): import a record", builds: ["b8-import"] }],
    ["b8-import  free"],
    [{ path: "a.json", entries: 4, check: "packages/x/check-a.ts" }, { path: "b.json", entries: 0, check: null }],
  );
  const text = out.join("\n");
  assert.match(text, /#656/);
  assert.match(text, /b8-import\s+free/);
  assert.match(text, /a\.json.*4.*check-a\.ts/);
  assert.doesNotMatch(text, /b\.json/);
});
test("an open build with no build record says so instead of vanishing", () => {
  assert.match(queueLines([{ pr: 9, title: "t", builds: [] }], [], []).join("\n"), /#9.*no build record/);
});
