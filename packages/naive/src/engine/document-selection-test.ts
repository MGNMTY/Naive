// Acceptance tests for which records a section reads (build section-filter). Frozen: a builder fills the bodies in
// document-selection.ts, puts `where`, `everyone` and `because` on a section in the catalog's schema, and makes both
// renders use them, until these pass, and never edits this file. One test per case that met the gap, then the refusals.
//
// Until the build, every body in document-selection.ts fails with `not built (section-filter)`, and that thrown error
// is the only failure the step in the root test.ts takes as owed (packages/daedalus/src/testing/owed-by-build.ts). No
// assertion here carries those words: a failing assertion says what was wrong and nothing else, so a wrong build is red.
//
// The owner has not chosen the shape of a condition, whether the privacy rule refuses or warns, who supplies the
// subject, or what an empty result shows. These tests hold the proposal as written. A different choice is an
// amendment to the build's spec, and these tests are cut again.
//
// Every party here is a test party of the business Magnanimity and says so in its name. The store in the last test
// is a stand-in that records what it is asked: it proves which questions are asked, not that Postgres answers them.
// That is ../store/postgres/shape/fills-test.ts, on a real database.
//   node --test packages/naive/src/engine/document-selection-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect, Layer, Redacted } from "effect";
import { VentureFs, writeJson } from "../core/effect/fs.ts";
import { runPromise } from "../core/effect/run.ts";
import { readDataModel } from "../records/index.ts";
import { type Is, type Kept, Records, type Session } from "../store/postgres/records.ts";
import { shapeOfRecords } from "../store/postgres/shape/all-tables.ts";
import { aboutParty, type TypeRefs } from "../checks/check-document-exposure.ts";
import { catalog } from "./documents.ts";
import { render } from "./render-document.ts";
import {
  asksOf, findingsFor, keeps, NONE_LINE, refusalFor, relatedAsks, selected, selectionOf, subjectOf, whenEmpty,
  type Condition, type Model, type Related, type SelectingKind, type SelectingSection, type Selection, type Subject, type SubjectOf,
} from "./document-selection.ts";

// The real data model and the real tables: a condition is held to the columns a record type really has.
const records = readDataModel().records as readonly TypeRefs[];
const tables = new Map(shapeOfRecords().tables.map((t) => [t.type, t.columns.map((c) => c.field)] as const));
const model: Model = {
  refsOf: (type) => records.find((r) => r.id === type)?.refs ?? [],
  columnsOf: (type) => tables.get(type) ?? null,
};
const about = aboutParty(records);
const OUTSIDE = ["investor", "lender", "advisor", "counsel", "customer", "partner", "supplier", "regulator", "public"];

const section = (id: string, from: string, more: { where?: readonly Condition[]; everyone?: true; because?: string; optional?: boolean } = {}): SelectingSection =>
  ({ id, title: id, from, ...more }) as unknown as SelectingSection;
const kind = (id: string, audience: readonly string[], sections: readonly SelectingSection[]): SelectingKind =>
  ({ id, title: id, audience, sections }) as unknown as SelectingKind;
const rules = (k: SelectingKind): readonly string[] => findingsFor([k], model, OUTSIDE, about).map((f) => `${f.section}: ${f.rule}`);

const DOCUMENT = "artifacts/client-service-agreement-reading-copy-for-customer.json";
const named = (party: string): SubjectOf => subjectOf({ path: DOCUMENT, readers: [`parties/${party}.json`] });
const subjectFor = (party: string): Subject => {
  const got = named(party);
  assert.equal(got._tag, "Subject", `the subject is the one party the document's own record names, and got ${JSON.stringify(got)}`);
  return (got as Extract<SubjectOf, { _tag: "Subject" }>).subject;
};
const selection = (s: SelectingSection, type: string, what: string): Selection => {
  const got = selectionOf(s, type, model);
  assert.notEqual(got, null, `${what}, and the section reads every ${type} as it does today`);
  return got as Selection;
};
const sorted = (asks: readonly Readonly<Record<string, Is>>[]): string[] => asks.map((a) => JSON.stringify(Object.entries(a).sort())).sort();

// (a) Privacy. Service Delivery: a document for one client.
const ENGAGEMENTS = "service-delivery/engagements/*.json";
const unbound = section("engagement", ENGAGEMENTS);
const bound = section("engagement", ENGAGEMENTS, { where: [{ field: "client", subject: true }] });
const engagementA = { id: "test-engagement-a", client: "test-client-a-customer", title: "Test engagement for Test Client A (a test party)" };
const engagementB = { id: "test-engagement-b", client: "test-client-b-customer", title: "Test engagement for Test Client B (a test party)" };

