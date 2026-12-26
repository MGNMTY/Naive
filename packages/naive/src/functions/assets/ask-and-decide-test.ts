// What ./ask-and-decide.ts promises every activity that asks or puts a choice to a person: a record is written once, its
// words are written again as soon as one of its facts is missing or stops being so, words that are not true are refused,
// and what a person has answered stands. No model, no files. TEST ONLY records.
//   node packages/naive/src/functions/assets/ask-and-decide-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { placeOf } from "../../engine/program/acts.ts";
import type { Facts, Rec, Task } from "../../engine/program/program.ts";
import { allPrograms } from "../programs.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { type Part, type Value, type Wanted, answerTo, asking, deciding, settledDecision, settledRequest } from "./ask-and-decide.ts";

const facts = (asked: readonly Value[], decided: readonly Value[] = []): Facts => {
  const recs = (vs: readonly Value[]): readonly Rec[] => vs.map((v) => ({ id: String(v["id"]), value: v }));
  return { today: "2026-12-26", met: new Set(), verdicts: new Map(), records: new Map([[placeOf(Request), recs(asked)], [placeOf(DecisionRecord), recs(decided)]]) };
};
const briefs = (p: Part, f: Facts): readonly (readonly string[])[] => p.tasks.map((t: Task) => t.kind === "generate" ? (t.each?.(f) ?? []).map((b) => String(b.about)) : []);
const refusal = (p: Part, f: Facts, value: Value): string | null => { const t = p.tasks[0]; return t.kind === "generate" ? t.refuse?.({ id: String(value["id"]), value }, f, []) ?? null : null; };

const settled = settledRequest("10.4.9", "filing", "2026-12-26", ["obligation/test-return"]);
const want: Wanted = { id: "filing-for-test-return", settled, shows: {}, mustSay: ['the "TEST" return', "1 load"], onlyWhile: ["nobody has signed for it", /\d+ of \d+ loads/] };
const ask = (w: Wanted = want): Part => asking({ title: "Ask", reads: [Goal], mayRead: [], words: "Say it.", ids: "filing-for-", wants: () => [w] });
const good: Value = { id: want.id, ...settled, about: 'File the "TEST" return, for 1 load.' };

test("a request that is not there is asked for once", () => {
  assert.deepEqual(briefs(ask(), facts([])), [[want.id], []]);
  assert.deepEqual(briefs(ask(), facts([good])), [[], []]);
  assert.equal(ask().finished(facts([])), false);
  assert.equal(ask().finished(facts([good])), true);
});
test("it is worded again when a fact is missing, when a phrase stopped being so, and when it rests on other records", () => {
  const changes: readonly Value[] = [{ about: 'File the "TEST" return.' }, { about: `${String(good["about"])} And nobody has signed for it.` }, { about: `${String(good["about"])} So 1 of 2 loads is open.` }, { basis: ["obligation/test-other"] }];
  for (const change of changes) {
    assert.deepEqual(briefs(ask(), facts([{ ...good, ...change }])), [[], [want.id]], JSON.stringify(change));
    assert.equal(ask().finished(facts([{ ...good, ...change }])), false);
  }
});
test("a phrase that is so today is no fault", () => {
  const now = { ...want, mustSay: [...want.mustSay, "nobody has signed for it"] }, about = `${String(good["about"])} And nobody has signed for it.`;
  assert.deepEqual(briefs(ask(now), facts([{ ...good, about }])), [[], []]);
});
test("a draft that leaves a fact out or says what is not so is sent back with the reason", () => {
  assert.equal(refusal(ask(), facts([]), good), null);
  assert.match(String(refusal(ask(), facts([]), { ...good, about: "File it, for 1 load." })), /does not say "the "TEST" return"/);
  assert.match(String(refusal(ask(), facts([]), { ...good, about: `${String(good["about"])} But nobody has signed for it.` })), /says "nobody has signed for it", which is not so/);
});
test("a request somebody has answered stands as it is", () => {
  assert.deepEqual(briefs(ask(), facts([{ ...good, status: "fulfilled", about: "TEST old words" }])), [[], []]);
});
test("a decision is finished only when a person has answered it, and then it stands", () => {
  const id = "way-out-of-test", fixed = settledDecision("How does it leave?", "legal-or-terms", "2027-03-01");
  const p = deciding({ title: "Put it", reads: [Goal], mayRead: [], words: "Give the ways.", ids: "way-out-of-", wants: () => [{ id, settled: fixed, shows: {}, mustSay: ["2 l"] }] });
  const open: Value = { id, ...fixed, candidates: [], reasons: [{ claim: "2 l of it" }] }, answered: Value = { ...open, status: "decided", answer: "recycled", reasons: [] };
  assert.equal(p.finished(facts([], [open])), false);
  assert.deepEqual(briefs(p, facts([], [{ ...open, due: "2027-04-01T00:00:00Z" }])), [[], [id]]);
  assert.equal(answerTo(facts([], [open]), id), null);
  assert.equal(answerTo(facts([], [answered]), id), "recycled");
  assert.equal(p.finished(facts([], [answered])), true);
  assert.deepEqual(briefs(p, facts([], [answered])), [[], []]);
});
test("a process that asks for something because of a person's answer starts again when they answer", () => {
  for (const id of ["10.2.1", "10.4.1"]) {
    const program = allPrograms.find((p) => p.id === id);
    assert.ok(program?.triggers?.some((t) => t.kind === "record-state" && t.type.id === DecisionRecord.id && t.fields?.includes("answer")), id);
  }
});
