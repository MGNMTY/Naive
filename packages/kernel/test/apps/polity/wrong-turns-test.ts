// What must not happen between equals. Each case is read back from the timeline, never from the call's own answer.
//   node packages/kernel/test/apps/polity/wrong-turns-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { act, sign } from "../../../src/index.ts";
import { at, begins, date, DIG, lines, polity, reads, ROPE, say, seenBy, send, signed, signer, WELL, wording, type Told, type Who } from "./model.ts";

const consent: Told = { node: WELL, event: "consent" }, end: Told = { node: WELL, event: "end" }, perform: Told = { node: ROPE, event: "perform" };
const says = Effect.fnUntraced(function* (who: Who, events: readonly Told[], want: string | RegExp, more: Parameters<typeof say>[2] = {}) {
  const before = (yield* lines).length, came = yield* say(who, events, more);
  if (typeof want === "string") assert.equal(came, want); else assert.match(came, want);
  if (came.startsWith("no line")) assert.equal((yield* lines).length, before);
});
const declines = Effect.fnUntraced(function* (who: Who, draft: number) { return yield* send(yield* sign(signer(who), { source: "polity", declines: draft })); });
const contract = Effect.map(seenBy("ada"), (v) => v.node(WELL)!.data as { readonly consents: readonly string[]; readonly repair_days: number });
const waiting = Effect.map(seenBy("ada"), (v) => v.waiting.map((w) => [w.seq, w.by] as const));

const offered = Effect.gen(function* () {
  yield* at(1);
  for (const who of ["ada", "ben", "cyd", "mal"] as const) yield* says(who, [{ node: `member/${who}`, event: "join" }], "moved");
  yield* says("ada", [{ node: WELL, event: "propose", set: wording }], "moved");
});
const inForce = Effect.gen(function* () {
  yield* offered;
  for (const who of ["ada", "ben"] as const) yield* says(who, [consent], "moved");
  yield* says("cyd", [consent, ...begins], "moved");
});
const it = <E,>(what: string, body: Effect.Effect<void, E, Effect.Services<typeof inForce>>) => test(what, () => Effect.runPromise(body.pipe(Effect.provide(polity()))));

it("nobody consents for another: not a stranger, not one party for the next, not by what the payload says", Effect.gen(function* () {
  yield* offered;
  yield* says("mal", [consent], "no line, authority: each party consents in their own name");
  yield* says("ada", [{ ...consent, set: { consents: ["ada", "ben", "cyd"], by: "ben" } }], "moved");
  yield* says("ada", [consent], "no line, guard: ada has consented already");
  assert.deepEqual((yield* contract).consents, ["ada"]);
}));

it("two parties consent at the same instant from the same read: one lands, the other reads again and lands, and none is lost", Effect.gen(function* () {
  yield* offered;
  const both = yield* Effect.forEach(["ada", "ben"] as const, (who) => signed(who, [consent]));
  assert.deepEqual([...yield* Effect.forEach(both, send, { concurrency: "unbounded" })].sort(), ["moved", "no line, SubjectMoved"]);
  const [first] = (yield* contract).consents;
  yield* says(first === "ada" ? "ben" : "ada", [consent], "moved");
  assert.deepEqual([...(yield* contract).consents].sort(), ["ada", "ben"]);
}));

it("wording that changed after a party read it is nobody's consent (models/agreed-together, kept, unread)", Effect.gen(function* () {
  yield* offered;
  yield* says("ada", [consent], "moved");
  const read = yield* signed("ben", [consent]);
  yield* says("mal", [{ node: WELL, event: "amend", set: { ...wording, repair_days: 0 } }], /^no line, guard: .*whoever proposes it is one$/);
  yield* says("cyd", [{ node: WELL, event: "amend", set: { ...wording, repair_days: 0 } }], "moved");
  assert.equal(yield* send(read), "no line, SubjectMoved");
  assert.deepEqual((yield* contract).consents, []);
}));

