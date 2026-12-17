// Two gates on builds published for any agent (Torian 2026-12-17 18:35Z): a build is claimable only when its spec is
// complete (every view it realizes passes the full view shape, every kind it names has a contract), and a builder never
// designs (its pull request may not change a kind contract, a model, a view's text or a decision after the skeleton).
import { test } from "node:test";
import assert from "node:assert/strict";
import { DESIGN, specGaps } from "./claims.ts";
import { builderEdited } from "./preflight.ts";

const record = (realizes: string[], kinds: string[]) => ({ realizes, spec: { kinds: kinds.map((kind) => ({ kind })) } });

test("a spec is complete when its views have no section or aspect missing and each kind has a contract", () => {
  assert.deepEqual(specGaps(record(["B8"], ["request"]), new Map([["B8", []]]), new Set(["request"])), []);
});
test("a realized view with sections or aspects missing makes the spec incomplete, naming the view and how many", () => {
  const out = specGaps(record(["B8", "B6"], []), new Map([["B8", ["context", "black-box:purpose"]], ["B6", []]]), new Set());
  assert.equal(out.length, 1);
  assert.match(out[0]!, /B8/);
  assert.match(out[0]!, /2/);
});
test("a kind with no contract makes the spec incomplete; a view the check never read counts as incomplete", () => {
  assert.match(specGaps(record([], ["run"]), new Map(), new Set())[0]!, /run.*contract/);
  assert.match(specGaps(record(["Z9"], []), new Map(), new Set())[0]!, /Z9/);
});
test("a build with no spec is incomplete", () => {
  assert.equal(specGaps({ realizes: ["B8"] }, new Map([["B8", []]]), new Set()).length, 1);
});
test("design files are frozen for a builder: contracts, models, view text and decisions; code and its build record are not", () => {
  const changed = [
    "docs/master/B8-inputs/kinds/request.json", "docs/master/B8-inputs/README.md", "docs/master/models/run/Run.tla",
    "docs/master/B15-programs/model/design.cfg", "docs/decisions/EE-500.json", "packages/naive/src/x.ts", "docs/master/builds/b.json",
  ];
  assert.deepEqual(builderEdited(changed, changed, DESIGN).sort(), changed.slice(0, 5).sort());
});
