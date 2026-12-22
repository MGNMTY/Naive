// Each rule of the implementation research, broken once on a copy.
import assert from "node:assert/strict";
import { test } from "node:test";
import { againstBaseline, findingsOf, rowOf, tableOf, type Answer, type Practice, type Research, type Seen, type Source } from "./practice.ts";

const src = (catalog: string, read: Source["read"] = "direct"): Source => ({ catalog, title: catalog, url: "https://example.org", read });
const practice = (ours: () => Seen, answer?: Answer): Practice => ({ says: "a rule", from: [src("a"), src("b")], ours, ...(answer ? { answer } : {}) });
const of = (...practices: [Practice, ...Practice[]]): Research => ({ view: "v", family: "f", practices });
const look = { catalog: new Set(["a", "b"]), exists: (p: string) => p === "x-test.ts" || p === "docs/decisions/EE-001.json" };
const kept = (): Seen => ({ kept: true }), broken = (): Seen => ({ kept: false, saw: "it did not" });
const rules = (r: Research): string[] => findingsOf(r, look).map((f) => f.rule);

test("a kept practice passes, and the verdict comes from running the code", () => {
  assert.deepEqual(rules(of(practice(kept))), []);
  assert.equal(rowOf(practice(broken)).verdict, "broken");
});
test("a broken practice fails until a test or a model proves its fix", () => {
  assert.deepEqual(rules(of(practice(broken))), ["broken"]);
  assert.deepEqual(rules(of(practice(broken, { _tag: "Fix", proof: "x-test.ts" }))), []);
  assert.deepEqual(rules(of(practice(broken, { _tag: "Fix", proof: "gone-test.ts" }))), ["answer-not-found"]);
  assert.deepEqual(rules(of(practice(broken, { _tag: "Fix", proof: "docs/a.md" }))), ["answer-not-found"]);
});
test("a deliberate difference names a decision that exists", () => {
  assert.deepEqual(rules(of(practice(broken, { _tag: "Deliberate", why: "w", decision: "EE-001" }))), []);
  assert.deepEqual(rules(of(practice(broken, { _tag: "Deliberate", why: "w", decision: "EE-999" }))), ["answer-not-found"]);
});
test("an open experiment fails even when today's code happens to pass", () => {
  assert.deepEqual(rules(of(practice(kept, { _tag: "Experiment", question: "how fast?" }))), ["experiment-open"]);
});
test("an answer for a practice we now keep must go", () => {
  assert.deepEqual(rules(of(practice(kept, { _tag: "Fix", proof: "x-test.ts" }))), ["stale-answer"]);
});
test("code that throws never reads as kept", () => {
  assert.deepEqual(rules(of(practice(() => { throw new Error("no"); }))), ["could-not-run"]);
});
test("one source, or two read second hand, is too few", () => {
  assert.deepEqual(rules(of({ ...practice(kept), from: [src("a")] })), ["too-few-sources"]);
  assert.deepEqual(rules(of({ ...practice(kept), from: [src("a"), src("b", "second-hand")] })), ["too-few-sources"]);
});
test("a source with no catalog record fails", () => {
  assert.deepEqual(rules(of({ ...practice(kept), from: [src("a"), src("b"), src("c")] })), ["unknown-source"]);
});
test("the owed list compares names, so a new miss cannot take a cleared one's place", () => {
  assert.deepEqual(againstBaseline(["new"], new Set(["old"])), { fresh: ["new"], cleared: ["old"] });
});
test("the table is printed from the run", () => assert.match(tableOf(of(practice(broken))), /\| a rule \| .* \| broken \| it did not \|/));