test("(a) privacy: a document for a customer may not gather every client's engagements", () => {
  assert.deepEqual(rules(kind("client-service-agreement", ["customer", "counsel"], [unbound])), ["engagement: unbound-outside-section"],
    `a kind written for a customer gathers every service-engagement, a record type about a party, with no subject, and nothing refuses it`);
  assert.deepEqual(rules(kind("client-service-agreement", ["customer", "counsel"], [bound])), [],
    `the same section bound to the document's subject passes`);
  assert.deepEqual(rules(kind("delivery-sop", ["team"], [unbound])), [],
    `a document for the team alone may gather every engagement, because nobody outside reads it`);
});

test("(a) privacy: a document for Test Client A reads Test Client A's engagements and no other client's", () => {
  const s = selection(bound, "service-engagement", "a section bound to the subject selects by it");
  assert.deepEqual(s, { type: "service-engagement", fixed: [], bound: [{ field: "client", reach: { _tag: "Through", type: "customer", party: "party" } }] },
    `client points at a customer record, which names its party in its party field`);
  const a = subjectFor("test-client-a");
  assert.deepEqual(relatedAsks(s, a), [{ type: "customer", match: { party: "test-client-a" } }],
    `the customer records that name the subject are asked for first`);
  const related: Related = { customer: ["test-client-a-customer"] };
  assert.deepEqual(asksOf(s, a, related), [{ client: "test-client-a-customer" }], `the store is asked for the engagements of the subject's customer record only`);
  assert.equal(keeps(s, a, related, engagementA), true, `Test Client A's engagement is in Test Client A's document`);
  assert.equal(keeps(s, a, related, engagementB), false, `Test Client B's engagement is not in Test Client A's document`);
});

// The real render, on the real catalog. It may end in one of two ways and no other. Either the pure rule refuses this
// render and the render is refused with the same rule, by name, or the rule refuses nothing and the copy for Test
// Partner A is word for word the copy of a business in which Test Partner B's sale was never recorded: no row, no
// file name in a footnote, no count. A refusal the rule did not ask for fails, and so does a copy the rule refuses.
// Pull request 1856 shows the leak on main: today the render is not refused and the copy shows Test Partner B's sale.
test("(a) privacy, a real render: the partner program for one test partner does not show what another test partner referred", () => {
  const AT = "2026-12-26T00:00:00Z";
  const RECORD = "artifacts/partner-program-reading-copy-for-partner.json";
  const READERS = ["parties/test-partner-a.json"];
  const program = catalog().kinds.find((k) => k.id === "partner-program") as unknown as SelectingKind;
  assert.notEqual(program, undefined, "the catalog has no partner program");
  // What the rule says of this render, before anything is rendered: the subject the document's own record names, what
  // is wrong with the kind as the catalog holds it, and whether that refuses the render.
  const owed = refusalFor(program, subjectOf({ path: RECORD, readers: READERS }), findingsFor([program], model, OUTSIDE, about));
  // The business Magnanimity with the sales of the partners named, rendered for Test Partner A.
  const rendered = Effect.fn("rendered")(function* (sales: readonly string[]) {
    const fs = yield* VentureFs;
    const tmp = yield* fs.makeTempDirectory("document-selection-test-");
    const v = join(tmp, "magnanimity");
    const write = (rel: string, body: unknown) => writeJson(join(v, rel), body);
    yield* write("venture.json", { id: "magnanimity", name: "Magnanimity" });
    yield* write("people/people.json", { people: [{ id: "test-person-owner", name: "Test Person Owner" }] });
    for (const x of ["a", "b"]) yield* write(`parties/test-partner-${x}.json`, { id: `test-partner-${x}`, kind: "organization", name: `Test Partner ${x.toUpperCase()} (a test party)` });
    for (const x of sales) {
      const X = x.toUpperCase();
      yield* write(`sales/opportunities/test-referral-${x}.json`, { id: `test-referral-${x}`, title: `Test Client ${X} (a test party), referred by Test Partner ${X}`, source: "partner", pipeline_stage: "qualified", customer: `test-client-${x}` });
      // A person cleared these fields for a partner, so the field limit, the only limit today, lets them through.
      yield* write(`sales/opportunities/test-referral-${x}.visibility.json`, { fields: Object.fromEntries(["title", "source", "pipeline_stage"].map((f) => [f, { visibility: "partner", approved_by: "Test Person Owner" }])) });
    }
    // The document's own record says who it is for: Test Partner A.
    yield* write(RECORD, { id: "partner-program-reading-copy-for-partner", readers: READERS });
    const refused = yield* render(v, "partner-program", "md", { now: AT, audience: "partner" }).pipe(Effect.as(null), Effect.catchTag("Refused", (r) => Effect.succeed(r.rule)));
    const out = join(v, "artifacts/partner-program-reading-copy-for-partner.md");
    const copy = (yield* fs.exists(out)) ? yield* fs.readText(out) : "";
    yield* fs.remove(tmp);
    return { refused, copy };
  });
  return runPromise(Effect.all({ both: rendered(["a", "b"]), alone: rendered(["a"]) })).then(({ both, alone }) => {
    if (both.refused !== null) {
      assert.notEqual(owed, null, `the render was refused with ${both.refused}, and the rule refuses nothing for this document`);
      assert.ok(owed?.rule === "unbound-outside-section" || owed?.rule === "no-subject", `the rule refuses this render with ${owed?.rule}, which is neither unbound-outside-section nor no-subject`);
      assert.equal(both.refused, owed?.rule, "the render was refused, and not with the rule that refuses it");
      assert.equal(both.copy, "", "a refused render wrote a copy all the same");
      return;
    }
    assert.equal(owed, null, `the rule refuses this render with ${owed?.rule}, and the render wrote a copy`);
    assert.equal(alone.refused, null, `the same render with Test Partner A's sale alone was refused: ${alone.refused}`);
    assert.ok(both.copy.includes("Test Partner A (a test party)"), `the copy does not say it is for Test Partner A: ${both.copy.slice(0, 300)}`);
    assert.ok(!both.copy.includes("Test Client B"), "the partner program of Magnanimity, written for Test Partner A (a test party), shows the opportunity that Test Partner B referred");
    assert.ok(!both.copy.includes("Test Partner B"), "the copy for Test Partner A names Test Partner B");
    assert.ok(!both.copy.includes("test-referral-b"), "the copy for Test Partner A names the file of Test Partner B's sale in a footnote");
    assert.equal(both.copy, alone.copy, "the copy for Test Partner A differs from the copy of a business where Test Partner B's sale was never recorded, so it still shows that the sale exists: a row, a file name or a count");
  });
});

