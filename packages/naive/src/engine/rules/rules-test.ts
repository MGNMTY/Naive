// The rules layer (rules.design.ts): SHACL finds what is wrong between records, and a file of rules that could never find anything is refused.
//   node packages/naive/src/engine/rules/rules-test.ts                                     every case
//   node --test-name-pattern="Apache Jena" packages/naive/src/engine/rules/rules-test.ts   one case, by its name
// The records are made up and held in memory. Apache Jena was asked once, and its answers are kept (jena/ask.ts).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Cause, Effect, Exit, Tracer } from "effect";
import { check, type Found, graphOf, type RecordRow, type Value } from "./check.ts";
import { BUSINESSES, byChance, LINKS, plainly } from "./records-for-tests.ts";
import { type Asks, BadRules, BASE, readRules, type Rules } from "./rules.ts";

const here = (file: string): string => readFileSync(new URL(file, import.meta.url), "utf8"), TEXT = here("./interview.ttl");
const FIELDS: Asks = {
  contact: ["customer_type", "said_no_at"], outreach: ["contact", "channel", "status"], interview: ["contact", "came_from", "status", "consent_at", "starts_at"],
  need: ["wording", "target", "narrower_than"], interview_need: ["interview", "need", "unprompted"],
};
const load = (): Promise<Rules> => Effect.runPromise(readRules(TEXT, FIELDS));
const look = async (rows: readonly RecordRow[]): Promise<readonly Found[]> => Effect.runPromise(check(await load(), rows, LINKS));
const short = (found: readonly Found[]): readonly string[] => found.map((f) => `${f.rule} ${f.record}`);
const row = (type: string, id: string, fields: Record<string, Value> = {}): RecordRow => ({ type, id, fields });
const problems = async (text: string, fields: Asks = FIELDS): Promise<readonly string[]> => {
  const exit = await Effect.runPromiseExit(readRules(text, fields));
  if (Exit.isSuccess(exit)) return [];
  const error = Cause.squash(exit.cause);
  assert.ok(error instanceof BadRules, String(error));
  return error.problems;
};
/** Changes the file of rules, and fails when there was nothing to change. */
const changed = (from: string | RegExp, to: string): string => { const text = TEXT.replace(from, to); assert.notEqual(text, TEXT); return text; };

test("what is wrong between records that are each right is found, and said in words", async () => {
  const found = await look([
    row("contact", "p-1"), row("contact", "p-2"), row("contact", "p-3", { said_no_at: "2026-12-01T10:00:00Z" }),
    row("outreach", "o-1", { contact: "p-1", status: "sent" }), row("outreach", "o-2", { contact: "p-3", status: "sending" }),
    row("interview", "i-1", { contact: "p-2", came_from: "o-1", status: "booked" }), row("interview", "i-2", { contact: "p-1", status: "held" }), row("interview", "i-3", { contact: "p-1", status: "booked" }),
    row("need", "n-1", { target: true, narrower_than: "n-2" }), row("need", "n-2", { target: false, narrower_than: "n-1" }),
    row("interview_need", "i-3/n-1", { interview: "i-3", need: "n-1", unprompted: false }),
  ]);
  assert.deepEqual(short(found), ["a-no-is-kept contact/p-3", "held-with-consent interview/i-2", "no-circle-of-needs need/n-1", "no-circle-of-needs need/n-2", "shown-by-a-held-interview interview_need/i-3/n-1", "the-guest-who-was-invited interview/i-1", "the-target-is-shown need/n-1"]);
  assert.equal(found[1]!.says, "It was held, and nobody agreed to being recorded. Ask them now, or keep no words of it.");
  assert.deepEqual(found.filter((f) => !f.must).map((f) => f.rule), ["the-target-is-shown"]);
});

test("a business whose records are right hears nothing, and an empty one neither", async () => {
  assert.deepEqual(await look([]), []);
  assert.deepEqual(await look([
    row("contact", "p-1"), row("interview", "i-1", { contact: "p-1", status: "held", consent_at: "2026-12-02T10:00:00Z" }), row("need", "n-1", { target: true }),
    row("interview_need", "i-1/n-1", { interview: "i-1", need: "n-1", unprompted: true }),
  ]), []);
});

test("what was mended is not found again", async () => {
  const talk = (consent_at: string | null) => [row("contact", "p-1"), row("interview", "i-1", { contact: "p-1", status: "held", consent_at })];
  assert.deepEqual(short(await look(talk(null))), ["held-with-consent interview/i-1"]);
  assert.deepEqual(await look(talk("2026-12-02T10:00:00Z")), []);
});

test("rudof, Apache Jena and the rules in plain code find the same", async () => {
  const rules = await load(), shape = (address: string): string => rules.byShape.get(address)?.name ?? address;
  // Jena's own words, a line for each business: its number, then the address of the rule's part and of the record for each finding.
  const jena = here("./jena/answers.txt").trim().split("\n").map((line) => [...new Set(line.split("\t").slice(1).map((f) => { const [part = "", record = ""] = f.split(" "); return `${shape(part)} ${decodeURIComponent(record.replace(BASE, ""))}`; }))].sort());
  assert.equal(jena.length, BUSINESSES);
  let found = 0;
  for (let i = 0; i < BUSINESSES; i++) {
    const rows = byChance(i), its = [...short(await Effect.runPromise(check(rules, rows, LINKS)))].sort();
    assert.deepEqual(its, plainly(rows), `business ${i}, in plain code`);
    assert.deepEqual(its, jena[i], `business ${i}, by Apache Jena`);
    found += its.length;
  }
  assert.ok(found > 500, `${found} found`);
});

