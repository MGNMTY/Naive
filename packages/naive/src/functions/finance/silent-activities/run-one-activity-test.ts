// Proves the runner that holds an activity to its specification (./run-one-activity-for-tests.ts): a build that does what
// is specified passes, and each kind of wrong build fails with words that say what is wrong. The activity exists only
// here. For a bill that is late it opens a question, a model gives the reason, a person notes what the customer said, it
// asks another part of the business to tell the customer, and it says how many days late the bill is.
//   node packages/naive/src/functions/finance/silent-activities/run-one-activity-test.ts
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../../../core/element-id.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { create, modify, modifyRaised, placeOf } from "../../../engine/program/acts.ts";
import { activity, process as programOf, task, type Facts, type Program, type Rec } from "../../../engine/program/program.ts";
import { requestIdFor } from "../../../engine/program/request-id.ts";
import { onPostgres, problemsOf } from "./run-one-activity-for-tests.ts";
import { askMaker, type Example, rec, type Specified, startAgain, stop } from "./what-an-activity-writes.ts";

const ACTIVITY = "9.2.1.1", LATE = "How many days late the bill is";
const code = (field: string, from = "the bill") => ({ field, from: [from], by: "worked out by code" } as const);
const specified: Specified = {
  activity: elementId(ACTIVITY), waitsFor: [], worksOut: [{ what: LATE, from: ["invoice.due_date", "today"] }],
  reads: [{ record: Invoice, fields: ["status", "due_date", "invoice_number"], missing: { nobodyLooked: stop("No bill, no question."), beingMade: stop(""), lookedAndNone: stop(""), doesNotApply: stop(""), mayNotBeSeen: stop("") }, notGoodEnough: askMaker(2, "stop", "Ask for the day it was due."), changed: startAgain("The open request says the new day."), takenBack: stop("The bill is gone.") }],
  writes: [
    { record: DecisionRecord, asserts: "A question is open.", fields: [code("id"), code("question"), code("status"), { field: "reasons[].claim", from: ["invoice.invoice_number"], by: "answered by a model" }, { field: "note", from: ["what the customer said"], by: "answered by a person" }] },
    { record: Request, asserts: "The customer has to be told.", fields: ["id", "wants", "about", "from", "basis", "raised", "status"].map((f) => code(f)) },
  ],
};

const bill = rec(Invoice, { id: "test-bill", direction: "issued", status: "issued", issue_date: "2026-01-01", due_date: "2026-01-31", currency: "USD", customer: "test-buyer", invoice_number: "TEST-0042", payable_amount: { value: 100, currency: "USD" }, lines: [{ description: "Test bench", line_amount: { value: 100, currency: "USD" } }] });
const ASKED = requestIdFor({ id: "interaction" }, { type: Invoice, id: "test-bill" });
const question = rec(DecisionRecord, { id: "late-test-bill", question: "What do we do about test-bill?", status: "open", reasons: [{ claim: "Bill TEST-0042 is not paid", kind: "for" }], note: "They called and will pay on Friday" });
const tells = (due: string, raised = "2026-03-02") => rec(Request, { id: ASKED, wants: "interaction", about: `Tell test-buyer that test-bill was due on ${due}`, from: ACTIVITY, basis: ["invoice/test-bill"], raised, status: "requested" });
const later = { due_date: "2026-02-10" };
const example: Example = {
  business: [bill], then: { leaves: [question, tells("2026-01-31")], says: { [LATE]: 30 } },
  missing: [{ input: Invoice, set: null }],
  notGoodEnough: [{ input: Invoice, set: { due_date: undefined }, when: "it has no due date" }],
  takenBack: [{ input: Invoice, set: { status: "void" } }],
  changed: [{ input: Invoice, set: later, then: { leaves: [tells("2026-02-10")], says: { [LATE]: 20 } } }],
  answered: [{ record: Request, set: { status: "approved" }, input: Invoice, change: later, leaves: [] }],
  anotherDay: { now: "2026-03-09T09:00:00Z", then: { leaves: [question, tells("2026-01-31", "2026-03-09")], says: { [LATE]: 37 } } },
};

