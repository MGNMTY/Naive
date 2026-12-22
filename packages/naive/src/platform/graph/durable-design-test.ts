import assert from "node:assert/strict";
import { compensation, mayStartStep, runStep } from "./side-effect-run.ts";
import { admitMessage } from "./messages.ts";
import { seal } from "./archive.ts";
// side effect
assert.equal(runStep("pending", { kind: "start", irreversible: true, approved: false, alreadyStarted: false }), "held");
assert.equal(runStep("pending", { kind: "start", irreversible: true, approved: true, alreadyStarted: false }), "running");
assert.equal(runStep("pending", { kind: "start", irreversible: false, approved: false, alreadyStarted: true }), null);
assert.equal(runStep("unknown", { kind: "outcome", result: "done" }), null);              // never retried blind
assert.equal(runStep("unknown", { kind: "read-back", happened: true }), "done");
// cancel
assert.equal(mayStartStep("cancelling"), false);
assert.deepEqual(compensation([{ step: 1, reversible: true }, { step: 2, reversible: false }, { step: 3, reversible: true }]), { undo: [3, 1], stays: [2] });
// causal order
const on = new Set(["c:1"]);
const has = (id: { box: string; seq: number }) => on.has(`${id.box}:${id.seq}`);
assert.equal(admitMessage(has, { id: { box: "a", seq: 1 }, after: [{ box: "c", seq: 1 }] }), "admit");
assert.equal(admitMessage(has, { id: { box: "a", seq: 1 }, after: [{ box: "c", seq: 2 }] }), "hold");
assert.equal(admitMessage(has, { id: { box: "a", seq: 2 }, after: [] }), "hold");               // a's 1 not here yet
assert.equal(admitMessage(has, { id: { box: "c", seq: 1 }, after: [] }), "duplicate");
// archive
const add = (s: number, l: number) => s + l;
const sealed = seal(0, [1, 2, 2, 1], 3, add)!;
assert.equal(sealed.checkpoint + sealed.live.reduce(add, 0), [1, 2, 2, 1].reduce(add, 0));
assert.deepEqual([...sealed.segment, ...sealed.live], [1, 2, 2, 1]);
assert.equal(seal(0, [1], 2, add), null);
console.log("durable design: 14 cases pass");
