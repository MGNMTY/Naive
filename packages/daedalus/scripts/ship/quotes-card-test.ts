// Tests a choice on a decision card in the check on quoted messages (EE-661): the person writes no words there, so what
// they chose is the card's option, read from the card and from the message the choice left.
//   node packages/daedalus/scripts/ship/quotes-card-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { compare, type Message } from "./quotes.ts";

const card = (over: object = {}): Message => ({ id: "cmsg_card", author: "agent", body: JSON.stringify({ kind: "activity", tool: "ask_decision", text: "Asked the project to choose an option", decision: {
  version: 1, question: 'Decide what orders the "waiting line"',
  options: [{ label: "Ready first", consequence: "What waits on nothing goes first." }, { label: "Keep rank as agreed", consequence: "Nothing changes." }],
  recommended: 0, reason: "Rank alone orders little.", ...over } }) });
const choice = (over: object = {}): Message => ({ id: "cmsg_choice", author: "agent", body: JSON.stringify({ kind: "activity", tool: "decide", text: "Chose an option", decision_id: "cmsg_card", option_index: 0, chosen_by: "user_01Ab", ...over }) });
const opened = (...messages: readonly Message[]) => new Map(messages.map((m) => [m.id, m]));
const record = { id: "EE-1", decision: "What waits on nothing goes first.", why: 'The card asked "Decide what orders the \'waiting line\'" (cmsg_card). "Ready first" was chosen (cmsg_choice): "What waits on nothing goes first."' };
const NONE = "it quotes no words a person wrote";

test("a record that quotes the option a person chose passes, and the card's words are compared as they read", () => {
  assert.deepEqual(compare(record, opened(card(), choice())), { record: "EE-1", quotes: 3, messages: ["cmsg_card"], unquoted: ["cmsg_choice"], wrong: [] });
});
test("a record that quotes an option the person did not choose fails", () => {
  assert.deepEqual(compare(record, opened(card(), choice({ option_index: 1 }))).wrong, [NONE]);
});
test("the whole label has to be quoted, not a part of it", () => {
  assert.deepEqual(compare({ ...record, why: record.why.replace('"Ready first"', '"Ready"') }, opened(card(), choice())).wrong, [NONE]);
});
test("a card without its choice fails, and so does a choice whose card nobody opened", () => {
  assert.deepEqual(compare({ ...record, why: record.why.replace(" (cmsg_choice)", "") }, opened(card(), choice())).wrong, [NONE]);
  assert.ok(compare(record, opened(choice())).wrong.includes(NONE));
  assert.ok(compare({ ...record, why: record.why.replace(" (cmsg_card)", "") }, opened(card(), choice())).wrong.includes(NONE));
});
test("a choice of another card says nothing about this one", () => {
  assert.deepEqual(compare(record, opened(card(), choice({ decision_id: "cmsg_other" }))).wrong, [NONE]);
});
test("a card a Claude closed or withdrew is no choice of a person", () => {
  for (const over of [{ chosen_by: undefined, closed_by: "session", close: "withdrawn" }, { closed_by: "session" }, { chosen_by: "session_01Ab" }, { chosen_by: undefined }]) {
    assert.deepEqual(compare(record, opened(card(), choice(over))).wrong, [NONE], JSON.stringify(over));
  }
});
test("an option the card does not have, or a body that is no card, is no choice", () => {
  for (const index of [2, -1, 0.5, "0", null]) assert.deepEqual(compare(record, opened(card(), choice({ option_index: index }))).wrong, [NONE], String(index));
  assert.ok(compare(record, opened(card({ options: "Ready first" }), choice())).wrong.includes(NONE));
  assert.ok(compare(record, opened({ ...card(), body: "Ready first" }, choice())).wrong.includes(NONE));
});
test("one changed word of the card still fails", () => {
  assert.deepEqual(compare({ ...record, why: record.why.replace("waits on nothing", "waits on little") }, opened(card(), choice())).wrong, ['no message it cites holds the words "What waits on little goes first."']);
});