type Fault =
  | "writes nothing" | "writes one record more" | "lets a model settle what code settles" | "hides the bill from the model"
  | "makes up what only a person can say" | "never asks the person" | "says no figure" | "says a wrong figure" | "ignores the day"
  | "changes a request that was approved" | "leaves an open request out of date" | "goes on with a bill that was taken back"
  | "goes on without the due date" | "stores the figure on the bill" | "is not started again by a change";
/** The activity as it might be built, whole or with one fault. */
const built = (fault?: Fault): Program => {
  const recs = (f: Facts, type: RecordHandle): readonly Rec[] => f.records.get(placeOf(type)) ?? [];
  const live = (f: Facts): readonly Rec[] => recs(f, Invoice).filter((r) => fault === "goes on with a bill that was taken back" || r.value["status"] !== "void");
  const due = (r: Rec): string => String(r.value["due_date"] ?? "2026-01-31"), day = (f: Facts): string => fault === "ignores the day" ? "2026-03-02" : f.today.slice(0, 10);
  const told = (f: Facts): Rec | undefined => recs(f, Request).find((r) => r.id === ASKED);
  const wanted = (f: Facts): readonly Rec[] => live(f).map((r) => ({ id: ASKED, value: tells(due(r), day(f)).value }));
  const stale = (f: Facts): boolean => { const t = told(f); return t !== undefined && fault !== "leaves an open request out of date" && (t.value["status"] === "requested" || fault === "changes a request that was approved") && t.value["about"] !== wanted(f)[0]?.value["about"]; };
  const { note, reasons: _byModel, status, ...rest } = question.value, open = { ...rest, ...(fault === "lets a model settle what code settles" ? {} : { status }), ...(fault === "makes up what only a person can say" ? { note } : {}) };
  const noted = (f: Facts): boolean => recs(f, DecisionRecord).every((d) => d.value["note"] !== undefined);
  const days = (f: Facts): number => live(f).map((r) => (Date.parse(day(f)) - Date.parse(due(r))) / 86_400_000)[0] ?? 0;
  const figure = (f: Facts): string => fault === "says no figure" ? "asked" : `${LATE}: ${days(f) + (fault === "says a wrong figure" ? 1 : 0)}`;
  const done = (f: Facts): boolean => told(f) !== undefined && !stale(f) && recs(f, DecisionRecord).length > 0 && (noted(f) || fault === "never asks the person");
  return programOf({ id: "9.2.1", level: 3 }, { title: "Test: chase a late bill", maxTries: 1, triggers: fault === "is not started again by a change" ? [] : [{ kind: "schedule", every: "daily" }], activities: { [ACTIVITY]: activity({
    title: "Chase",
    entry: { says: "a bill with a due date", reads: [placeOf(Invoice)], holds: (f) => live(f).length > 0 && (fault === "goes on without the due date" || live(f).every((r) => r.value["due_date"] !== undefined)) },
    exit: { says: "asked", reads: [Invoice, DecisionRecord, Request].map(placeOf), check: (f) => (fault === "writes nothing" || done(f) ? { ok: true, why: figure(f) } : { ok: false, why: "not everything is asked" }) },
    tasks: fault === "writes nothing" ? {} : {
      [`${ACTIVITY}.N1`]: task.worker.generate({ title: "Open it", act: create(DecisionRecord), reads: [Invoice], mayRead: [DecisionRecord], fills: ["id", "reasons", ...(fault === "lets a model settle what code settles" ? ["status"] as const : [])], prompt: { id: "why", text: "SAY WHY" },
        each: (f) => recs(f, DecisionRecord).length ? [] : live(f).map((r) => ({ about: question.id, fixed: open, inputs: { bill: fault === "hides the bill from the model" ? r.id : r.value } })) }),
      [`${ACTIVITY}.N2`]: task.code.compute({ title: "Ask for it", act: create(Request), reads: [Invoice], mayRead: [Request], compute: (f) => told(f) ? [] : wanted(f) }),
      [`${ACTIVITY}.N3`]: task.code.compute({ title: "Bring it up to date", act: modifyRaised(Request, ["about"]), reads: [Invoice], mayRead: [Request], compute: (f) => stale(f) ? wanted(f).map((r) => ({ ...r, value: { ...told(f)?.value, about: r.value["about"] } })) : [] }),
      ...(fault === "never asks the person" || fault === "makes up what only a person can say" ? {} : { [`${ACTIVITY}.N4`]: task.person({ title: "Say what they told you", act: modify(DecisionRecord, ["note"]), reads: [DecisionRecord], asks: { id: "said", text: "What did they say?" }, fill: ["note"], only: (r) => r.value["note"] === undefined, confirm: {} }) }),
      ...(fault === "writes one record more" ? { [`${ACTIVITY}.N5`]: task.code.compute({ title: "One more", act: create(Payment), reads: [Invoice], compute: () => [{ id: "extra", value: { id: "extra", direction: "incoming", kind: "payment", status: "draft", amount: { value: 1, currency: "USD" }, requested_execution_date: "2026-03-02", money_account: "test-account" } }] }) } : {}),
      ...(fault === "stores the figure on the bill" ? { [`${ACTIVITY}.N6`]: task.code.compute({ title: "Keep it", act: modify(Invoice, ["buyer_reference"]), reads: [Invoice], compute: (f) => live(f).map((r) => ({ id: r.id, value: { ...r.value, buyer_reference: figure(f) } })) }) } : {}),
    },
  }) } });
};
const element = { outputs: [DecisionRecord, Request].map((record) => ({ record, type: "stored", place: "inside" })) };
const found = async (fault?: Fault, ...where: readonly Parameters<typeof problemsOf>[4][]): Promise<string> => (await problemsOf(specified, example, element, built(fault), ...where)).join("\n");

