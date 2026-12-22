// The open designs gate: a pull request that touches a view leaves every gap question of it answered, in Naive's views
// and in every partition's. The rule is pure and tested on text in memory, and the corpus runs the gate over a change.
import { test } from "node:test";
import assert from "node:assert/strict";
import { topicOf } from "../../scripts/catch-up.ts";
import { viewOfPage } from "./check-lost-sentences.ts";
import { openDesigns, type HeadPage } from "./check-open-designs.ts";
import { PARTITIONS } from "./check-view-sections.ts";

const table = (open: readonly number[] = [], bare: readonly number[] = []) => ["## Gap table", "", "| # | State | Answer |", "|---|---|---|",
  ...Array.from({ length: 12 }, (_, i) => i + 1).map((n) =>
    open.includes(n) ? `| ${n} | open | who may read it is \`not built\` |` : `| ${n} | answered | ${bare.includes(n) ? "yes" : "[Behavior](#behavior)"} |`)].join("\n");
const page = (view: string, text: string, file = "README.md"): HeadPage => ({ view, file: `docs/master/${view}/${file}`, text });
const timeline = "docs/master/kernel/timeline/README.md";

test("an open row fails the view it is in, and names the file, the line and the question", () => {
  const found = openDesigns([timeline], [page("kernel/timeline", table([7]))]);
  assert.equal(found.length, 1);
  assert.match(found[0]!, /kernel\/timeline\/README\.md:11 "Gap table" row 7 is open: who may read it/);
});
test("a view with every question answered passes", () => assert.deepEqual(openDesigns([timeline], [page("kernel/timeline", table())]), []));
test("saying not built, with an owner or without, does not excuse an open row", () =>
  assert.equal(openDesigns([timeline], [page("kernel/timeline", table([1, 2, 3]))]).length, 3));
test("an answered row with no link to its answer fails", () =>
  assert.match(openDesigns([timeline], [page("kernel/timeline", table([], [4]))]).join(), /row 4: answered, but the answer has no link/));
test("a view with no gap table fails", () => assert.match(openDesigns([timeline], [page("kernel/timeline", "# Timeline")]).join(), /holds 0 gap tables/));
test("an open row on another page of the view fails it, and one in a view the change does not touch does not", () => {
  const pages = [page("kernel/timeline", table()), page("kernel/timeline", table([5]), "retention.md"), page("kernel/vocabulary", table([1]))];
  assert.equal(openDesigns([timeline], pages).length, 1);
});
test("a view deleted whole owes nothing", () => assert.deepEqual(openDesigns([timeline], []), []));
test("every partition's pages belong to a view, for this gate, the lost sentences gate and the catch-up gate", () => {
  for (const p of PARTITIONS) {
    assert.equal(viewOfPage(`docs/master/${p}/some-view/README.md`), `${p}/some-view`);
    assert.equal(viewOfPage(`docs/master/${p}/models/x/README.md`), null);
    assert.deepEqual([...topicOf([`docs/master/${p}/some-view/README.md`], [])], [`${p}/some-view`]);
  }
  assert.equal(viewOfPage("docs/master/D11-build-readiness/README.md"), "D11");
});
