// Proves that a right build passes the acceptance tests of the silent activities, and that each kind of wrong build fails
// them. Three activities are written here as they might be built, in stand-in programs no business ever runs: one opens a
// question, one only works out figures, and one asks a person and another part of the business. Each passes, and then each
// fault put into it is found.
//   node packages/naive/src/functions/finance/silent-activities/run-one-finance-activity-test.ts
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { create, modify, modifyRaised, placeOf } from "../../../engine/program/acts.ts";
import { activity, process as programOf, task, type Facts, type Program, type Rec } from "../../../engine/program/program.ts";
import { resolvedAll } from "../../metamodel/derivations.ts";
import { elements } from "../elements.ts";
import { example as credit } from "./examples/9.2.1.2.ts";
import { example as history } from "./examples/9.2.1.3.ts";
import { SILENT_ACTIVITIES } from "./index.ts";
import { askMaker, rec, startAgain, stop, type Example, type Specified } from "./what-an-activity-writes.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { problemsOf } from "./run-one-activity-for-tests.ts";

const specified = (id: string): Specified => { const a = SILENT_ACTIVITIES.find((x) => x.activity === id); assert.ok(a); return a; };
const process = resolvedAll(elements).find((e) => e.id === "9.2.1");
assert.ok(process, "9.2.1 is an element of this function");
const owner = process;
const recs = (f: Facts, type: RecordHandle): readonly Rec[] => f.records.get(placeOf(type)) ?? [];
const stores = (...records: readonly RecordHandle[]) => ({ outputs: records.map((record) => ({ record, type: "stored", place: "inside" })) });

/** Each stand-in looks again once a day, so a change to an input is seen. */
const DAILY = [{ kind: "schedule", every: "daily" }] as const;

type Money = { readonly amount: number; readonly currency: string };
/** What can be wrong with the build that opens a question. */
type CreditFault = "writes nothing" | "lets the model settle the status" | "answers for the person" | "asks an answered question again beside it" | "ignores a changed sale" | "ignores a sale that was lost" | "goes on without a name" | "writes one record more" | "hides the policy from the model" | "never says the figure" | "stores no due date";

