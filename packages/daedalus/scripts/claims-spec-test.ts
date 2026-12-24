// Two gates on builds published for any agent (Torian 2026-12-17 18:35Z): a build is claimable only when its design runs
// (EE-542: a skeleton of typed code, a test that fails until the build is done, and a contract for every kind it names),
// and a builder never designs (its pull request may not change a kind contract, a model, a view's text or a decision
// after the skeleton).
import { test } from "node:test";
import assert from "node:assert/strict";
import { DESIGN, specGaps } from "./claims.ts";
import { builderEdited } from "./preflight.ts";

const record = (realizes: string[], kinds: string[], over: { skeleton?: string; acceptance?: string[] } = {}) =>
  ({ realizes, spec: { kinds: kinds.map((kind) => ({ kind })), skeleton: "abc", acceptance: ["a-test.ts"], ...over } });
const VIEWS = new Set(["B8", "B6"]);

test("a build is claimable when its shape is code, a test says when it is done and each kind has a contract", () => {
  assert.deepEqual(specGaps(record(["B8"], ["request"]), VIEWS, new Set(["request"])), []);
});
test("a build with no skeleton or no acceptance test is refused, however much its view says", () => {
  assert.match(specGaps(record(["B8"], [], { skeleton: "" }), VIEWS, new Set())[0]!, /skeleton/);
  assert.match(specGaps(record(["B8"], [], { acceptance: [] }), VIEWS, new Set())[0]!, /test/);
});
test("a kind with no contract is refused, and so is a view that is not there", () => {
  assert.match(specGaps(record([], ["run"]), VIEWS, new Set())[0]!, /run.*contract/);
  assert.match(specGaps(record(["Z9"], []), VIEWS, new Set())[0]!, /Z9/);
});
test("a build with no spec is refused", () => {
  assert.equal(specGaps({ realizes: ["B8"] }, VIEWS, new Set()).length, 1);
});
test("design files are frozen for a builder: contracts, models, view text and decisions; code and its build record are not", () => {
  const changed = [
    "docs/master/B8-inputs/kinds/request.json", "docs/master/B8-inputs/README.md", "docs/master/models/run/Run.tla",
    "docs/master/B15-programs/model/design.cfg", "docs/decisions/EE-500.json", "packages/naive/src/x.ts", "docs/master/builds/b.json",
  ];
  assert.deepEqual(builderEdited(changed, changed, DESIGN).sort(), changed.slice(0, 5).sort());
});
