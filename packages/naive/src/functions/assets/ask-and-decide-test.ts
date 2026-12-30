// What ./ask-and-decide.ts promises every activity that asks or puts a choice to a person: a record is written once, its
// words are written again at the next run once one of its facts is missing or stops being so, words that are not true are refused,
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
import { type Asked, type Part, type Value, type Wanted, answerTo, asking, deciding, row, sentences, settledDecision, settledRequest } from "./ask-and-decide.ts";

const facts = (asked: readonly Value[], decided: readonly Value[] = []): Facts => {
  const recs = (vs: readonly Value[]): readonly Rec[] => vs.map((v) => ({ id: String(v["id"]), value: v }));
  return { today: "2026-12-26", met: new Set(), verdicts: new Map(), records: new Map([[placeOf(Request), recs(asked)], [placeOf(DecisionRecord), recs(decided)]]) };
};
const briefs = (p: Part, f: Facts): readonly (readonly string[])[] => p.tasks.map((t: Task) => t.kind === "generate" ? (t.each?.(f) ?? []).map((b) => String(b.about)) : []);
const refusal = (p: Part, f: Facts, value: Value): string | null => { const t = p.tasks[0]; return t.kind === "generate" ? t.refuse?.({ id: String(value["id"]), value }, f, []) ?? null : null; };
/** What each task of a part works out by code. */
const written = (p: Part, f: Facts): readonly (readonly Value[])[] => p.tasks.map((t: Task) => { assert.ok(t.kind === "compute"); const got = t.compute(f); assert.ok(Array.isArray(got)); return (got as readonly Rec[]).map((r) => r.value as Value); });

const settled = settledRequest("10.4.9", "filing", "2026-12-26", ["obligation/test-return"]);
const want: Asked = { id: "filing-for-test-return", settled, about: 'File the "TEST" return, for 1 load.' };
const ask = (w: Asked = want): Part => asking({ title: "Ask", reads: [Goal], mayRead: [], ids: "filing-for-", wants: () => [w] });
const good: Value = { id: want.id, ...settled, about: want.about };

test("a request that is not there is asked for once, in the text code put together", () => {
  assert.deepEqual(written(ask(), facts([])), [[good], []]);
  assert.deepEqual(written(ask(), facts([good])), [[], []]);
  assert.equal(ask().finished(facts([])), false);
  assert.equal(ask().finished(facts([good])), true);
});
test("it is written again when its text or what it rests on has changed, and keeps every other field", () => {
  const changes: readonly Value[] = [{ about: "TEST old words" }, { basis: ["obligation/test-other"] }];
  for (const change of changes) {
    const old: Value = { ...good, ...change, raised: "2026-12-01" };
    assert.deepEqual(written(ask(), facts([old])), [[], [{ ...good, raised: "2026-12-01" }]], JSON.stringify(change));
    assert.equal(ask().finished(facts([old])), false);
  }
});
test("a request somebody has answered stands as it is", () => {
  const answered: Value = { ...good, status: "fulfilled", about: "TEST old words" };
  assert.deepEqual(written(ask(), facts([answered])), [[], []]);
  assert.equal(ask().finished(facts([answered])), true);
});
test("a text is whole sentences, with one stop each, and things in a row read as a person writes them", () => {
  assert.equal(sentences("TEST one", false, "TEST two.", "", "TEST three?"), "TEST one. TEST two. TEST three?");
  assert.deepEqual([[], ["a"], ["a", "b"], ["a", "b", "c"]].map(row), ["", "a", "a and b", "a, b and c"]);
});

const fixedWay = settledDecision("How does it leave?", "legal-or-terms", "2027-03-01");
const way: Wanted = { id: "way-out-of-test", settled: fixedWay, shows: {}, mustSay: ["2 l", "1 load"], onlyWhile: ["nobody has signed for it", /\d+ of \d+ loads/] };
const put = (w: Wanted = way): Part => deciding({ title: "Put it", reads: [Goal], mayRead: [], words: "Give the ways.", ways: [], ids: "way-out-of-", wants: () => [w] });
const says = (claim: string): Value => ({ id: way.id, ...fixedWay, candidates: [], reasons: [{ claim }] });

