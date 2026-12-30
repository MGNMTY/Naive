// The section filter on the real folder render (build section-filter): each bug of the model
// docs/master/B9-documents-and-snapshots/models/subject/ is tried on a business folder and does not happen, a record
// withheld whole leaves nothing in a copy sent outside, and a section that selected nothing says so.
//
// Every party here is a test party of the business Magnanimity and says so in its name.
//   node --test packages/naive/src/engine/document-selection-render-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect, Layer, Redacted } from "effect";
import { VentureFs, writeJson } from "../core/effect/fs.ts";
import { runPromise } from "../core/effect/run.ts";
import type { DocumentCatalog } from "../records/types/records.d.ts";
import { type Kept, Records, type Session } from "../store/postgres/records.ts";
import { ASK_LIMIT, NONE_LINE, outsideOf, recordModel, refusalOf, selected, subjectOf, whoseOf, type EveryParty, type Selection, type Subject } from "./document-selection.ts";
import { audienceClearances, catalog, type Section } from "./documents.ts";
import { compose, render } from "./render-document.ts";

const AT = "2026-12-26T00:00:00Z";
const RECORD = "artifacts/test-agreement-reading-copy-for-customer.json";
const A = "Test Client A (a test party)", B = "Test Client B (a test party)";

/** The real catalog with one more kind, written for a customer, whose sections are the ones given. */
const withKind = (sections: readonly Section[]): DocumentCatalog => {
  const c = catalog();
  const memo = c.kinds.find((k) => k.id === "memo");
  assert.ok(memo);
  c.kinds.push({ ...memo, id: "test-agreement", title: "Test agreement", audience: ["customer", "team"], sections: [...sections] });
  return c;
};
const table = (more: Partial<Section>): Section =>
  ({ id: "engagement", title: "Engagement", from: "service-delivery/engagements/*.json", as: "table", columns: [{ title: "Engagement", field: "title" }], ...more }) as Section;
const bound = table({ where: [{ field: "client", subject: true }] });

/** The business with a customer record and an engagement for each test client. The title is cleared for a customer. */
const business = Effect.fn("business")(function* (readers: readonly string[] | null) {
  const fs = yield* VentureFs;
  const v = join(yield* fs.makeTempDirectory("document-selection-render-test-"), "magnanimity");
  const write = (rel: string, body: unknown) => writeJson(join(v, rel), body);
  yield* write("venture.json", { id: "magnanimity", name: "Magnanimity" });
  yield* write("people/people.json", { people: [{ id: "test-person-owner", name: "Test Person Owner" }] });
  for (const [x, name] of [["a", A], ["b", B]] as const) {
    yield* write(`parties/test-client-${x}.json`, { id: `test-client-${x}`, kind: "organization", name });
    yield* write(`customers/test-client-${x}-customer.json`, { id: `test-client-${x}-customer`, name, party: `test-client-${x}` });
    yield* write(`service-delivery/engagements/test-engagement-${x}.json`, { id: `test-engagement-${x}`, client: `test-client-${x}-customer`, title: `Work for ${name}` });
    yield* write(`service-delivery/engagements/test-engagement-${x}.visibility.json`, { fields: { title: { visibility: "partner", approved_by: "Test Person Owner" } } });
  }
  if (readers !== null) yield* write(RECORD, { id: "test-agreement-reading-copy-for-customer", readers });
  return v;
});
/** What a render came to: the rule that refused it, and the copy it wrote. */
const outcome = Effect.fn("outcome")(function* (v: string, from: DocumentCatalog, kind = "test-agreement", audience: string | null = "customer") {
  const fs = yield* VentureFs;
  const rule = yield* render(v, kind, "md", { now: AT, from, ...(audience ? { audience } : {}) }).pipe(Effect.as(null), Effect.catchTag("Refused", (r) => Effect.succeed(r.rule)));
  const out = join(v, `artifacts/${kind}-reading-copy${audience ? `-for-${audience}` : ""}.md`);
  return { rule, copy: (yield* fs.exists(out)) ? yield* fs.readText(out) : null };
});