// (b) External Relationships: only the referral partners, in a document that goes outside the business.
const PARTNERS = "relationships/partners/*.json";
const referralPartners: readonly Condition[] = [{ field: "kind", in: ["partner", "reseller"] }, { field: "status", is: "active" }];

test("(b) external relationships: a section reads only the active referral partners", () => {
  const s = selection(section("who", PARTNERS, { where: referralPartners }), "partner", "a section may pick a record type's entries by a list of values");
  assert.deepEqual(s, { type: "partner", fixed: [{ field: "kind", among: ["partner", "reseller"] }, { field: "status", among: ["active"] }], bound: [] },
    `a fixed value is a list of one, and a list of values is kept in the order written`);
  assert.deepEqual(sorted(asksOf(s, null, {})), sorted([{ kind: "partner", status: "active" }, { kind: "reseller", status: "active" }]),
    `one question for the store per listed value`);
  assert.equal(keeps(s, null, {}, { id: "test-partner-a", kind: "reseller", status: "active" }), true, `an active reseller is a referral partner`);
  assert.equal(keeps(s, null, {}, { id: "test-regulator", kind: "government-body", status: "active" }), false, `a regulator is not shown in the partner program`);
  assert.equal(keeps(s, null, {}, { id: "test-partner-old", kind: "partner", status: "retired" }), false, `a retired partner is not shown`);
});

test("(b) external relationships: naming other partners to a partner must be stated, with a reason", () => {
  const program = (more: { everyone?: true; because?: string }) => kind("partner-program", ["partner", "founder"], [section("who", PARTNERS, { where: referralPartners, ...more })]);
  assert.deepEqual(rules(program({})), ["who: unbound-outside-section"],
    `picking the referral partners does not bind the section to one party, so a partner would still read who the other partners are`);
  assert.deepEqual(rules(program({ everyone: true })), ["who: everyone-without-a-reason"], `everyone needs a reason a person wrote`);
  assert.deepEqual(rules(program({ everyone: true, because: "The business names its referral partners in public." })), [], `everyone with a reason passes`);
});

