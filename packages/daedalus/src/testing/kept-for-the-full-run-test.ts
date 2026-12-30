// The canary runs on every change to the kit, so a case for a model that only the run over every model should check says
// so, and the canary leaves it out (EE-762). The run over every model reads all of them.
//   node packages/daedalus/src/testing/kept-for-the-full-run-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Schema } from "effect";
import { fileURLToPath } from "node:url";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { Case } from "./case.ts";
import { coverage } from "./coverage.ts";
import { modelConfigs, unspoken } from "./every-model.ts";
import { forTheCanary, loadCorpus, readTree } from "./runner.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const one = { id: "a", check: "daedalus:tlc", source: { _tag: "seed" }, about: "a test", expect: "pass" };
const decoded = (more: object = {}): Case => Schema.decodeUnknownSync(Case)({ ...one, ...more });

test("a case kept for the full run is no case of the canary, and one that says nothing is", () => {
  const kept = decoded({ id: "b", kept_for: "every-model" }), run = decoded();
  assert.deepEqual(forTheCanary([run, kept]), [run]);
});
test("a case can be kept for no other run than the one there is", () => {
  assert.throws(() => decoded({ kept_for: "later" }));
});
test("every case of this repository that is kept back runs TLC, and the canary still shows that each check holds and fires", async () => {
  const [corpus, tree, configs] = await Effect.runPromise(Effect.all([loadCorpus(ROOT), readTree(ROOT), modelConfigs(ROOT)]).pipe(Effect.provide(NodeFs)));
  const left = forTheCanary(corpus.cases), kept = corpus.cases.filter((c) => !left.includes(c));
  assert.deepEqual(kept.filter((c) => c.check !== "daedalus:tlc").map((c) => c.id), []);
  const checks = new Set(corpus.entries.map((e) => e.id as string));
  assert.deepEqual(coverage(tree, corpus.entries, left, corpus.baseline).filter((g) => checks.has(g.about)), []);
  assert.deepEqual(unspoken(configs, corpus.cases), [], "a config whose case is kept back still has a case");
});
