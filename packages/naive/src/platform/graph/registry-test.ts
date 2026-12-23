// Naive's registry of kinds (EE-300): one kind per id, read by everyone, and held to Naive's words.
import assert from "node:assert/strict";
import test from "node:test";
import { conformance } from "../../../../kernel/src/machine/conformance.ts";
import type { KindId } from "../../../../kernel/src/machine/machine.ts";
import { KERNEL_WORDS } from "../../../../kernel/src/vocabulary/kernel-words.ts";
import { kindProblems, kinds, register } from "./registry.ts";

test("register holds a kind once, and kinds() is every one registered", () => {
  assert.equal(kinds().size, 0);
  const registered = register(conformance);
  assert.deepEqual([...kinds().keys()], [conformance.id]);
  assert.equal(kinds().get(conformance.id), registered);
  assert.throws(() => register(conformance), /registered already/);
  assert.equal(kinds().size, 1, "a refused kind changes nothing");
});

test("a kind is held to Naive's words by default, and to another vocabulary when one is given", () => {
  const kind = register({ id: "reads-feeds" as KindId, source: "edges", states: { a: { stage: "open" } }, reads: ["naive:feeds"], after: [], derive: () => ({ s: "a", data: null }) });
  const all = new Map([[kind.id, kind]]);
  assert.deepEqual(kindProblems(all), []);
  assert.match(kindProblems(all, KERNEL_WORDS).join("\n"), /reads-feeds: what it reads uses the edge naive:feeds, which is not a word of its vocabulary/);
});