const BUILDS: readonly (readonly [Fault, RegExp])[] = [
  ["writes nothing", /with every input in order: decisions\/late-test-bill\.decision\.json was not written/],
  ["writes one record more", /with every input in order: finance\/payments\/extra\.json was written, and nothing asks for it/],
  ["lets a model settle what code settles", /with every input in order: decisions\/late-test-bill/],
  ["hides the bill from the model", /the model was never shown invoice\.invoice_number/],
  ["makes up what only a person can say", /with nobody answering: .*note was filled in, and only a person can say it/],
  ["never asks the person", /with nobody answering: the run does not ask a person/],
  ["says no figure", /with every input in order: "How many days late the bill is" is not said and not 30/],
  ["says a wrong figure", /with every input in order: "How many days late the bill is" is 31 and not 30/],
  ["ignores the day", /on another day: .*raised is "2026-03-02" and not "2026-03-09"/],
  ["changes a request that was approved", /after a person answered the request and invoice changed: .*about is/],
  ["leaves an open request out of date", /after invoice changed: .*about is/],
  ["goes on with a bill that was taken back", /with invoice taken back: .*it must write nothing/],
  ["goes on without the due date", /with invoice not good enough: .*it must write nothing/],
  ["stores the figure on the bill", /with every input in order: finance\/invoices\/test-bill\.json: buyer_reference is/],
  ["is not started again by a change", /nothing starts the process again when invoice changes/],
];

describe("in a folder", () => {
  test("a build that does what is specified passes", async () => { assert.equal(await found(), ""); });
  test("an element that does not name what it writes fails", async () => { assert.match((await problemsOf(specified, example, { outputs: [] }, built())).join("\n"), /the element does not name request among its outputs/); });
  for (const [fault, says] of BUILDS) test(`a build that ${fault} fails`, async () => { assert.match(await found(fault), says); });
});

describe("on Postgres", () => {
  let pg: Awaited<ReturnType<typeof onPostgres>>;
  before(async () => { pg = await onPostgres(); });
  after(async () => { await pg.stop(); });
  test("the same build passes", async () => { assert.equal(await found(undefined, pg.place), ""); });
  // One fault of each part that is the tables' own: what is there, what a person has settled, and what is put over an input.
  for (const [fault, says] of BUILDS.filter(([f]) => f === "writes nothing" || f === "changes a request that was approved" || f === "stores the figure on the bill")) test(`a build that ${fault} fails`, async () => { assert.match(await found(fault, pg.place), says); });
});