test("a decision is worded again when a fact is missing and when a phrase stopped being so", () => {
  assert.deepEqual(briefs(put(), facts([], [says("2 l in 1 load")])), [[], []]);
  for (const claim of ["2 l", "2 l in 1 load, and nobody has signed for it", "2 l in 1 load, and 1 of 2 loads is open"])
    assert.deepEqual(briefs(put(), facts([], [says(claim)])), [[], [way.id]], claim);
});
test("a phrase that is so today is no fault", () => {
  const now = { ...way, mustSay: [...way.mustSay, "nobody has signed for it"] };
  assert.deepEqual(briefs(put(now), facts([], [says("2 l in 1 load, and nobody has signed for it")])), [[], []]);
});
test("a draft that leaves a fact out or says what is not so is sent back with the reason", () => {
  assert.equal(refusal(put(), facts([]), says("2 l in 1 load")), null);
  assert.match(String(refusal(put(), facts([]), says("1 load"))), /does not say "2 l"/);
  assert.match(String(refusal(put(), facts([]), says("2 l in 1 load, but nobody has signed for it"))), /says "nobody has signed for it", which is not so/);
});
test("a decision is finished only when a person has answered it, and then it stands", () => {
  const id = "way-out-of-test", fixed = settledDecision("How does it leave?", "legal-or-terms", "2027-03-01");
  const p = deciding({ title: "Put it", reads: [Goal], mayRead: [], words: "Give the ways.", ways: ["recycled", "treated"], ids: "way-out-of-", wants: () => [{ id, settled: fixed, shows: {}, mustSay: ["2 l"] }] });
  const open: Value = { id, ...fixed, candidates: [], reasons: [{ claim: "2 l of it" }] }, answered: Value = { ...open, status: "decided", answer: "recycled", reasons: [] };
  assert.equal(p.finished(facts([], [open])), false);
  assert.deepEqual(briefs(p, facts([], [{ ...open, due: "2027-04-01T00:00:00Z" }])), [[], [id]]);
  assert.equal(answerTo(facts([], [open]), id), null);
  assert.equal(answerTo(facts([], [answered]), id), "recycled");
  assert.equal(p.finished(facts([], [answered])), true);
  assert.deepEqual(briefs(p, facts([], [answered])), [[], []]);
  for (const status of ["deferred", "withdrawn"]) assert.equal(p.finished(facts([], [{ ...open, status }])), true, status);
});
test("the options are the ones code names, and none carries a change to a record", () => {
  const p = deciding({ title: "Put it", reads: [Goal], mayRead: [], words: "Give the ways.", ways: ["recycled", "treated"], ids: "way-out-of-", wants: () => [{ id: "way-out-of-test", settled: {}, shows: { may_cite: ["goal/test"] }, mustSay: [] }] });
  const way = (id: string, more: Value = {}): Value => ({ id, label: "TEST", proposed_by: { kind: "agent" }, ...more });
  const no = (candidates: Value[], ref = "goal/test"): string => String(refusal(p, facts([]), { id: "way-out-of-test", candidates, reasons: [{ claim: "TEST", citations: [{ ref }] }] } as Value));
  assert.equal(no([way("recycled"), way("treated")]), "null");
  assert.match(no([way("recycle-it"), way("treated")]), /have to be recycled, treated/);
  assert.match(no([way("recycled", { body: {} }), way("treated")]), /one holds body/);
  assert.match(no([way("recycled"), way("treated")], "goal/test-other"), /no reason cites goal\/test/);
});
test("a process that asks for something because of a person's answer starts again when they answer", () => {
  for (const id of ["10.2.1", "10.4.1"]) {
    const program = allPrograms.find((p) => p.id === id);
    assert.ok(program?.triggers?.some((t) => t.kind === "record-state" && t.type.id === DecisionRecord.id && t.fields?.includes("answer")), id);
  }
});