const creditProgram = (fault?: CreditFault): Program => {
  const sales = (f: Facts): readonly Rec[] => recs(f, Opportunity).filter((r) => fault === "ignores a sale that was lost" || r.value["pipeline_stage"] !== "lost");
  const limit = (f: Facts): number | null => { const p = recs(f, Policy).find((r) => r.value["status"] === "approved"), of = (p?.value["limits"] as readonly { readonly amount?: { readonly value: number } }[] | undefined)?.[0]; return of?.amount?.value ?? null; };
  const amount = (r: Rec): number | undefined => (r.value["value"] as Money | undefined)?.amount;
  const buyer = (f: Facts, r: Rec): Rec | undefined => recs(f, Party).find((p) => p.id === r.value["account"]);
  const idOf = (r: Rec): string => `credit-${r.id}`;
  const settled = (f: Facts, r: Rec): Record<string, unknown> => ({
    id: idOf(r), question: `How much credit does ${String(buyer(f, r)?.value["name"])} get on ${String(r.value["title"])}?`,
    ...(fault === "lets the model settle the status" ? {} : { status: "open" }), ...(fault === "stores no due date" ? {} : { due: `${String(r.value["expected_close"])}T00:00:00Z` }),
    options: [`${amount(r)} USD, the whole sale`, ...(limit(f) === null ? [] : [`${limit(f)} USD, the most the policy allows without asking`]), "No credit, payment in advance"],
    provenance: { drafted_by: { kind: "agent" } }, ...(fault === "answers for the person" ? { answer: "No credit, payment in advance" } : {}),
  });
  const mine = (f: Facts, r: Rec): Rec | undefined => recs(f, DecisionRecord).find((d) => d.id === idOf(r));
  const claims = (d: Rec | undefined): string => JSON.stringify(d?.value["reasons"] ?? "");
  /** Whether an open question no longer says what the records say. */
  const stale = (f: Facts, r: Rec): boolean => {
    const d = mine(f, r), number = (buyer(f, r)?.value["identifiers"] as readonly { readonly value: string }[] | undefined)?.[0]?.value ?? "";
    if (!d || fault === "ignores a changed sale" || d.value["status"] !== "open") return false;
    return JSON.stringify(d.value["options"]) !== JSON.stringify(settled(f, r)["options"]) || !claims(d).includes(number);
  };
  const brief = (f: Facts, r: Rec) => ({ about: idOf(r), fixed: settled(f, r), inputs: { sale: r.value, buyer: buyer(f, r)?.value, ...(fault === "hides the policy from the model" ? {} : { policy: recs(f, Policy).find((p) => p.value["status"] === "approved")?.value }) } });
  const over = (f: Facts): string => limit(f) === null || fault === "never says the figure" ? "asked" : `How far the sale is above or below the most the policy lets Naive grant: ${JSON.stringify(Object.fromEntries(sales(f).map((r) => [r.id, (amount(r) ?? 0) - (limit(f) ?? 0)])))}`;
  const fills = ["id", "reasons", ...(fault === "lets the model settle the status" ? ["status"] as const : [])] as const;
  return programOf(owner, { title: "A stand-in", maxTries: 1, triggers: DAILY, activities: { "9.2.1.2": activity({
    title: "Ask about credit",
    entry: { says: "a sale with an amount, and the buyer's registered name", reads: [placeOf(Opportunity), placeOf(Party)], holds: (f) => sales(f).length > 0 && sales(f).every((r) => amount(r) !== undefined && (fault === "goes on without a name" || buyer(f, r)?.value["legal_name"] !== undefined)) },
    exit: { says: "every sale has its question", reads: [Opportunity, Party, Policy, DecisionRecord].map(placeOf), check: (f) => (fault === "writes nothing" || sales(f).every((r) => mine(f, r) && !stale(f, r)) ? { ok: true, why: over(f) } : { ok: false, why: "a question is not up to date" }) },
    tasks: fault === "writes nothing" ? {} : {
      "9.2.1.2.N1": task.worker.generate({ title: "Open it", act: create(DecisionRecord), reads: [Opportunity], mayRead: [Party, Policy, DecisionRecord], fills, prompt: { id: "ask", text: "ASK" }, each: (f) => sales(f).filter((r) => !mine(f, r)).map((r) => brief(f, r)) }),
      "9.2.1.2.N2": task.worker.generate({ title: "Bring it up to date", act: modify(DecisionRecord, ["options", "reasons"]), reads: [Opportunity], mayRead: [Party, Policy, DecisionRecord], fills: ["id", "reasons"], prompt: { id: "again", text: "AGAIN" }, each: (f) => sales(f).filter((r) => stale(f, r)).map((r) => { const b = brief(f, r), { reasons: _old, ...was } = mine(f, r)?.value ?? {}; return { ...b, fixed: { ...was, options: b.fixed["options"] } }; }) }),
      ...(fault === "asks an answered question again beside it" ? { "9.2.1.2.N4": task.code.compute({ title: "Ask again", act: create(DecisionRecord), reads: [Opportunity], mayRead: [Party, Policy, DecisionRecord], compute: (f) => sales(f).filter((r) => mine(f, r)?.value["status"] === "decided").map((r) => ({ id: `${idOf(r)}-2`, value: { ...settled(f, r), id: `${idOf(r)}-2` } })) }) } : {}),
      ...(fault === "writes one record more" ? { "9.2.1.2.N3": task.code.compute({ title: "One more", act: create(Payment), reads: [Opportunity], compute: () => [{ id: "extra", value: { id: "extra", direction: "incoming", kind: "payment", status: "draft", amount: { value: 1, currency: "USD" }, requested_execution_date: "2026-03-02", money_account: "test-account" } }] }) } : {}),
    },
  }) } });
};