test("SubjectNoBinding: a kind for someone outside that gathers every party's records is refused, with a subject or without, for an outside audience and for none named", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* business(["parties/test-client-a.json"]);
    const unbound = withKind([table({})]);
    assert.deepEqual(yield* outcome(v, unbound), { rule: "unbound-outside-section", copy: null });
    assert.deepEqual(yield* outcome(v, unbound, "test-agreement", null), { rule: "unbound-outside-section", copy: null }, "a copy for everyone the kind names is a copy for a customer");
    const own = yield* outcome(v, unbound, "test-agreement", "team");
    assert.equal(own.rule, null, "the business's own people read their own records");
    assert.ok(own.copy?.includes(A) && own.copy.includes(B), own.copy ?? "");
    const open = yield* outcome(v, withKind([table({ everyone: true, because: "A test reason." })]));
    assert.ok(open.rule === null && open.copy?.includes(B), "a section stated open to everyone with a reason shows every record");
    assert.equal((yield* outcome(v, withKind([table({ everyone: true })]))).rule, "everyone-without-a-reason");
  })));

test("SubjectFallsBack: a document that names no one party is refused and writes nothing, and never falls back to every record", () =>
  runPromise(Effect.gen(function* () {
    for (const readers of [null, [], ["parties/test-client-a.json", "parties/test-client-b.json"], ["customers/test-client-a-customer.json"]])
      assert.deepEqual(yield* outcome(yield* business(readers), withKind([bound])), { rule: "no-subject", copy: null }, JSON.stringify(readers));
    const stranger = yield* outcome(yield* business(["parties/test-client-nobody.json"]), withKind([bound]));
    assert.equal(stranger.rule, null);
    assert.ok(!stranger.copy?.includes(A) && !stranger.copy?.includes(B), "a party with no customer record has no engagements, and not everyone's");
  })));

// A party a caller chose has the fields of a subject and is not one: only `subjectOf` makes a Subject. The type gate
// (packages/naive/src/checks/check-types.ts) fails here if a plain object ever becomes assignable.
const chosenByACaller: { readonly party: string; readonly document: string } extends Subject ? true : false = false;

test("SubjectFromRequest: the copy is for the party the document's own record names, whoever the request names", () =>
  runPromise(Effect.gen(function* () {
    assert.equal(chosenByACaller, false);
    const v = yield* business(["parties/test-client-a.json"]);
    const { md, cited } = yield* compose(v, "test-agreement", { at: AT, audience: "customer", readers: [B], from: withKind([bound]) });
    assert.ok(md.includes(`Written for Customer: ${B}.`), "the request named Test Client B for the title block");
    assert.ok(md.includes(`| Work for ${A}`) && !md.includes(`Work for ${B}`), md);
    assert.deepEqual([...cited.keys()], ["service-delivery/engagements/test-engagement-a.json"], "no record of Test Client B is cited");
    assert.ok(!md.includes("test-engagement-b"), "nor is its file named");
  })));

test("SubjectTwoStatements: a record written again while the render runs is never printed as the other party's", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* business(["parties/test-client-a.json"]);
    const fs = yield* VentureFs;
    const file = join(v, "service-delivery/engagements/test-engagement-a.json");
    let reads = 0;
    // The moment the engagement has been read once, it becomes Test Client B's.
    const moving: typeof VentureFs.Service = { ...fs, readText: (path) => fs.readText(path).pipe(Effect.tap(() => {
      if (path !== file) return Effect.void;
      reads++;
      return fs.writeText(file, JSON.stringify({ id: "test-engagement-a", client: "test-client-b-customer", title: `Secret work for ${B}` }));
    })) };
    const { md } = yield* compose(v, "test-agreement", { at: AT, audience: "customer", from: withKind([bound]) }).pipe(Effect.provideService(VentureFs, moving));
    assert.equal(reads, 1, "the body that is judged is the body that is printed");
    assert.ok(md.includes(`Work for ${A}`) && !md.includes("Secret work"), md);
  })));

test("a record withheld whole leaves nothing in a copy sent outside, and a record's visibility file is not a record", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* business(["parties/test-client-a.json"]);
    const from = withKind([table({ everyone: true, because: "A test reason." })]);
    const fs = yield* VentureFs;
    const folder = join(v, "service-delivery/engagements");
    yield* fs.remove(join(folder, "test-engagement-b.visibility.json"));
    const withheld = (yield* compose(v, "test-agreement", { at: AT, audience: "customer", from })).md;
    yield* fs.remove(join(folder, "test-engagement-b.json"));
    const never = (yield* compose(v, "test-agreement", { at: AT, audience: "customer", from })).md;
    assert.equal(withheld, never, "no row, no file name in a footnote and no count");
    assert.ok(never.includes(`Work for ${A}`) && !never.includes("visibility.json"), never);
  })));