it("a contract in force is reworded by nobody, a stranger or one of its parties, and a duty's date stays as agreed", Effect.gen(function* () {
  yield* inForce;
  for (const who of ["mal", "ada"] as const) {
    yield* says(who, [{ node: WELL, event: "revise", set: { repair_days: 0 } }], /^no line, frozen/);
    yield* says(who, [{ node: WELL, event: "revise", set: { note: "x" } }], /^no line, frozen/);
    yield* says(who, [{ node: WELL, event: "amend", set: { ...wording, repair_days: 0 } }], /^no line, no-row/);
  }
  yield* says("cyd", [{ node: ROPE, event: "revise", set: { due: date(28) } }], "no line, frozen: duty/well/rope: only begin writes due");
  yield* says("mal", [{ node: DIG, event: "revise", set: { by: "mal" } }], "no line, frozen: duty/well/dig: only begin writes by");
  assert.equal((yield* contract).repair_days, 5);
}));

it("an agent drafts for a party, and only a party answers it: a stranger can neither accept it, decline it nor use it up", Effect.gen(function* () {
  yield* offered;
  yield* says("scout", [consent], "held");
  const [draft] = (yield* waiting)[0]!;
  const not = /^no line, authority: the draft waits for whoever contract\/well names at parties\[\], and mal is not/;
  yield* says("mal", [consent], not, { accepts: draft });
  yield* says("mal", [{ node: "member/mal", event: "leave" }], not, { accepts: draft });
  assert.match(yield* declines("mal", draft), not);
  assert.deepEqual([yield* waiting, (yield* contract).consents], [[[draft, "scout"]], []]);
  yield* says("ada", [consent], "moved", { accepts: draft });
  assert.deepEqual([yield* waiting, (yield* contract).consents], [[], ["ada"]]);
}));

it("a party declines what an agent drafted", Effect.gen(function* () {
  yield* offered;
  yield* says("scout", [consent], "held");
  assert.equal(yield* declines("ben", (yield* waiting)[0]![0]), "refused line, rejected");
  assert.deepEqual([yield* waiting, (yield* contract).consents], [[], []]);
}));

it("the same envelope twice is one consent and one answer", Effect.gen(function* () {
  yield* offered;
  const once = yield* signed("ada", [consent]);
  const first = yield* act(once), count = (yield* lines).length;
  assert.deepEqual([(yield* act(once)).seq, (yield* lines).length, (yield* contract).consents], [first.seq, count, ["ada"]]);
}));

it("a duty done late, within the days for repair, repairs the contract, and nobody else can do it", Effect.gen(function* () {
  yield* inForce;
  yield* at(9);
  yield* says("ada", [{ node: DIG, event: "perform" }], "moved");
  yield* says("ben", [{ node: begins[1]!.node, event: "perform" }], "moved");
  yield* at(15);
  assert.equal(yield* reads(WELL), "in_force, impaired");
  yield* says("mal", [perform], "no line, authority: only cyd, who owes it, does it");
  yield* says("cyd", [perform], "moved");
  assert.deepEqual([yield* reads(ROPE), yield* reads(WELL)], ["repaired", "in_force"]);
  yield* says("cyd", [perform], /^no line, no-row/);
  yield* says("ben", [end], /^no line, guard/);
  yield* at(25);
  yield* says("ben", [{ node: WELL, event: "close" }], "moved");
  assert.equal(yield* reads(WELL), "kept");
}));

it("a performance signed before the date and sent after it is a late one, because the door's clock says when", Effect.gen(function* () {
  yield* inForce;
  yield* at(13);
  const kept = yield* signed("cyd", [perform]);
  yield* at(15);
  assert.equal(yield* send(kept), "moved");
  assert.equal(yield* reads(ROPE), "repaired");
}));

it("a party who leaves goes in their own name, the others see it on the contract, and may end it", Effect.gen(function* () {
  yield* inForce;
  yield* says("ben", [{ node: "member/cyd", event: "leave" }], "no line, wrong-party: only cyd takes cyd out");
  yield* says("ben", [end], /^no line, guard/);
  yield* says("cyd", [{ node: "member/cyd", event: "leave" }], "moved");
  assert.equal(yield* reads(WELL), "in_force, impaired");
  yield* says("cyd", [end], /^no line, guard/);
  yield* says("mal", [end], /^no line, authority/);
  yield* says("ben", [end], "moved");
}));