type HistoryFault = "says nothing" | "gets the sign wrong" | "counts a returned payment" | "ignores a cancelled bill" | "goes on without receipts" | "stores the figure on a record it only reads";
const historyProgram = (fault?: HistoryFault): Program => {
  const live = (f: Facts): readonly Rec[] => recs(f, Invoice).filter((r) => (fault === "ignores a cancelled bill" || r.value["status"] !== "void") && r.value["due_date"] !== undefined);
  const owed = (r: Rec): number => (r.value["payable_amount"] as { readonly value: number }).value;
  /** What corrections of the books took off a bill. It was never to be paid. */
  const takenOff = (f: Facts, b: Rec): number => recs(f, JournalEntry).filter((e) => e.value["status"] === "issued" && e.value["source_record"] === b.id)
    .flatMap((e) => e.value["lines"] as readonly { readonly credit?: { readonly value: number } }[]).reduce((sum, l) => sum + (l.credit?.value ?? 0), 0);
  const figures = (f: Facts): string => {
    const days: Record<string, number> = {}, bills = live(f);
    for (const b of bills) {
      const p = recs(f, Payment).find((x) => x.value["invoice"] === b.id && (fault === "counts a returned payment" || x.value["returned"] === undefined));
      if (p) days[b.id] = Math.round((Date.parse(String(p.value["value_date"])) - Date.parse(String(b.value["due_date"]))) / 86_400_000) * (fault === "gets the sign wrong" ? -1 : 1);
    }
    const onTime = bills.filter((b) => (days[b.id] ?? 1) <= 0).reduce((sum, b) => sum + owed(b) - takenOff(f, b), 0), all = bills.reduce((sum, b) => sum + owed(b) - takenOff(f, b), 0);
    return [`How many days early or late the customer paid each bill: ${JSON.stringify(days)}`, ...(all ? [`The share of what they were billed that they paid on time: ${Math.round((onTime / all) * 1e6) / 1e6}`] : [])].join("\n");
  };
  return programOf(owner, { title: "A stand-in", maxTries: 1, triggers: DAILY, activities: { "9.2.1.3": activity({
    title: "Work out the history", entry: { says: "there are receipts", reads: [placeOf(Payment)], holds: (f) => fault === "goes on without receipts" || recs(f, Payment).length > 0 },
    exit: { says: "the figures are said", reads: [Invoice, Payment, JournalEntry].map(placeOf), check: (f) => ({ ok: true, why: fault === "says nothing" ? "done" : figures(f) }) },
    tasks: fault === "stores the figure on a record it only reads" ? { "9.2.1.3.N1": task.code.compute({ title: "Keep it", act: modify(Invoice, ["buyer_reference"]), reads: [Invoice], mayRead: [Payment], compute: (f) => live(f).map((r) => ({ id: r.id, value: { ...r.value, buyer_reference: figures(f) } })) }) } : {},
  }) } });
};