// (c) Customer Service: only the approved, customer-facing knowledge articles.
test("(c) customer service: the FAQ reads only the approved knowledge articles meant for customers", () => {
  const faq = section("questions", "capabilities/knowledge-articles/*.json", { where: [{ field: "status", is: "approved" }, { field: "audience", in: ["customer", "public"] }] });
  const s = selection(faq, "knowledge-article", "a section may pick the approved articles meant for customers");
  assert.deepEqual(sorted(asksOf(s, null, {})), sorted([{ status: "approved", audience: "customer" }, { status: "approved", audience: "public" }]),
    `one question per audience, each for approved articles only`);
  assert.equal(keeps(s, null, {}, { id: "test-article-1", status: "approved", audience: "customer" }), true, `an approved article for customers is shown`);
  assert.equal(keeps(s, null, {}, { id: "test-article-2", status: "draft", audience: "customer" }), false, `a draft is not shown`);
  assert.equal(keeps(s, null, {}, { id: "test-article-3", status: "approved", audience: "internal" }), false, `an internal article is not shown`);
  assert.deepEqual(rules(kind("faq", ["customer", "public"], [faq])), [], `a knowledge article is not about a party, so the FAQ needs no subject`);
});

// (d) Human Capital: policies picked by topic.
test("(d) human capital: the handbook reads the approved policies of one topic", () => {
  const leave = section("leave", "legal/policies/*.json", { where: [{ field: "topic", is: "labour" }, { field: "status", is: "approved" }] });
  const s = selection(leave, "policy", "a section may pick policies by topic");
  assert.deepEqual(asksOf(s, null, {}), [{ topic: "labour", status: "approved" }], `one question, for the approved labour policies`);
  assert.equal(keeps(s, null, {}, { id: "test-policy-leave", topic: "labour", status: "approved" }), true, `an approved labour policy is shown`);
  assert.equal(keeps(s, null, {}, { id: "test-policy-pricing", topic: "pricing", status: "approved" }), false, `a pricing policy is not shown under leave`);
  assert.deepEqual(rules(kind("employee-handbook", ["team"], [leave])), [], `a handbook for the team passes`);
});

// The refusals.
test("refusal: a render with no subject is refused and never falls back to every record", () => {
  const agreement = kind("client-service-agreement", ["customer", "counsel"], [bound]);
  const none: SubjectOf = { _tag: "NoSubject", why: "no-reader" };
  assert.equal(refusalFor(agreement, none, [])?.rule, "no-subject", `a kind with a section bound to the subject is rendered with no subject, and nothing refuses it`);
  const s = selection(bound, "service-engagement", "a section bound to the subject selects by it");
  assert.deepEqual(asksOf(s, null, {}), [], `with no subject the store is asked nothing`);
  assert.equal(keeps(s, null, {}, engagementA), false, `with no subject no record is kept, not every record`);
  assert.equal(refusalFor(kind("faq", ["customer", "public"], [section("offers", "service-delivery/offers/*.json")]), none, []), null,
    `a kind with no bound section needs no subject`);
});

test("refusal: the subject comes from the document's own record, and from nowhere else", () => {
  const a = named("test-client-a");
  assert.deepEqual(a._tag === "Subject" ? { party: a.subject.party, document: a.subject.document } : a, { party: "test-client-a", document: DOCUMENT },
    `the one party the document's record lists as its reader is its subject`);
  assert.deepEqual(subjectOf(null), { _tag: "NoSubject", why: "no-document-record" }, `no record, no subject`);
  assert.deepEqual(subjectOf({ path: DOCUMENT }), { _tag: "NoSubject", why: "no-reader" }, `a record that names nobody gives no subject`);
  assert.deepEqual(subjectOf({ path: DOCUMENT, readers: ["parties/test-client-a.json", "parties/test-client-b.json"] }), { _tag: "NoSubject", why: "several-readers" },
    `a document for two parties has no one subject`);
  assert.deepEqual(subjectOf({ path: DOCUMENT, readers: ["../customers/test-client-a.json"] }), { _tag: "NoSubject", why: "not-a-party" },
    `a reader that is not a party record is no subject`);
});

test("refusal: a catalog with a broken section is refused before any record is read", () => {
  const broken = kind("client-service-agreement", ["customer"], [unbound]);
  const found = findingsFor([broken], model, OUTSIDE, about);
  assert.equal(found.length, 1, `the unbound section is found`);
  assert.equal(refusalFor(broken, named("test-client-a"), found)?.rule, "unbound-outside-section",
    `a kind with an unbound outside section is refused even when a subject is given: the privacy rule is a refusal, not a warning`);
});