test("a section that selected nothing says so and is not listed as still to prepare, and an optional one is left out", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* business(null);
    const leave = { id: "leave", title: "Leave", from: "legal/policies/*.json", field: "title", where: [{ field: "topic", is: "labour" }] } as Section;
    const { md } = yield* compose(v, "test-agreement", { at: AT, audience: "customer", from: withKind([leave, { ...leave, id: "more", title: "More leave", optional: true }]) });
    assert.ok(md.includes(`## Leave\n\n${NONE_LINE}`), md);
    assert.ok(!md.includes("Still to prepare") && !md.includes("More leave"), md);
  })));

test("a condition the store cannot answer refuses the render, for the business's own copy too", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* business(null);
    assert.equal((yield* outcome(v, withKind([table({ where: [{ field: "no_such_field", is: "x" }] })]), "test-agreement", "team")).rule, "kept-whole");
  })));

test("the store is asked no more than its limit of questions for one section", () => {
  const who: Session = { business: "magnanimity", person: "test-person-owner", via: null, key: Redacted.make("a-test-key") };
  let asked = 0;
  const standIn = {
    as: <X, E, R>(_who: Session, work: Effect.Effect<X, E, R>) => work,
    only: () => Effect.sync(() => { asked++; return [] as readonly Kept[]; }),
  } as unknown as typeof Records.Service;
  const of = (n: number): Selection => ({ type: "policy", fixed: [{ field: "topic", among: Array.from({ length: n }, (_, i) => `test-topic-${i}`) }], bound: [] });
  const ask = (n: number) => selected(who, of(n), null).pipe(Effect.as("answered"), Effect.catchTag("Refused", (r) => Effect.succeed(r.rule)), Effect.provide(Layer.succeed(Records, standIn)));
  return Effect.runPromise(Effect.gen(function* () {
    assert.equal(yield* ask(ASK_LIMIT), "answered");
    assert.equal(asked, ASK_LIMIT);
    assert.equal(yield* ask(ASK_LIMIT + 1), "too-many-questions");
    assert.equal(asked, ASK_LIMIT, "a refused section asks nothing");
  }));
});

// The real catalog, on a business with two test partners. Each referred one sale, and one sale names no partner.
const PARTNER_COPY = "artifacts/partner-program-reading-copy-for-partner.json";
const referrals = Effect.fn("referrals")(function* () {
  const fs = yield* VentureFs;
  const v = join(yield* fs.makeTempDirectory("partner-program-render-test-"), "magnanimity");
  const write = (rel: string, body: unknown) => writeJson(join(v, rel), body);
  const sale = Effect.fnUntraced(function* (id: string, title: string, more: object) {
    yield* write(`sales/opportunities/${id}.json`, { id, title, pipeline_stage: "qualified", created: "2026-12-01T00:00:00Z", ...more });
    yield* write(`sales/opportunities/${id}.visibility.json`, { fields: Object.fromEntries(["title", "source", "pipeline_stage"].map((f) => [f, { visibility: "partner", approved_by: "Test Person Owner" }])) });
  });
  yield* write("venture.json", { id: "magnanimity", name: "Magnanimity" });
  yield* write("people/people.json", { people: [{ id: "test-person-owner", name: "Test Person Owner" }] });
  for (const x of ["a", "b"]) {
    const X = x.toUpperCase();
    yield* write(`parties/test-party-${x}.json`, { id: `test-party-${x}`, kind: "organization", name: `Test Partner ${X} (a test party)` });
    yield* write(`relationships/partners/test-partner-${x}.json`, { id: `test-partner-${x}`, party: `test-party-${x}`, kind: "partner", status: "active" });
    yield* sale(`test-sale-${x}`, `Test Sale ${X} (a test sale)`, { source: "partner", referring_partner: `test-partner-${x}` });
  }
  yield* sale("test-sale-direct", "Test Sale Direct (a test sale)", { source: "inbound" });
  return v;
});
/** The partner program as `naive render` writes it for the one party the document's own record names. */
const programFor = Effect.fn("programFor")(function* (v: string, x: "a" | "b") {
  yield* writeJson(join(v, PARTNER_COPY), { id: "partner-program-reading-copy-for-partner", readers: [`parties/test-party-${x}.json`] });
  const { rule, copy } = yield* outcome(v, catalog(), "partner-program", "partner");
  return { rule, copy: copy ?? "" };
});

