// Test records of customer service on a real Postgres, with some of the fields its documents need: each goes through the
// door into its own table, the support policy document shows a channel, the refund rule and a reason to escalate, and a
// wrong value is refused.
// Every fact written here is a test value of the test business and says so; none is a fact about a customer.
//   node packages/naive/src/functions/customer-service/support-documents-test.ts
import { PgClient } from "@effect/sql-pg";
import { Effect, Exit, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { documentFrom } from "../../engine/document-records.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";

const DB = `naive_support_${process.pid}`, OWNER = "naive_support_owner", B = "magnanimity", KEY = "test-key-founder";
const pg = await startPostgres();
await pg.sql("postgres", Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`)));
await pg.sql("postgres", Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(`create database ${DB} owner ${OWNER}`)));
const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }), NodeFs));
await owner.runPromise(makeTables);
await owner.runPromise(makeRecordTables);
await owner.runPromise(found({
  business: { id: B, name: "Magnanimity" },
  people: [{ id: `${B}-founder`, name: "Test founder", role: "owner", key: KEY, aiKey: "test-key-founders-ai" }],
  rights: { owner: { "*": ["read", "write", "approve"] } },
  gated: [],
}));
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", DB)) }))));

const write = (type: string, id: string, value: Record<string, unknown>) => app.runPromise(Effect.exit(Effect.gen(function* () {
  const r = yield* Records;
  const s = yield* r.connect(KEY);
  return yield* r.change(s, { type, id, base: 0, value: value as never, reads: [], task: "write" });
})));
const rows = (query: string) => app.runPromise(Effect.gen(function* () {
  const r = yield* Records;
  const s = yield* r.connect(KEY);
  return yield* r.as(s, Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<Record<string, unknown>>(query)));
}).pipe(Effect.orDie));

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown): void => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}\n  saw: ${JSON.stringify(saw)?.slice(0, 600)}`); }
};
type Try = readonly [type: string, what: string, value: Record<string, unknown>];
const day = "2026-12-26", at = "2026-12-26T09:00:00Z";

const policy = {
  channels: [{ channel: "email", purpose: "Test purpose", rank: 1 }, { channel: "phone", rank: 2 }],
  targets: [{ first_response_hours: 24, severity: "P0", update_hours: 24 }],
  refunds: { rule: "Test refund rule" }, escalate_when: ["complaint"],
  assisted_access: "Test other way in", owner: "founder",
  commitments: [{ id: "one", promise: "Test promise one" }, { id: "two", promise: "Test promise two" }],
  complaints: { covers: "Test meaning of a complaint", how_to_complain: "Test way to complain", outside_review: "Test outside body", stages: [{ id: "first", name: "Test first step", handled_by: "founder", answer_days: 5 }] },
  customer_conduct: { asks: ["Test ask"] },
};
const contact = { id: "c", opened: at, channel: "email", kind: "complaint", summary: "Test case", status: "new" };
const good: readonly Try[] = [
  ["support-policy", "a support policy with its promises, complaint steps and what it asks of customers", policy],
  ["support-case", "a complaint with each issue found upheld or not, and what was promised", { ...contact, id: "complaint", owner: "founder", due: at, reply_channel: "email",
    escalated_at: at, timeline: [{ at, what: "Test step", by: "founder" }], promised: [{ what: "Test promise", due: day }],
    complaint: { outcome_sought: "Test outcome", seriousness: "minor", recurrence: "remote", issues: [{ issue: "Test issue", finding: "upheld" }], final_response: at } }],
  ["support-case", "a problem with one product, where it happened, the way round it and a need that came up", { ...contact, id: "problem", kind: "problem", product: "test-product",
    environment: "Test version", workaround: "Test way round", handling_minutes: 12, resolution_type: "workaround", sales_opening: { need: "Test need", answer: "Test answer" } }],
  ["return-authorisation", "a return with where it goes, who pays for it and the last day it is taken", { id: "ret", customer: "test-customer", reason: "Test reason", valid_until: day,
    lines: [{ item: "test-item", quantity: 1 }], send_back: { to: "Test desk", paid_by: "business" } }],
  ["survey", "a survey with who is asked, when, and a question asked only after an answer", { id: "sur", name: "Test survey", selection: "everyone", asked_by: ["web"], invited: 3,
    questions: [{ id: "used", text: "Test question", answer: "choice", choices: ["chat", "email"], many: true }, { id: "rate", text: "Test rating", answer: "scale-1-5", measures: "chat", ask_when: { question: "used", answers: ["chat"] } }] }],
  ["survey-response", "an answer that picks two choices", { id: "ans", survey: "sur", answered_at: at, product: "test-product", answers: [{ question: "used", choices: ["chat", "email"] }] }],
  ["recall", "a recall with its risk, how far it reaches, what holders are told and its end", { id: "rec", product: "test-product", hazard: "Test hazard", remedy: "refund", owner: "founder",
    scope: { depth: "consumer", sales_stopped_on: day }, risk_assessment: { injury: "limited", likelihood: "remote", assessed_on: day },
    instructions: { do_now: "Test instruction", claim: "Test way to claim" }, regulator_reference: "TEST-1",
    termination: { requested_on: day } }],
  ["product-registration", "a registration of one unit with how it was registered and the proof", { id: "reg", product: "test-product", customer: "test-customer", serial: "TEST-1",
    registered_on: day, registered_by: "web", bought_on: day, proof: ["test-receipt"], reach: { safety: "email" } }],
  ["contact-review", "a review with a mark and a reason for each question", { id: "rev", interaction: "test-interaction", picked: { how: "sample" }, reviewed_on: day,
    marks: [{ question: "Test question", mark: "met", why: "Test reason" }], marked_by: [{ kind: "person", id: "test-person" }] }],
  ["warranty-claim", "a claim with the part, the term it falls under, who is responsible and what was found", { id: "claim", case: "problem", registration: "reg", failed_on: day, asks_for: "repair",
    failed_part: { name: "Test part" }, cover: { covered: "yes", term: "Test term", why: "Test reason" }, investigation: { found: "Test finding" }, responsible: { who: "supplier", supplier: "test-supplier", why: "Test reason" } }],
  ["supplier-recovery-claim", "a claim on a supplier with each cost and what came back", { id: "recover", supplier: "test-supplier", fault: "Test fault", asks_for: "money", goods: [{ what: "Test part", count: 2 }],
    costs: [{ what: "labour", quantity: 2, rate: 40, sum: { amount: 80, currency: "USD" }, shown_by: "warranty-claim/claim" }], recovered: [{ on: day, sum: { amount: 50, currency: "USD" } }] }],
  ["recall-holder", "a holder of recalled units who was told and checked", { id: "holder", recall: "rec", holder: { kind: "buyer", customer: "test-customer" }, units: { count: 2, ids: ["TEST-1", "TEST-2"] },
    told: [{ on: day, by: "email", reached: true }], done: [{ what: "returned", count: 1, on: day }], checked: [{ how: "Test call", by: "test-person", on: day, verdict: "effective", units_left: 1 }] }],
  ["returned-item", "one unit that came back, what was found and where it ended up", { id: "unit", item: "test-item", return: "ret", serial: "TEST-1", received_on: day,
    checks: [{ on: day, by: "test-person", how: "Test look", condition: "repairable" }], ended: { where: "scrapped", on: day } }],
];
for (const [type, what, value] of good) {
  const done = await write(type, String(value["id"] ?? "policy"), value);
  ok(`${what} is written`, Exit.isSuccess(done), done);
}