test("refusal: a condition the database cannot answer is refused by name", () => {
  const one = (id: string, from: string, where: readonly Condition[]) => rules(kind("test-document", ["team"], [section(id, from, { where })]));
  assert.deepEqual(one("fee", PARTNERS, [{ field: "fee", is: "x" }]), ["fee: kept-whole"], `a partner's fee is kept whole in rest, with no column of its own`);
  assert.deepEqual(one("nowhere", PARTNERS, [{ field: "no_such_field", is: "x" }]), ["nowhere: kept-whole"], `a field the record type does not have is no column`);
  assert.deepEqual(one("impacts", "decisions/*.impact.json", [{ field: "decision", is: "x" }]), ["impacts: no-table"], `a record type with no table of its own cannot be asked`);
  assert.deepEqual(one("topic", "legal/policies/*.json", [{ field: "topic", subject: true }]), ["topic: subject-field-not-a-party"], `a policy's topic points at no party`);
  assert.deepEqual(one("none", PARTNERS, [{ field: "kind", in: [] }]), ["none: empty-list"], `a list with no value would read nothing`);
  assert.deepEqual(rules(kind("test-document", ["customer"], [section("both", ENGAGEMENTS, { where: [{ field: "client", subject: true }], everyone: true, because: "A test." })])),
    ["both: bound-and-everyone"], `a section is bound to one party or open to everyone, not both`);
});

test("refusal: the database selects, and every record of a type is never read to be filtered after", () => {
  const who: Session = { business: "magnanimity", person: "test-person-owner", via: null, key: Redacted.make("a-test-key") };
  const rows: Readonly<Record<string, readonly { readonly id: string; readonly value: Readonly<Record<string, Is>> }[]>> = {
    customer: [{ id: "test-client-a-customer", value: { party: "test-client-a" } }, { id: "test-client-b-customer", value: { party: "test-client-b" } }],
    "service-engagement": [{ id: engagementA.id, value: engagementA }, { id: engagementB.id, value: engagementB }],
  };
  const asked: string[] = [];
  let listed = 0;
  const kept = (type: string, r: { readonly id: string; readonly value: Readonly<Record<string, Is>> }): Kept =>
    ({ type, id: r.id, n: 1, value: r.value, person: "test-person-owner", via: null, approved: true, alone: true, despite: null, at: "2026-12-26T00:00:00Z", shaken: [] });
  const standIn = {
    as: <A, E, R>(_who: Session, work: Effect.Effect<A, E, R>) => work,
    list: () => Effect.sync(() => { listed++; return [] as readonly Kept[]; }),
    only: (_who: Session, type: string, match: Readonly<Record<string, Is>>) => Effect.sync(() => {
      asked.push(`${type} ${JSON.stringify(match)}`);
      return (rows[type] ?? []).filter((r) => Object.entries(match).every(([f, is]) => (f === "id" ? r.id : r.value[f]) === is)).map((r) => kept(type, r));
    }),
  } as unknown as typeof Records.Service;
  const s: Selection = { type: "service-engagement", fixed: [], bound: [{ field: "client", reach: { _tag: "Through", type: "customer", party: "party" } }] };
  const a = named("test-client-a");
  const subject = a._tag === "Subject" ? a.subject : null;
  return Effect.runPromise(selected(who, s, subject).pipe(Effect.provide(Layer.succeed(Records, standIn)))).then((got) => {
    assert.deepEqual(got.map((r) => r.id), [engagementA.id], `the store returns Test Client A's engagement and no other`);
    assert.deepEqual(asked, ['customer {"party":"test-client-a"}', 'service-engagement {"client":"test-client-a-customer"}'],
      `the customer records naming the subject are asked for first, then the engagements of those`);
    assert.equal(listed, 0, `a selecting section never reads a whole record type`);
  });
});

test("an empty result says so in one line and owes nobody anything", () => {
  const picked = (optional: boolean) => section("leave", "legal/policies/*.json", { where: [{ field: "topic", is: "labour" }], optional });
  assert.deepEqual(whenEmpty(picked(false)), { _tag: "Says", line: NONE_LINE }, `a section that selected and found nothing says none is on record, and is not listed as still to prepare`);
  assert.deepEqual(whenEmpty(picked(true)), { _tag: "Omitted" }, `an optional section that found nothing is left out, as today`);
});