it("a party who leaves an offer leaves nobody bound: it cannot come into force, and it falls when its time is up", Effect.gen(function* () {
  yield* offered;
  yield* says("ada", [consent], "moved");
  yield* says("cyd", [{ node: "member/cyd", event: "leave" }], "moved");
  yield* says("ben", [consent], "no line, guard: cyd left");
  yield* at(5);
  assert.equal(yield* reads(WELL), "fell, impaired");
}));

it("an offer nobody can read, one with oneself, or one with a stranger is refused with its reason", Effect.gen(function* () {
  yield* offered;
  const offer = (set: Told["set"]) => [{ node: "contract/two", event: "propose", set }];
  yield* says("ada", offer({ parties: "ada" }), /^no line, no-event: contract\/two cannot read this propose/);
  yield* says("ada", offer({}), /^no line, no-event/);
  yield* says("ada", offer({ ...wording, parties: ["ada", "ada"], owes: [] }), /^no line, guard: a contract is among two parties/);
  yield* says("ada", offer({ ...wording, parties: ["ada", "zoe"], owes: [] }), "no line, guard: zoe is not a member and a party");
  yield* says("mal", offer(wording), /^no line, guard/);
}));

it("nobody takes another's name, or another's duty", Effect.gen(function* () {
  yield* at(1);
  yield* says("mal", [{ node: "member/ben", event: "join" }], "no line, guard: mal joins under their own name");
  yield* says("ben", [{ node: "member/ben", event: "join" }], "moved");
}));

it("a duty starts only under the name and on the terms the contract gives it", Effect.gen(function* () {
  yield* offered;
  for (const who of ["ada", "ben", "cyd"] as const) yield* says(who, [consent], "moved");
  yield* says("ben", [{ ...begins[0]!, node: ROPE }], "no line, guard: the contract does not say this");
  yield* says("cyd", [{ ...begins[2]!, set: { ...begins[2]!.set, due: date(28) } }], "no line, guard: the contract does not say this");
  yield* says("mal", begins, "no line, guard: mal is no party to it");
  yield* says("ben", begins, "moved");
}));

it("a stranger relates nothing to a contract, and what a party relates to it gives nobody a ground to end or to close it", Effect.gen(function* () {
  yield* inForce;
  const relation = "relation/x", edge = { edge: "polity:owes", dependent: WELL, on: "duty/none", valid: null };
  const relate = [{ node: relation, event: "propose", set: edge }, { node: relation, event: "assert" }];
  yield* says("mal", relate, /^no line, authority: only whoever contract\/well names at parties\[\] changes what it depends on/, { seen: 0 });
  yield* says("ada", relate, "moved", { seen: 0 });
  yield* says("ben", [end], /^no line, guard/);
}));

it("a stranger reads no contract, no duty under it, no run for one and no draft of one, and a party reads them all", Effect.gen(function* () {
  yield* inForce;
  yield* at(15);
  yield* says("scout", [end], "held");
  for (const who of ["mal", "scout", "ada"] as const) {
    const v = yield* seenBy(who), ada = who === "ada";
    assert.deepEqual([v.nodes("contract").length, v.nodes("duty").length, v.nodes("run").length > 0, v.history(WELL).length > 0, v.waiting.length], ada ? [1, 3, true, true, 1] : [0, 0, false, false, who === "scout" ? 1 : 0], who);
    assert.equal(v.nodes("member").length, 4, who);
    assert.equal(JSON.stringify([[...v.own], v.nodes("member"), who === "scout" ? [] : v.waiting]).includes("dig the well"), ada, who);
  }
  assert.deepEqual((yield* seenBy("ben")).history(WELL).map((h) => `${h.by} ${h.event}`), ["ada propose", "ada consent", "ben consent", "cyd consent"]);
}));
