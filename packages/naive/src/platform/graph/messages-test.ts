import { test } from "node:test";
import assert from "node:assert/strict";
import { admitMessage, type MessageId } from "./messages.ts";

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

test("a message waits for every message it names in after", () => {
  assert.equal(admitMessage(has, { id: { box: "a", seq: 5 }, prev: null, after: [{ box: "c", seq: 2 }] }), "hold");
  on.add("c:2");
  assert.equal(admitMessage(has, { id: { box: "a", seq: 5 }, prev: null, after: [{ box: "c", seq: 2 }] }), "admit");
});

test("a message already on the timeline is a duplicate", () => {
  assert.equal(admitMessage(has, { id: { box: "p", seq: 310 }, prev: null, after: [] }), "duplicate");
});

test("a refused message leaves a refused line, so the next message is not held forever", () => {
  const refusedLine = new Set(["q:10"]);
  const decided = (id: MessageId) => on.has(`${id.box}:${id.seq}`) || refusedLine.has(`${id.box}:${id.seq}`);
  assert.equal(admitMessage(decided, { id: { box: "q", seq: 25 }, prev: { box: "q", seq: 10 }, after: [] }), "admit");
  assert.equal(admitMessage(has, { id: { box: "q", seq: 25 }, prev: { box: "q", seq: 10 }, after: [] }), "hold");
});