test("the partner program shows each partner the sales they referred, no sale of another partner and no sale nobody referred", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* referrals();
    for (const [x, own, other] of [["a", "A", "B"], ["b", "B", "A"]] as const) {
      const { rule, copy } = yield* programFor(v, x);
      assert.equal(rule, null, `the partner program for Test Partner ${own} is refused: ${rule}`);
      assert.ok(copy.includes(`Written for Partner: Test Partner ${own} (a test party).`), copy.slice(0, 400));
      assert.deepEqual(copy.split("\n").filter((l) => l.includes("Test Sale")), [`| Test Sale ${own} (a test sale) | partner |  | qualified [^1] |`]);
      assert.ok(copy.includes(`sales/opportunities/test-sale-${x}.json`), "the copy cites the sale it shows");
      for (const hidden of [`Test Partner ${other}`, `test-sale-${other.toLowerCase()}`, `test-partner-${other.toLowerCase()}`, "test-sale-direct"])
        assert.ok(!copy.includes(hidden), `the copy for Test Partner ${own} holds ${hidden}`);
    }
  })));

/** The lines of the referrals section that say whose a sale is or show one. */
const referralLines = (copy: string | null): string[] => (copy ?? "").split("\n").filter((l) => l.startsWith("### ") || l.includes("Test Sale"));
const FOUNDER_COPY = "artifacts/partner-program-reading-copy-for-founder.json";
const ALL_REFERRALS = [
  "### Test Partner A (a test party)", "| Test Sale A (a test sale) | partner |  | qualified [^1] [^2] |",
  "### Test Partner B (a test party)", "| Test Sale B (a test sale) | partner |  | qualified [^3] [^4] |",
];

test("EE-659: the founder's copy lists every partner's sales, each under its partner, and no sale nobody referred", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* referrals();
    const { rule, copy } = yield* outcome(v, catalog(), "partner-program", "founder");
    assert.equal(rule, null, `the founder's copy is refused: ${rule}`);
    assert.ok(copy?.includes("Written for Founder."), copy ?? "");
    assert.deepEqual(referralLines(copy), ALL_REFERRALS);
    assert.ok(!copy?.includes("test-sale-direct") && !copy?.includes("Test Sale Direct"), copy ?? "");
    const fs = yield* VentureFs;
    const { built_from } = (JSON.parse(yield* fs.readText(join(v, FOUNDER_COPY)))) as { built_from: { record: string }[] };
    assert.deepEqual(built_from.map((b) => b.record).filter((r) => /partner|part(y|ies)|sales/.test(r)).sort(), ["a", "b"].flatMap((x) => [`parties/test-party-${x}.json`, `relationships/partners/test-partner-${x}.json`, `sales/opportunities/test-sale-${x}.json`]).sort(),
      "the copy records the sales it shows and the records that name each partner");
    assert.equal((yield* outcome(v, catalog(), "partner-program", "founder")).copy, copy, "a second render reads its own record and gives the same copy");
  })));

test("EE-659: a sale whose partner the business has no record of is shown to the founder under the id it names", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* referrals();
    yield* writeJson(join(v, "sales/opportunities/test-sale-lost.json"), { id: "test-sale-lost", title: "Test Sale Lost (a test sale)", source: "partner", pipeline_stage: "qualified", referring_partner: "test-partner-lost" });
    const { copy } = yield* outcome(v, catalog(), "partner-program", "founder");
    assert.deepEqual(referralLines(copy), [...ALL_REFERRALS, "### test-partner-lost", "| Test Sale Lost (a test sale) | partner |  | qualified [^5] |"]);
  })));

test("EE-659: a partner whose party record is confidential is withheld from the founder's copy by name, not left out", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* referrals();
    yield* writeJson(join(v, "parties/test-party-b.visibility.json"), { record: { visibility: "confidential" } });
    const { copy } = yield* outcome(v, catalog(), "partner-program", "founder");
    assert.deepEqual(referralLines(copy).slice(2), ["### _Withheld for Founder_", ALL_REFERRALS[3]]);
    assert.ok(!copy?.includes("Test Partner B"), copy ?? "");
  })));

