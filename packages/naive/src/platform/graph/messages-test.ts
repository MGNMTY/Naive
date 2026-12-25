import { test } from "node:test";
import assert from "node:assert/strict";
import { admitMessage, type MessageId, receiverAnswer, relayNext, RELAY_GIVE_UP_MS } from "./messages.ts";

const on = new Set<string>();
const has = (id: MessageId) => on.has(`${id.box}:${id.seq}`);

test("a sender's first message to this receiver is admitted, whatever its line number on the sender's timeline", () => {
  assert.equal(admitMessage(has, { id: { box: "p", seq: 310 }, prev: null, after: [] }), "admit");
});

test("a message waits for the sender's previous message to this receiver, not for line seq - 1", () => {
  assert.equal(admitMessage(has, { id: { box: "p", seq: 340 }, prev: { box: "p", seq: 310 }, after: [] }), "hold");
  on.add("p:310");
  assert.equal(admitMessage(has, { id: { box: "p", seq: 340 }, prev: { box: "p", seq: 310 }, after: [] }), "admit");
});

test("a message waits for every message it names in after (models/causal-order, noafter)", () => {
  assert.equal(admitMessage(has, { id: { box: "a", seq: 5 }, prev: null, after: [{ box: "c", seq: 2 }] }), "hold");
  on.add("c:2");
  assert.equal(admitMessage(has, { id: { box: "a", seq: 5 }, prev: null, after: [{ box: "c", seq: 2 }] }), "admit");
});

test("a message already on the timeline is a duplicate (models/two-doors, unkeyed)", () => {
  assert.equal(admitMessage(has, { id: { box: "p", seq: 310 }, prev: null, after: [] }), "duplicate");
});

test("a refused message leaves a refused line, so the next message is not held forever", () => {
  const refusedLine = new Set(["q:10"]);
  const decided = (id: MessageId) => on.has(`${id.box}:${id.seq}`) || refusedLine.has(`${id.box}:${id.seq}`);
  assert.equal(admitMessage(decided, { id: { box: "q", seq: 25 }, prev: { box: "q", seq: 10 }, after: [] }), "admit");
  assert.equal(admitMessage(has, { id: { box: "q", seq: 25 }, prev: { box: "q", seq: 10 }, after: [] }), "hold");
});

test("an unacknowledged message is sent again with a doubling backoff, capped at one hour", () => {
  const minute = 60 * 1000;
  assert.deepEqual(relayNext(0, 0, 0), { _tag: "Retry", at: minute });
  assert.deepEqual(relayNext(0, 10 * minute, 3), { _tag: "Retry", at: 18 * minute });
  assert.deepEqual(relayNext(0, 10 * minute, 20), { _tag: "Retry", at: 70 * minute });
});

test("after seven days without an acknowledgement the message is stale, and the last retry never passes that bound (models/closing-receiver, nobound)", () => {
  assert.deepEqual(relayNext(0, RELAY_GIVE_UP_MS, 500), { _tag: "Stale" });
  assert.deepEqual(relayNext(0, RELAY_GIVE_UP_MS - 1000, 500), { _tag: "Retry", at: RELAY_GIVE_UP_MS });
});

test("only a deleted receiver refuses: a paused or closing one can come back, so the relay keeps trying (models/closing-receiver, refuseclosing)", () => {
  assert.equal(receiverAnswer("active"), "Judge");
  assert.equal(receiverAnswer("paused"), "NotNow");
  assert.equal(receiverAnswer("closing"), "NotNow");
  assert.equal(receiverAnswer("deleted"), "Refuse");
});