test("a file of rules that could never find anything is refused, with everything that is wrong at once", async () => {
  assert.match((await problems("this is no file"))[0]!, /^it is not a file of rules/);
  assert.deepEqual(await problems("@prefix sh: <http://www.w3.org/ns/shacl#> ."), ["it holds no rule"]);
  assert.match((await problems(changed("interview:consent_at", "interview:consented"))).join(), /interview\.consented: there is no such field/);
  assert.match((await problems(TEXT.replaceAll("https://naive.example/need#target> true", "https://naive.example/wish#target> true"))).join(), /wish: there is no such record type/);
  const two = await problems(changed("sh:targetClass n:interview_need ;", "").replace(/ ;\n {2}sh:message "It was held[^"]*"/, ""));
  assert.deepEqual(two.map((p) => p.split(",")[0]), ["held-with-consent: it does not say in words what is wrong", "shown-by-a-held-interview: it does not say which records it is about"]);
  assert.match((await problems(changed("<https://naive.example/need#narrower_than>+", "need:narrower_than+"))).join(), /no-circle-of-needs: its question cannot be asked/);
});

test("a part of SHACL that was not compared with another engine is refused by its name", async () => {
  assert.deepEqual(await problems(changed("sh:minCount 1", "sh:minLength 1")), ["sh:minLength: Naive does not run this part of SHACL"]);
  assert.deepEqual(await problems(changed("sh:hasValue \"held\" ;\n", "sh:hasValeu \"held\" ;\n")).then((p) => p[0]), "sh:hasValeu: Naive does not run this part of SHACL");
});

test("a part with no name, two sentences in one rule, and a rule that asks nothing are refused", async () => {
  const PREFIXES = TEXT.slice(TEXT.indexOf("@prefix"), TEXT.indexOf("rule:held")), rule = (body: string) => `${PREFIXES}rule:x a sh:NodeShape ; sh:targetClass n:interview ; ${body} .`;
  assert.match((await problems(rule('sh:property [ sh:path interview:status ; sh:minCount 1 ; sh:message "No status." ]'))).join(), /x: a part under sh:property has no name/);
  assert.match((await problems(rule('sh:property rule:y .\nrule:y sh:path interview:status ; sh:minCount 1 ; sh:message "One.", "Two."'))).join(), /x: it says 2 different things/);
  assert.match((await problems(rule('sh:message "Nothing."'))).join(), /x: it asks nothing of a record/);
});

test("two writes at once that are each right are found afterwards when they are wrong together", async () => {
  const needs = (one: string | null, two: string | null) => [row("need", "n-1", { target: false, narrower_than: one }), row("need", "n-2", { target: false, narrower_than: two })];
  assert.deepEqual([await look(needs("n-2", null)), await look(needs(null, "n-1"))], [[], []]);
  assert.deepEqual(short(await look(needs("n-2", "n-1"))), ["no-circle-of-needs need/n-1", "no-circle-of-needs need/n-2"]);
});

test("only the fields that a rule names are read", async () => {
  const { asks } = await load();
  assert.deepEqual(asks, { contact: ["said_no_at"], interview: ["came_from", "consent_at", "contact", "status"], interview_need: ["interview", "need", "unprompted"], need: ["narrower_than", "target"], outreach: ["contact", "status"] });
  const graph = graphOf([row("contact", "p-1", { email: "test-guest@example.com" }), row("need", "n-1", { wording: "a sentence somebody said", target: false }), row("transcript", "t-1", { words: "a sentence" })], LINKS, asks);
  assert.ok(graph.includes("contact/p-1") && graph.includes("need/n-1"));
  assert.doesNotMatch(graph, /example\.com|sentence|transcript/);
});

test("a word with quotes, breaks and brackets stays a word", async () => {
  const odd = 'a "quoted"\\ word\r\n. <https://naive.example/x> a <y> .';
  assert.deepEqual(short(await look([row("contact", "p-1> <x é", { said_no_at: odd }), row("outreach", "o-1", { contact: "p-1> <x é", status: "sending" })])), ["a-no-is-kept contact/p-1> <x é"]);
});

test("records that cannot be checked are never said to be right", async () => {
  const exit = await Effect.runPromiseExit(check(await load(), [row("contact", "p-1", { said_no_at: Number.NaN })], LINKS));
  assert.ok(Exit.isFailure(exit));
  assert.equal((Cause.squash(exit.cause) as { _tag: string })._tag, "NotChecked");
});

test("five thousand records are checked in under five seconds", async () => {
  const rows = byChance(3, 400), rules = await load(), began = performance.now(), found = await Effect.runPromise(check(rules, rows, LINKS)), took = performance.now() - began;
  assert.ok(rows.length > 5000, `${rows.length} records`);
  assert.equal(found.length, plainly(rows).length);
  assert.ok(took < 5000, `it took ${Math.round(took)} ms`);
});

test("a check is one span, with the version of the rules and two counts, and no record", async () => {
  const spans: Tracer.NativeSpan[] = [], tracer = Tracer.make({ span: (options) => { const span = new Tracer.NativeSpan(options); spans.push(span); return span; } }), rules = await load(), rows = byChance(1);
  const found = await Effect.runPromise(check(rules, rows, LINKS).pipe(Effect.provideService(Tracer.Tracer, tracer)));
  assert.deepEqual(spans.map((s) => [s.name, Object.fromEntries(s.attributes)]), [["rules.check", { "rules.version": rules.version, "rules.records": rows.length, "rules.found": found.length }]]);
});

test("any change to the text of the rules is a new version", async () => {
  const [one, again, other] = await Promise.all([load(), load(), Effect.runPromise(readRules(changed("It was held", "It took place")))]);
  assert.equal(one.version, again.version);
  assert.notEqual(one.version, other.version);
});