test("EE-659: a copy that names a party, or names no audience, is not the founder's copy", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* referrals();
    const naming = Effect.fnUntraced(function* (...readers: string[]) {
      yield* writeJson(join(v, FOUNDER_COPY), { id: "partner-program-reading-copy-for-founder", readers });
      return yield* outcome(v, catalog(), "partner-program", "founder");
    });
    assert.deepEqual(yield* outcome(v, catalog(), "partner-program", null), { rule: "no-subject", copy: null }, "with no audience named the copy is for the partner too");
    assert.deepEqual(yield* naming("parties/test-party-a.json", "parties/test-party-b.json"), { rule: "no-subject", copy: null }, "a copy that names two parties is for them, and shows neither the other's sales");
    assert.deepEqual(yield* naming("customers/test-client-a.json"), { rule: "no-subject", copy: null });
    const one = yield* naming("parties/test-party-a.json");
    assert.ok(one.rule === null && one.copy?.includes("Test Sale A") && !one.copy.includes("Test Sale B"), one.copy ?? "");
  })));

// The same for the whole list: no caller can hand a render the right to read every party.
const everyByACaller: { readonly audience: string } extends EveryParty ? true : false = false;

test("the attack: a copy that leaves the business and claims the founder audience shows no other partner's sale", () =>
  runPromise(Effect.gen(function* () {
    assert.equal(everyByACaller, false);
    const v = yield* referrals();
    const claim = (readers: readonly string[] | undefined) => compose(v, "partner-program", { at: AT, audience: "founder", sent: { path: "governance/disclosures/test-disclosure.json", ...(readers ? { readers } : {}) } })
      .pipe(Effect.map((r) => r.md), Effect.catchTag("Refused", (r) => Effect.succeed(r.rule)));
    const own = yield* claim(["parties/test-party-a.json"]);
    assert.ok(own.includes("Test Sale A") && !own.includes("Test Sale B") && !own.includes("Test Partner B") && !own.includes("test-sale-b"), own);
    for (const readers of [undefined, [], ["parties/test-party-a.json", "parties/test-party-b.json"]])
      assert.equal(yield* claim(readers), "no-subject", JSON.stringify(readers));
    // The audience's name decides nothing by itself: the clearance the audience catalog holds for it does.
    const nobody = subjectOf(null), real = audienceClearances();
    const got = (audience: string | undefined, sent: boolean, audiences = real) => whoseOf(nobody, { audience, sent }, audiences)._tag;
    assert.equal(got("founder", false), "EveryParty");
    assert.equal(got("founder", true), "NoSubject", "a copy that is sent");
    assert.equal(got("partner", false), "NoSubject", "an audience outside");
    assert.equal(got(undefined, false), "NoSubject", "no audience");
    assert.equal(got("Founder", false), "NoSubject", "a name the catalog does not hold");
    assert.equal(got("founder", false, [{ id: "founder", clearance: "partner" }]), "NoSubject", "a founder the catalog does not clear as internal");
  })));

test("the partner program is refused when its record names no partner, and shows no sale to a party that is no partner", () =>
  runPromise(Effect.gen(function* () {
    const v = yield* referrals();
    assert.deepEqual(yield* outcome(v, catalog(), "partner-program", "partner"), { rule: "no-subject", copy: null });
    yield* writeJson(join(v, PARTNER_COPY), { id: "partner-program-reading-copy-for-partner", readers: ["parties/test-party-nobody.json"] });
    const { rule, copy } = yield* outcome(v, catalog(), "partner-program", "partner");
    assert.equal(rule, null);
    assert.ok(!copy?.includes("Test Sale") && !copy?.includes("Referrals so far"), copy ?? "");
  })));

test("on the real catalog no document is refused for a reader outside once its record names one party", () => {
  const outside = outsideOf(audienceClearances()), model = recordModel();
  const kinds = catalog().kinds.filter((k) => k.audience.some((a) => outside.includes(a)));
  const refused = (readers: readonly string[]) => kinds.flatMap((k) => { const r = refusalOf(k, subjectOf({ path: PARTNER_COPY, readers }), true, outside, model); return r ? [`${k.id}: ${r.rule}`] : []; });
  assert.deepEqual(refused(["parties/test-party-a.json"]), []);
  assert.deepEqual(refused([]), ["partner-program: no-subject"], "the partner program is the one document tied to its reader");
});