const bad: readonly Try[] = [
  ["support-policy", "a support policy with a channel the schema does not know", { ...policy, channels: [{ channel: "unknown" }] }],
  ["survey-response", "an answer that names no survey", { id: "bad7", answered_at: at, answers: [{ question: "used", choices: ["chat"] }] }],
  ["support-case", "a way of resolving that is neither a cure nor a way round", { ...contact, id: "bad1", resolution_type: "maybe" }],
  ["support-case", "a complaint issue with no words saying what it is", { ...contact, id: "bad2", complaint: { issues: [{ finding: "upheld" }] } }],
  ["support-case", "a promise to nobody about nothing", { ...contact, id: "bad3", promised: [{ due: day }] }],
  ["recall", "a likelihood the hazard worksheet does not offer", { id: "bad4", product: "test-product", hazard: "Test hazard", remedy: "refund", risk_assessment: { likelihood: "probably" } }],
  ["return-authorisation", "a return paid for by nobody the schema knows", { id: "bad5", customer: "test-customer", reason: "Test reason", lines: [{ item: "test-item", quantity: 1 }], send_back: { paid_by: "nobody" } }],
  ["survey", "a follow-up question that names no answer", { id: "bad6", name: "Test survey", questions: [{ id: "q", text: "Test", answer: "text", ask_when: { question: "p", answers: [] } }] }],
  ["product-registration", "a registration with no customer", { id: "bad7", product: "test-product", registered_on: day }],
  ["contact-review", "a mark with no reason", { id: "bad8", interaction: "test-interaction", picked: { how: "sample" }, reviewed_on: day, marks: [{ question: "Test question", mark: "met" }], marked_by: [{ kind: "person", id: "test-person" }] }],
  ["warranty-claim", "a claim that says it is covered and not why", { id: "bad9", case: "problem", cover: { covered: "yes" } }],
  ["supplier-recovery-claim", "a cost in no known currency", { id: "bad10", supplier: "test-supplier", fault: "Test fault", asks_for: "money", costs: [{ what: "parts", sum: { amount: 1, currency: "dollars" } }] }],
  ["recall-holder", "a person's own name where only an organization belongs", { id: "bad11", recall: "rec", holder: { kind: "buyer", name: "Test person" }, units: { count: 1 } }],
  ["returned-item", "a condition nobody defined", { id: "bad12", item: "test-item", checks: [{ on: day, condition: "fine" }] }],
];
for (const [type, what, value] of bad) {
  const done = await write(type, String(value["id"] ?? "refused-policy"), value);
  ok(`${what} is refused`, Exit.isFailure(done), done);
}

const copy = await app.runPromise(Effect.gen(function* () {
  const r = yield* Records;
  return yield* documentFrom(yield* r.connect(KEY), "support-policy", { at, business: "Magnanimity" });
}).pipe(Effect.orDie));
for (const words of ["email", "Test refund rule", "complaint"]) {
  ok(`the support policy document shows "${words}"`, copy.markdown.includes(words), copy.markdown);
}
ok("the document cites the one version it was made of", copy.cited.length === 1 && copy.cited[0]?.type === "support-policy" && copy.cited[0]?.n === 1, copy.cited);

const cases = await rows("select id, product, due from support_case order by id");
ok("each case is a row of its own table with the new fields in columns", cases.length === 2 && cases[0]?.["due"] !== null && cases[1]?.["product"] === "test-product", cases);

if (process.argv.includes("--show")) { console.log(copy.markdown); console.log(cases); }
await app.dispose();
await owner.dispose();
pg.stop();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