describe("an activity that opens a question (9.2.1.2)", () => {
  const found = async (fault?: CreditFault) => (await problemsOf(specified("9.2.1.2"), credit, stores(DecisionRecord), creditProgram(fault))).join("\n");
  test("built to its specification, it passes", async () => { assert.equal(await found(), ""); });
  test("as it is on main, it fails", async () => {
    const e = elements.find((x) => x.id === "9.2.1.2"); assert.ok(e);
    assert.match((await problemsOf(specified("9.2.1.2"), credit, stores(), creditProgram("writes nothing"))).join("\n"), /the element does not name decision-record/);
  });
  for (const [fault, says] of [
    ["writes nothing", /with every input in order: decisions\/credit-test-sale\.decision\.json was not written/],
    ["lets the model settle the status", /with every input in order: decisions\/credit-test-sale/],
    ["answers for the person", /answer is "No credit, payment in advance" and not left out/],
    ["asks an answered question again beside it", /after a person answered the decision-record and opportunity changed: .*credit-test-sale-2.* was written, and nothing asks for it/],
    ["ignores a changed sale", /after opportunity changed: .*options is/],
    ["ignores a sale that was lost", /with opportunity taken back: .*nothing asks for it, and it must write nothing/],
    ["goes on without a name", /with party not good enough: .*it must write nothing/],
    ["writes one record more", /with every input in order: finance\/payments\/extra\.json was written, and nothing asks for it/],
    ["hides the policy from the model", /the model was never shown policy\.rules/],
    ["never says the figure", /"How far the sale is .*" is not said and not/],
    ["stores no due date", /due is not there and not "2026-03-20/],
  ] as const) test(`a build that ${fault} fails`, async () => { assert.match(await found(fault), says); });
});

describe("an activity that only works out figures (9.2.1.3)", () => {
  const found = async (fault?: HistoryFault) => (await problemsOf(specified("9.2.1.3"), history, stores(), historyProgram(fault))).join("\n");
  test("built to its specification, it passes", async () => { assert.equal(await found(), ""); });
  for (const [fault, says] of [
    ["says nothing", /with every input in order: "How many days .*" is not said/],
    ["gets the sign wrong", /with every input in order: "How many days .*" is \{"test-bill-1":3,"test-bill-2":-5\}/],
    ["counts a returned payment", /with payment taken back: "How many days/],
    ["ignores a cancelled bill", /with invoice taken back: "How many days/],
    ["goes on without receipts", /with payment missing: it says "How many days .*", and it must say nothing/],
    ["stores the figure on a record it only reads", /with every input in order: finance\/invoices\/test-bill-1\.json: buyer_reference is/],
  ] as const) test(`a build that ${fault} fails`, async () => { assert.match(await found(fault), says); });
});

// The same for what neither does: a field only a person can fill, and a request its owner has approved. The activity
// exists only here. It asks about one bill, notes what the founder says, and asks for the customer to be told.
const bill: Invoice = { id: "test-bill", direction: "issued", status: "issued", issue_date: "2026-01-01", due_date: "2026-01-31", currency: "USD", customer: "test-buyer", payable_amount: { value: 100, currency: "USD" }, lines: [{ description: "Test bench", line_amount: { value: 100, currency: "USD" } }] };
const asked = rec(DecisionRecord, { id: "late-test-bill", question: "What do we do about test-bill?", status: "open", note: "They called and will pay on Friday" });
const tells = (due: string, raised = "2026-03-02") => rec(Request, { id: "tell-test-bill", wants: "interaction", about: `Tell test-buyer that test-bill was due on ${due}`, from: "9.2.1.3", basis: ["invoice/test-bill"], raised, status: "requested" });
const code = (field: string) => ({ field, from: ["the bill"], by: "worked out by code" } as const);
const later = { due_date: "2026-02-10" };
const chase: Specified = {
  ...specified("9.2.1.3"), worksOut: [], waitsFor: [],
  reads: [{ record: Invoice, fields: ["status", "due_date"], missing: { nobodyLooked: stop("No bill, no question."), beingMade: stop(""), lookedAndNone: stop(""), doesNotApply: stop(""), mayNotBeSeen: stop("") }, notGoodEnough: askMaker(2, "stop", "Ask for the day it was due."), changed: startAgain("The open request says the new day."), takenBack: stop("The bill is gone.") }],
  writes: [
    { record: DecisionRecord, asserts: "A question is open.", fields: [code("id"), code("question"), code("status"), { field: "note", from: ["what the customer said"], by: "answered by a person" }] },
    { record: Request, asserts: "The customer has to be told.", fields: ["id", "wants", "about", "from", "basis", "raised", "status"].map(code) },
  ],
};
const chased: Example = {
  business: [rec(Invoice, bill)], then: { leaves: [asked, tells("2026-01-31")], says: {} },
  missing: [{ input: Invoice, set: null }], notGoodEnough: [{ input: Invoice, set: { due_date: undefined }, when: "it has no due date" }], takenBack: [{ input: Invoice, set: { status: "void" } }],
  changed: [{ input: Invoice, set: later, then: { leaves: [tells("2026-02-10")], says: {} } }],
  answered: [{ record: Request, set: { status: "approved" }, input: Invoice, change: later, leaves: [] }],
};
type ChaseFault = "makes up what only a person can say" | "never asks the person" | "changes a request that was approved" | "leaves an open request out of date";
const chaseProgram = (fault?: ChaseFault): Program => {
  const live = (f: Facts): readonly Rec[] => recs(f, Invoice).filter((r) => r.value["status"] !== "void"), told = (f: Facts): Rec | undefined => recs(f, Request).find((r) => r.id === "tell-test-bill");
  const wanted = (f: Facts): readonly Rec[] => live(f).map((r) => ({ id: "tell-test-bill", value: tells(String(r.value["due_date"]), f.today.slice(0, 10)).value }));
  const stale = (f: Facts): boolean => { const t = told(f); return t !== undefined && fault !== "leaves an open request out of date" && (t.value["status"] === "requested" || fault === "changes a request that was approved") && t.value["about"] !== wanted(f)[0]?.value["about"]; };
  const { note, ...open } = asked.value, noted = (f: Facts): boolean => recs(f, DecisionRecord).every((d) => d.value["note"] !== undefined);
  return programOf(owner, { title: "A stand-in", maxTries: 1, triggers: DAILY, activities: { "9.2.1.3": activity({
    title: "Ask", entry: { says: "a bill with a due date", reads: [placeOf(Invoice)], holds: (f) => live(f).length > 0 && live(f).every((r) => r.value["due_date"] !== undefined) },
    exit: { says: "asked", reads: [Invoice, DecisionRecord, Request].map(placeOf), check: (f) => ({ ok: told(f) !== undefined && !stale(f) && recs(f, DecisionRecord).length > 0 && (noted(f) || fault === "never asks the person"), why: "asked" }) },
    tasks: {
      "9.2.1.3.N1": task.code.compute({ title: "Open it", act: create(DecisionRecord), reads: [Invoice], mayRead: [DecisionRecord], compute: (f) => live(f).map(() => ({ id: asked.id, value: fault === "makes up what only a person can say" ? { ...open, note } : open })) }),
      "9.2.1.3.N2": task.code.compute({ title: "Ask for it", act: create(Request), reads: [Invoice], mayRead: [Request], compute: wanted }),
      "9.2.1.3.N3": task.code.compute({ title: "Bring it up to date", act: modifyRaised(Request, ["about"]), reads: [Invoice], mayRead: [Request], compute: (f) => stale(f) ? wanted(f).map((r) => ({ ...r, value: { ...told(f)?.value, about: r.value["about"] } })) : [] }),
      ...(fault === "never asks the person" || fault === "makes up what only a person can say" ? {} : { "9.2.1.3.N4": task.person({ title: "Say what they told you", act: modify(DecisionRecord, ["note"]), reads: [DecisionRecord], asks: { id: "said", text: "What did they say?" }, fill: ["note"], only: (r) => r.value["note"] === undefined, confirm: {} }) }),
    },
  }) } });
};
describe("an activity that asks a person and asks another part of the business", () => {
  const found = async (fault?: ChaseFault) => (await problemsOf(chase, chased, stores(DecisionRecord, Request), chaseProgram(fault))).join("\n");
  test("built to its specification, it passes", async () => { assert.equal(await found(), ""); });
  for (const [fault, says] of [
    ["makes up what only a person can say", /with nobody answering: decisions\/late-test-bill\.decision\.json: note was filled in, and only a person can say it/],
    ["never asks the person", /with nobody answering: the run does not ask a person/],
    ["changes a request that was approved", /after a person answered the request and invoice changed: operations\/requests\/tell-test-bill\.json: about is/],
    ["leaves an open request out of date", /after invoice changed: operations\/requests\/tell-test-bill\.json: about is/],
  ] as const) test(`a build that ${fault} fails`, async () => { assert.match(await found(fault), says); });
});
