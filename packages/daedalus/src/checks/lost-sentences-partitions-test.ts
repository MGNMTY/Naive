import assert from "node:assert/strict";
import { test } from "node:test";
import { PARTITIONS } from "../manifest.ts";
import { gateOf, lostSentences, pairsOf, viewOfPage } from "./check-lost-sentences.ts";

test("a page of a view in every partition is a page of that view, and a partition's index and models are not", () => {
  for (const p of PARTITIONS) {
    assert.equal(viewOfPage(`docs/master/${p}/timeline/README.md`), `${p}/timeline`);
    assert.equal(viewOfPage(`docs/master/${p}/timeline/notes/more.md`), `${p}/timeline`);
    for (const path of [`docs/master/${p}/README.md`, `docs/master/${p}/models/build/README.md`, `docs/master/${p}/timeline/interface.json`]) assert.equal(viewOfPage(path), null, path);
  }
});

test("a sentence taken out of a kernel view fails until a line names it", () => {
  const page = "docs/master/kernel/timeline/README.md";
  const [pair] = pairsOf([page], [page], [page]);
  assert.equal(pair?.view, "kernel/timeline");
  const lost = lostSentences("kernel/timeline", ["The log only grows. Nothing rewrites a line."], ["The log only grows."]);
  const facts = { pages: new Map<string, string>(), inForce: new Set<string>() };
  assert.deepEqual([lost.length, gateOf(lost, [], facts).state], [1, "undeclared"]);
});