test("an amount is not said by a longer one that only ends or begins the same", () => {
  const p = put({ ...way, mustSay: ["500 USD", "5 l", "obligation/test-a"], onlyWhile: [] });
  assert.deepEqual(briefs(p, facts([], [says("500 USD for 5 l, by obligation/test-a.")])), [[], []]);
  for (const old of ["1500 USD for 5 l, by obligation/test-a", "500 USD for 15 l, by obligation/test-a", "2,500 USD for 5 l, by obligation/test-a", "500 USD for 0.5 l, by obligation/test-a", "500 USD for 5 lb, by obligation/test-a", "500 USD for 5 l, by obligation/test-a-2"])
    assert.deepEqual(briefs(p, facts([], [says(old)])), [[], [way.id]], old);
});
test("a request another process joined is not out of date because it holds that one's sources too", () => {
  const joined = { ...good, basis: ["obligation/test-return", "goal/test-other", "5.2.1@run-1"] };
  assert.deepEqual(written(ask(), facts([joined])), [[], []]);
  assert.equal(ask().finished(facts([joined])), true);
  assert.deepEqual(written(ask(), facts([{ ...joined, basis: ["goal/test-other", "5.2.1@run-1"] }])), [[], [good]]);
});
test("a request another process raised first is joined once, and its words stay that one's", () => {
  const theirs = { ...good, from: "5.2.1", about: "TEST words of another process", basis: ["goal/test-other"] };
  assert.deepEqual(written(ask(), facts([theirs])), [[good], []]);
  assert.equal(ask().finished(facts([theirs])), false);
  const joined = { ...theirs, basis: ["goal/test-other", "obligation/test-return", "10.4.9@run-2"] };
  assert.deepEqual(written(ask(), facts([joined])), [[], []]);
  assert.equal(ask().finished(facts([joined])), true);
  assert.deepEqual(written(ask(), facts([{ ...theirs, status: "fulfilled" }])), [[], []]);
});
test("a decision worded again keeps what a person put in it", () => {
  const id = "way-out-of-test", fixed = settledDecision("How does it leave?", "legal-or-terms", undefined), by = { kind: "person", id: "test-person" }, agent = { kind: "agent", id: "assets-agent" };
  const p = deciding({ title: "Put it", reads: [Goal], mayRead: [], words: "Give the ways.", ways: ["recycled", "treated"], ids: "way-out-of-", wants: () => [{ id, settled: fixed, shows: {}, mustSay: ["2 l"], onlyWhile: ["nobody takes it"] }] });
  const idea = { id: "test-idea", label: "TEST give it away", proposed_by: by }, gone = { id: "treated", label: "TEST treat it", proposed_by: agent, withdrawn_by: "test-person" }, said = { kind: "context", claim: "TEST nobody takes it near here", given_by: by };
  const open: Value = { id, ...fixed, candidates: [{ id: "recycled", label: "TEST old", proposed_by: agent }, gone, idea], reasons: [{ kind: "context", claim: "3 l of it", given_by: agent }, said] };
  const anew: Value = { ...gone, label: "TEST treat 2 l" }; delete (anew as Record<string, unknown>)["withdrawn_by"];
  const next: Value = { ...open, candidates: [{ id: "recycled", label: "TEST new", proposed_by: agent }, anew], reasons: [{ kind: "context", claim: "2 l of it" }] };
  const [first, again] = p.tasks;
  assert.deepEqual(briefs(p, facts([], [open])), [[], [id]]);
  assert.ok(first.kind === "generate" && again.kind === "generate");
  const f = facts([], [open]), written = again.finish?.({ id, value: next }, f, []).value as Value;
  assert.deepEqual(written["candidates"], [{ id: "recycled", label: "TEST new", proposed_by: agent }, { ...anew, withdrawn_by: "test-person" }, idea]);
  assert.deepEqual(written["reasons"], [{ kind: "context", claim: "2 l of it" }, said]);
  assert.deepEqual(briefs(p, facts([], [written])), [[], []], "a person's own words never make it out of date");
});
