// 12.4.5 start to end: a legal matter is worked out and agreed, gets a lawyer a person chose, an accepted budget, checked
// work and paid bills. Everything in it is a test value.
//   node "packages/naive/src/functions/external-relationships/12.4-manage-legal-and-ethical-issues/12.4.5-manage-outside-counsel/program-test.ts"

import { test } from "node:test";
import assert from "node:assert/strict";
import { holesOf } from "../../../../engine/program/program.ts";
import type { Said } from "../../../../engine/program/run.ts";
import type { CounselWork, DecisionRecord, Invoice, LegalMatter, MatterBudget, Request } from "../../../../records/types/records.d.ts";
import { wrongTasks } from "./12.4.5.1-assess-problem-and-determine-work-requirements/assess-problem.ts";
import { business as start, type Files } from "./business-for-tests.ts";
import { mayName, namesKnown } from "./privacy.ts";
import { program } from "./program.ts";

const usd = (value: number) => ({ value, currency: "USD" });
const BASE: Files = {
  "venture.json": { id: "acme", name: "Acme", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } },
  "people/people.json": { venture: "acme", mode: "solo", people: [{ id: "ana", name: "Ana", role: "founder" }] },
  "governance/delegation.json": { founder: "ana", grants: [] },
  "parties/north-roasters.json": { id: "north-roasters", kind: "organization", name: "North Roasters" },
};
const matter = (id: string, over: Partial<LegalMatter> = {}): Files => ({ [`relationships/matters/${id}.json`]: { id, name: `Matter ${id}`, matter_type: "dispute", counterparty: "north-roasters", status: "open", hold: "Orders since May", privileged: false, ...over } });
const firm = (id: string): Files => ({ [`parties/${id}.json`]: { id, kind: "organization", name: `Firm ${id}` }, [`supply-chain/suppliers/${id}.json`]: { id, name: `Firm ${id}`, party: id, supplies: ["legal services"], status: "approved" } });
/** What lets a chosen firm start: an agreement, and its word on whom else it acts for. */
const ready = (m: string, party = "ruiz"): Files => ({
  [`relationships/contracts/${party}-letter.json`]: { id: `${party}-letter`, title: "Engagement letter", counterparty: party, contract_type: "service", status: "issued" },
  [`relationships/interests/${party}-${m}.json`]: { id: `${party}-${m}`, person: party, capacity: "outside-counsel", matter: `relationships/matters/${m}`, interest: "None", whose: "another-client", declared_on: "2026-12-20", handled_by: "nothing-needed" },
});
const budget = (id: string, m: string, over: Partial<MatterBudget> = {}): Files => ({ [`relationships/matter-budgets/${id}.json`]: { id, matter: m, from: "ruiz", version: 1, status: "draft", stages: [{ name: "Advice", cost: usd(1800) }], ...over } });
const bill = (id: string, over: Partial<Invoice> = {}): Files => ({ [`finance/invoices/${id}.json`]: { id, direction: "received", status: "issued", supplier: "ruiz", invoice_number: id, issue_date: "2026-12-20", currency: "USD", lines: [{ description: "Advice", line_amount: usd(1800) }], payable_amount: usd(1800), ...over } });

const TASKS = [{ id: "gather", what: "Gather the papers", done_by: "business" }, { id: "advise", what: "Say whether the agreement can end", done_by: "outside-counsel", knowledge: "contract law" }];
const DRAFT = { question: "Can the business end the agreement?", tasks: TASKS };
/** The tasks as a person settles them: a name for the business's own task and a cost for each. */
const SETTLED = { fill: { tasks: [{ ...TASKS[0], person: "ana", cost: usd(0) }, { ...TASKS[1], cost: usd(1500) }] } };

const business = (files: Files, model: () => unknown = () => DRAFT) => {
  const b = start(program, { ...BASE, ...files }, model);
  const list = { matters: () => b.list<LegalMatter>("relationships/matters"), budgets: () => b.list<MatterBudget>("relationships/matter-budgets"), work: () => b.list<CounselWork>("relationships/counsel-work"), requests: () => b.list<Request>("operations/requests"), decisions: () => b.list<DecisionRecord>("decisions") };
  return {
    ...b, ...list,
    add: (files: Files): void => { for (const [rel, v] of Object.entries(files)) b.put(rel, v); },
    decision: (id: string) => list.decisions().find((d) => d.id === id),
    decide: (id: string, answer: string): void => { const r = b.decide(id, answer); assert.ok(r.ok, r.ok ? "" : r.error); },
    /** Runs every matter once and answers each question by its task. Answers what was asked, and what the runs left open. */
    settle: async (say: Readonly<Record<string, Partial<Said>>> = {}): Promise<{ readonly asked: readonly string[]; readonly open: string }> => {
      const asked: string[] = [], open: string[] = [];
      for (const { id } of list.matters()) {
        let t = await b.runFor(id);
        while (t.waitsOn?.startsWith("confirm/")) { const task = t.waitsOn.split("/")[1]!; asked.push(task); t = await b.answered(t, { answer: "confirm", ...say[task] }); }
        assert.equal(t.outcome, "done", t.why);
        open.push(...t.lowered ?? []);
      }
      return { asked, open: open.join("; ") };
    },
  };
};
const APPROVE = "12.4.5.1.N3", ACCEPT = "12.4.5.3.N3", CHECK = "12.4.5.4.N3";
const wants = (b: ReturnType<typeof business>) => b.requests().map((r) => r.id).toSorted();
/** A business whose lawyer was chosen, may start, and has an accepted budget. */
const engaged = async (more: Files = {}) => {
  const b = business({ ...matter("m1"), ...firm("ruiz"), ...more });
  await b.settle({ [APPROVE]: SETTLED });
  b.decide("engage-counsel-for-m1", "ruiz");
  b.add({ ...ready("m1"), ...budget("b1", "m1") });
  await b.settle();
  return b;
};

test("a matter goes from a problem to a paid bill, and each step waits for the person who owns it", async () => {
  const b = business({ ...matter("m1"), ...firm("ruiz") });
  assert.deepEqual((await b.settle({ [APPROVE]: SETTLED })).asked, [APPROVE]);
  assert.deepEqual([b.matters()[0]?.status, b.matters()[0]?.question, b.matters()[0]?.tasks?.[0]?.person], ["in-progress", DRAFT.question, "ana"]);
  assert.deepEqual([b.decision("engage-counsel-for-m1")?.status, b.decision("engage-counsel-for-m1")?.candidates?.map((c) => c.id)], ["open", ["ruiz"]]);
  assert.deepEqual([b.requests().length, b.work().length], [0, 0], "nothing is asked for before a person chooses");

  b.decide("engage-counsel-for-m1", "ruiz");
  assert.match((await b.settle()).open, /no agreement with Firm ruiz is in force; Firm ruiz has not said whom else they act for/);
  assert.deepEqual(wants(b), ["wants-budget--party--m1-ruiz", "wants-contract--party--m1-ruiz"]); assert.equal(b.work().length, 0, "no work before the lawyer may start");

  b.add({ ...ready("m1"), ...budget("b1", "m1") });
  assert.deepEqual((await b.settle()).asked, [ACCEPT]);
  assert.equal(b.budgets()[0]?.status, "approved"); assert.deepEqual(b.work().map((w) => [w.id, w.from, w.asked, w.status]), [["m1-advise-ruiz", "ruiz", "Say whether the agreement can end", "open"]]);
  assert.match(b.requests().find((r) => r.wants === "budget")?.about ?? "", /^Room for 1,800 USD in the budget for Firm ruiz to act in matter m1/, "the room asked for follows the lawyer's own figure");

  b.put("relationships/counsel-work/m1-advise-ruiz.json", { ...b.work()[0], status: "in-progress", received_on: "2026-12-22", choices: [{ choice: "Give notice", by: "2099-01-10" }] });
  assert.deepEqual((await b.settle({ [CHECK]: { fill: { check_found: "It answers the question", readers: ["ana"] } } })).asked, [CHECK]);
  assert.deepEqual([b.work()[0]?.status, b.work()[0]?.readers], ["resolved", ["ana"]]);
  assert.deepEqual(b.decision("choose-for-m1-advise-ruiz")?.candidates?.map((c) => c.id.replace(/(?<=-by-[\d-]{10})-\w{4}$/, "")), ["choice-1-by-2099-01-10", "none-of-these"]);

  b.add(bill("i1")); await b.settle();
  assert.deepEqual(b.decision("pay-i1")?.reasons?.map((r) => r.kind), ["context", "for"]); assert.ok(!wants(b).includes("wants-payment--decision-record--pay-i1"));
  b.decide("pay-i1", "pay-1800-usd-to-ruiz"); await b.settle();
  assert.deepEqual(wants(b), ["wants-budget--party--m1-ruiz", "wants-contract--party--m1-ruiz", "wants-obligation--counsel-work--m1-advise-ruiz", "wants-payment--decision-record--pay-i1"]);
  assert.match(b.requests().find((r) => r.id === "wants-payment--decision-record--pay-i1")?.about ?? "", /^Pay Firm ruiz 1,800 USD for bill i1/);

  const before = JSON.stringify([b.matters(), b.budgets(), b.work(), b.requests(), b.decisions()]), prompts = b.prompts.length;
  assert.deepEqual((await b.settle()).asked, []); assert.equal(b.prompts.length, prompts);
  assert.equal(JSON.stringify([b.matters(), b.budgets(), b.work(), b.requests(), b.decisions()]), before, "a run with nothing new writes nothing");
  await b.close();
});

test("a matter that holds a secret or a person's name is never shown to a model, and still gets a start", async () => {
  for (const [over, why] of [[{ privileged: true }, /what a lawyer said/], [{ privileged: undefined }, /nobody has said/], [{ matter_type: "employment" }, /works here/], [{ counterparty: "joe" }, /a person is on the other side/], [{ counterparty: undefined }, /nothing says/]] as const) {
    const b = business({ ...matter("m1", over as Partial<LegalMatter>), "parties/joe.json": { id: "joe", kind: "person", name: "Joe Bloggs" } });
    await b.settle();
    assert.equal(b.prompts.length, 0, String(why)); assert.equal(b.matters()[0]?.tasks?.[0]?.id, "answer");
    await b.close();
  }
});

test("a secret matter's name and words reach no request and no decision", async () => {
  const b = business({ ...matter("m1", { name: "Sale of the Leeds shop", privileged: true }), ...firm("ruiz") });
  await b.settle({ [APPROVE]: { fill: { question: "May we sell Leeds?", tasks: [{ ...TASKS[1], what: "Advise on selling Leeds" }] } } });
  b.decide("engage-counsel-for-m1", "ruiz"); await b.settle();
  assert.equal(b.requests().length, 2);
  assert.ok(!JSON.stringify([b.requests(), b.decision("engage-counsel-for-m1")]).includes("Leeds"));
  await b.close();
});

test("a model that sets a cost, a person or no knowledge is refused, and the reason is told", async () => {
  assert.match(String(wrongTasks([{ ...TASKS[0], cost: usd(5) }])), /gives a cost/); assert.match(String(wrongTasks([{ ...TASKS[1], knowledge: " " }])), /what they must know/); assert.match(String(wrongTasks([TASKS[0], TASKS[0]])), /same id/); assert.equal(wrongTasks(TASKS), null);
  let n = 0;
  const b = business(matter("m1"), () => n++ === 0 ? { ...DRAFT, tasks: [{ ...TASKS[0], cost: usd(5) }] } : DRAFT);
  await b.settle();
  assert.ok(b.prompts.some((p) => p.includes("gives a cost, a day or a person"))); assert.equal(b.matters()[0]?.question, DRAFT.question);
  await b.close();
});

test("a no to what was written for a matter leaves the matter as it was, hires nobody and is not asked again until somebody writes the tasks", async () => {
  const b = business({ ...matter("m1"), ...firm("ruiz") });
  assert.match((await b.settle({ [APPROVE]: { answer: "reject", why: "wrong question" } })).open, /a person turned down what was written for matter m1, so it waits for somebody to write its question and tasks/);
  assert.deepEqual(b.matters()[0], { ...matter("m1")["relationships/matters/m1.json"] as LegalMatter, tasks: [] });
  const prompts = b.prompts.length; assert.deepEqual((await b.settle()).asked, []); assert.equal(b.prompts.length, prompts);
  assert.equal(b.decision("engage-counsel-for-m1"), undefined);
  b.put("relationships/matters/m1.json", { ...b.matters()[0], question: "My own question?", tasks: [TASKS[1]] });
  assert.deepEqual((await b.settle()).asked, [APPROVE]); assert.equal(b.prompts.length, prompts, "a model writes over nothing a person wrote");
  assert.deepEqual([b.matters()[0]?.question, b.matters()[0]?.facts?.length, b.decision("engage-counsel-for-m1")?.status], ["My own question?", 1, "open"]);
  await b.close();
});

test("with no law firm on record one is asked for, and the choice is put to a person once there is one", async () => {
  const b = business(matter("m1"));
  await b.settle();
  assert.deepEqual(wants(b), ["wants-supplier--legal-matter--m1"]); assert.equal(b.decision("engage-counsel-for-m1"), undefined);
  b.add(firm("ruiz")); await b.settle();
  assert.equal(b.decision("engage-counsel-for-m1")?.status, "open");
  b.decide("engage-counsel-for-m1", "no-outside-counsel"); await b.settle();
  assert.deepEqual([wants(b), b.work().length], [["wants-supplier--legal-matter--m1"], 0]);
  await b.close();
});

test("a lawyer who gave up the work gets none, and the person may choose another", async () => {
  const b = business({ ...matter("m1"), ...firm("ruiz"), ...firm("lopez"), ...ready("m1"), ...ready("m1", "lopez") });
  b.add({ "relationships/interests/ruiz-m1.json": { ...(b.list<Record<string, unknown>>("relationships/interests").find((d) => d["person"] === "ruiz")), handled_by: "gave-up-the-work" } });
  await b.settle(); b.decide("engage-counsel-for-m1", "ruiz");
  assert.match((await b.settle()).open, /gave up the work/); assert.equal(b.work().length, 0);
  b.decide("engage-counsel-for-m1", "lopez"); b.add(budget("b1", "m1", { from: "lopez" })); await b.settle();
  assert.deepEqual(b.work().map((w) => w.from), ["lopez"]);
  await b.close();
});

test("a no to a budget keeps the reason and waits for a new version, which is then asked about", async () => {
  const b = business({ ...matter("m1"), ...firm("ruiz") });
  await b.settle(); b.decide("engage-counsel-for-m1", "ruiz"); b.add({ ...ready("m1"), ...budget("b1", "m1") });
  await b.settle({ [ACCEPT]: { answer: "reject", why: "Too dear" } });
  assert.deepEqual([b.budgets()[0]?.status, b.budgets()[0]?.questions], ["draft", ["Too dear"]]);
  const again = await b.settle(); assert.deepEqual(again.asked, []); assert.match(again.open, /waits for a budget record from Firm ruiz with version 2: Too dear/);
  b.add(budget("b2", "m1", { version: 2, stages: [{ name: "Advice", cost: usd(1200) }] }));
  assert.deepEqual((await b.settle()).asked, [ACCEPT]); assert.equal(b.budgets()[1]?.status, "approved");
  await b.close();
});

test("work sent back is owed again, with what was missing", async () => {
  const b = await engaged();
  b.put("relationships/counsel-work/m1-advise-ruiz.json", { ...b.work()[0], status: "in-progress", received_on: "2026-12-22" });
  assert.match((await b.settle({ [CHECK]: { answer: "reject", why: "It names no clause" } })).open, /still owes m1-advise-ruiz/);
  assert.deepEqual([b.work()[0]?.received_on, b.work()[0]?.next], [undefined, "Sent back: It names no clause"]);
  assert.deepEqual((await b.settle()).asked, []);
  await b.close();
});

test("what speaks against a bill is laid before the person, and a no asks for no payment", async () => {
  const b = await engaged({ ...bill("i1", { payable_amount: usd(2500) }), ...bill("i2", { invoice_number: "i1", issue_date: "2026-12-21", lines: [{ description: "Advice", quantity: 2, unit_price: usd(900), line_amount: usd(1800) }] }) });
  const claims = (id: string) => b.decision(id)?.reasons?.filter((r) => r.kind === "against").map((r) => r.claim).join("; ") ?? "";
  assert.match(claims("pay-i1"), /has cost 2,500 USD, and the accepted budget is 1,800 USD|accepted no budget/); assert.match(claims("pay-i1"), /add up to 1,800 USD, and it asks for 2,500 USD/); assert.match(claims("pay-i1"), /No work from this firm/);
  assert.match(claims("pay-i2"), /same number as i1/);
  b.decide("pay-i1", "do-not-pay");
  assert.match((await b.settle()).open, /decided not to pay i1/); assert.ok(!wants(b).some((r) => r.startsWith("payment-for")));
  await b.close();
});

test("a bill goes to the matter whose number it carries, and a person says which matter an unclear one is for", async () => {
  const b = business({ ...matter("m1", { counsel: "ruiz", client_matter_id: "AC-1", privileged: false }), ...matter("m2", { counsel: "ruiz", client_matter_id: "AC-12", privileged: false }), ...firm("ruiz"), ...bill("i1", { payment_terms: "Our ref AC-12" }), ...bill("i2") });
  const { open } = await b.settle();
  assert.deepEqual(b.decision("pay-i1")?.reasons?.[0]?.citations?.map((c) => c.ref), ["relationships/matters/m2.json", "finance/invoices/i1.json"]);
  assert.equal(b.decision("pay-i2"), undefined); assert.match(open, /matter-for-i2 waits for a person/);
  assert.deepEqual(b.decision("matter-for-i2")?.options, ["m1", "m2", "no-matter"]);
  b.decide("matter-for-i2", "m1"); await b.settle();
  assert.equal(b.decision("pay-i2")?.reasons?.[0]?.citations?.[0]?.ref, "relationships/matters/m1.json");
  await b.close();
});

test("a yes covers only the sum the person read: a changed bill is asked about again, and what was asked on the old yes is taken back", async () => {
  const b = await engaged(bill("i1", { payable_amount: usd(1000), lines: [{ description: "Advice", line_amount: usd(1000) }] }));
  b.add(bill("i1", { payable_amount: usd(9000), lines: [{ description: "Advice", line_amount: usd(9000) }] }));
  b.decide("pay-i1", "pay-1000-usd-to-ruiz"); await b.settle();
  assert.ok(!wants(b).some((r) => r.startsWith("payment-for")), "a yes to 1,000 pays no 9,000");
  assert.match(b.decision("pay-i1-2")?.question ?? "", /9,000 USD/);
  b.decide("pay-i1-2", "pay-9000-usd-to-ruiz"); await b.settle();
  assert.match(b.requests().find((r) => r.id === "wants-payment--decision-record--pay-i1-2")?.about ?? "", /^Pay Firm ruiz 9,000 USD/);
  b.add(bill("i1", { payable_amount: usd(200), lines: [{ description: "Advice", line_amount: usd(200) }] })); await b.settle();
  const old = b.requests().find((r) => r.id === "wants-payment--decision-record--pay-i1-2");
  assert.match(old?.about ?? "", /^Do nothing: legal-matter\/m\d no longer calls for this/); assert.ok(!old?.about.includes("USD"));
  assert.equal(b.decision("pay-i1-3")?.status, "open");
  await b.close();
});

test("a part payment asks for the rest once, and a bill already paid in full is not put to anyone", async () => {
  const pay = (id: string, invoice: string, value: number): Files => ({ [`finance/payments/${id}.json`]: { id, invoice, direction: "outgoing", status: "approved", amount: usd(value) } });
  const b = await engaged({ ...bill("i1"), ...bill("i2", { invoice_number: "other" }), ...pay("p1", "i1", 100), ...pay("p2", "i2", 1800) });
  assert.equal(b.decision("pay-i2"), undefined);
  b.decide("pay-i1", "pay-1800-usd-to-ruiz"); await b.settle();
  assert.match(b.requests().find((r) => r.id === "wants-payment--decision-record--pay-i1")?.about ?? "", /^Pay Firm ruiz 1,700 USD/);
  b.add(pay("p3", "i1", 1700)); await b.settle();
  assert.equal(b.requests().filter((r) => r.wants === "payment").length, 1);
  await b.close();
});

test("when the business changes lawyer, the new one is asked for the work and the first one's bill is still put to a person", async () => {
  const b = await engaged({ ...firm("lopez"), ...ready("m1", "lopez") });
  b.decide("engage-counsel-for-m1", "lopez"); b.add({ ...budget("b9", "m1", { from: "lopez" }), ...bill("i1") });
  const { open } = await b.settle();
  assert.deepEqual(b.work().map((w) => w.id), ["m1-advise-lopez", "m1-advise-ruiz"]);
  assert.match(open, /m1-advise-ruiz is still asked of Firm ruiz, who no longer acts/);
  assert.ok(wants(b).includes("wants-budget--party--m1-lopez")); assert.equal(b.decision("pay-i1")?.status, "open");
  await b.close();
});

test("no work is given before a budget is accepted, nor after a no to it", async () => {
  const b = business({ ...matter("m1"), ...firm("ruiz"), ...ready("m1") });
  await b.settle(); b.decide("engage-counsel-for-m1", "ruiz");
  assert.match((await b.settle()).open, /sent no budget for matter m1, so no work is given yet/); assert.equal(b.work().length, 0);
  b.add(budget("b1", "m1")); await b.settle({ [ACCEPT]: { answer: "reject" } }); assert.equal(b.work().length, 0);
  await b.close();
});

test("the other side cannot be chosen as the lawyer, and an agreement that has ended is not in force", async () => {
  const b = business({ ...matter("m1"), ...firm("ruiz"), ...ready("m1") });
  await b.settle(); b.decide("engage-counsel-for-m1", "north-roasters");
  assert.match((await b.settle()).open, /North Roasters is on the other side/); assert.deepEqual(b.requests(), []);
  b.add({ "relationships/contracts/ruiz-letter.json": { id: "ruiz-letter", title: "Trademark filing", counterparty: "ruiz", contract_type: "service", status: "issued", ends: "2023-12-31" } });
  b.decide("engage-counsel-for-m1", "ruiz"); assert.match((await b.settle()).open, /no agreement with Firm ruiz is in force/);
  assert.ok(wants(b).includes("wants-contract--party--m1-ruiz"));
  await b.close();
});

test("a day set after the matter was agreed changes the open work, a missed one is named, and a moved day to choose by is asked for again", async () => {
  const notice = (id: string, respond_by: string): Files => ({ [`legal/authority-notices/${id}.json`]: { id, authority: "County Court", kind: "other", subject: "Answer the claim", received_on: "2026-12-01", risk: "r1", respond_by } });
  const b = await engaged(matter("m1", { risk: "r1" }));
  b.add({ ...notice("n1", "2099-01-05"), ...notice("n2", "2020-01-05") });
  const { open } = await b.settle();
  assert.equal(b.work()[0]?.due, "2099-01-05");
  assert.match(open, /the day for "Answer County Court" was 2020-01-05/); assert.match(open, /is due on 2099-01-05, which matter m1 does not say/);
  const says = (by: string) => b.put("relationships/counsel-work/m1-advise-ruiz.json", { ...b.work()[0], status: "in-progress", received_on: "2026-12-22", choices: [{ choice: "Appeal", by }] });
  const yes = { [CHECK]: { fill: { check_found: "Fine", readers: ["ana"] } } };
  says("2099-02-01"); await b.settle(yes);
  b.put("operations/requests/wants-obligation--counsel-work--m1-advise-ruiz.json", { ...b.requests().find((r) => r.wants === "obligation"), status: "approved" });
  b.put("relationships/counsel-work/m1-advise-ruiz.json", { ...b.work()[0], choices: [{ choice: "Appeal", by: "2099-01-08" }] }); await b.settle();
  assert.match(b.requests().find((r) => r.id === "wants-obligation--counsel-work--m1-advise-ruiz-2")?.about ?? "", /must choose in matter m1 by 2099-01-08/);
  assert.match(b.decision("choose-for-m1-advise-ruiz")?.question ?? "", /by 2099-01-08/); assert.ok(!JSON.stringify([b.requests(), b.decisions()]).includes("Appeal"), "what a lawyer said stays in the work");
  await b.close();
});

test("a text that may name a person is told from one that names an organization on record", async () => {
  const facts = { today: "2026-12-23", records: new Map([["parties", [{ id: "n", value: { id: "n", kind: "organization", name: "North Roasters" } }, { id: "j", value: { id: "j", kind: "person", name: "maria Lopez" } }]]]) } as unknown as Parameters<typeof mayName>[0];
  const yes = ["Maria Lopez says she was ill", "Offer Maria money", "Jane Doe asks for her data", "The cook Tom told the inspector", "Write to jane@example.com", "Mr. Baker was sacked", "MARIA was ill", "maria's treatment"], no = ["Spoiled beans from North Roasters", "Can the business end the agreement?", "The claim came in March"];
  assert.deepEqual([...yes, ...no].map((t) => mayName(facts, t)), [...yes.map(() => true), ...no.map(() => false)]);
  assert.equal(namesKnown(facts, "Does California law let the business end it?"), false, "a law a model names is no person");
  const b = business({ ...matter("m1", { name: "Jane Doe asks for her data", matter_type: "regulatory" }), ...firm("ruiz") });
  await b.settle(); b.decide("engage-counsel-for-m1", "ruiz"); await b.settle();
  assert.equal(b.prompts.length, 0); assert.ok(!JSON.stringify([b.requests(), b.decision("engage-counsel-for-m1")]).includes("Doe"));
  await b.close();
});

test("a number that is not a matter's is not read as one, and a faulty bill is never called sound", async () => {
  const b = await engaged({ ...matter("m1", { client_matter_id: "12" }), ...bill("i1", { lines: [{ description: "Matter ACME-009", line_amount: usd(1800) }] }), ...bill("i2", { invoice_number: "R1", lines: [{ description: "Advice, 12 hours", quantity: 2, unit_price: usd(300), line_amount: usd(1000) }], payable_amount: usd(1000) }), ...bill("i3", { invoice_number: "r1", currency: "EUR", status: "issued", due_date: "2020-01-01" }) });
  assert.ok(b.decision("matter-for-i1"), "a number nobody knows is asked about");
  const why = (id: string) => JSON.stringify(b.decision(id)?.reasons);
  assert.match(why("pay-i2"), /1 line does not add up/); assert.match(why("pay-i2"), /same number as i3/); assert.match(why("pay-i3"), /mixes currencies: EUR and USD/); assert.match(why("pay-i3"), /which has passed/);
  await b.close();
});

test("a bill or matter whose id looks like a second question is still its own", async () => {
  const b = await engaged({ ...bill("i1", { payable_amount: usd(1000), lines: [{ description: "Advice", line_amount: usd(1000) }] }), ...bill("i1-2", { payable_amount: usd(500), lines: [{ description: "Advice", line_amount: usd(500) }] }) });
  b.decide("pay-i1", "pay-1000-usd-to-ruiz"); b.decide("pay-i1-2", "pay-500-usd-to-ruiz"); await b.settle();
  assert.deepEqual(Object.fromEntries(b.requests().filter((r) => r.wants === "payment").map((r) => [r.id, r.about.match(/\S+ USD/)?.[0]])), { "wants-payment--decision-record--pay-i1": "1,000 USD", "wants-payment--decision-record--pay-i1-2": "500 USD" });
  b.add(bill("i1", { payable_amount: usd(700), lines: [{ description: "Advice", line_amount: usd(700) }] })); await b.settle();
  assert.match(b.decision("pay-i1-3")?.question ?? "", /700 USD/);
  await b.close();
  const two = business({ ...matter("m1"), ...matter("m1-2"), ...firm("ruiz") });
  await two.settle();
  assert.deepEqual([two.decision("engage-counsel-for-m1"), two.decision("engage-counsel-for-m1-2")].map((d) => d?.question.match(/matter \S+(?=\?)/)?.[0]), ["matter m1", "matter m1-2"]);
  const before = JSON.stringify(two.decisions()); await two.settle(); assert.equal(JSON.stringify(two.decisions()), before);
  await two.close();
});

test("a yes to one firm pays no other, a bill paid by hand is asked for no more, and a no then a yes pays again", async () => {
  const b = await engaged({ ...firm("lopez"), ...bill("i1") }), about = () => b.requests().find((r) => r.id === "wants-payment--decision-record--pay-i1")?.about ?? "";
  b.decide("pay-i1", "pay-1800-usd-to-ruiz"); await b.settle(); assert.match(about(), /^Pay Firm ruiz 1,800 USD/);
  b.decide("pay-i1", "do-not-pay"); await b.settle(); assert.match(about(), /^Do nothing/);
  b.decide("pay-i1", "pay-1800-usd-to-ruiz"); await b.settle(); assert.match(about(), /^Pay Firm ruiz 1,800 USD/);
  b.add({ "finance/payments/p1.json": { id: "p1", invoice: "i1", direction: "outgoing", status: "fulfilled", amount: usd(1800) } });
  assert.ok(!(await b.settle()).open.includes("not paid in full")); assert.match(about(), /^Do nothing/);
  await b.close();
  const c = await engaged({ ...firm("lopez"), ...bill("i1") });
  c.decide("pay-i1", "pay-1800-usd-to-ruiz"); c.add(bill("i1", { supplier: "lopez" })); await c.settle();
  assert.ok(!wants(c).some((r) => r.startsWith("payment-for"))); assert.match(c.decision("pay-i1-2")?.question ?? "", /Firm lopez/);
  await c.close();
});

test("a second matter with the same firm leaves a bill where a person was asked about it", async () => {
  const b = await engaged(); b.add(bill("i1")); await b.settle();
  b.decide("pay-i1", "pay-1800-usd-to-ruiz"); b.add(matter("m2", { counsel: "ruiz" })); await b.settle();
  assert.ok(wants(b).includes("wants-payment--decision-record--pay-i1")); assert.equal(b.decision("matter-for-i1"), undefined);
  await b.close();
});

test("a task a person adds later is asked for too, and what a person wrote by hand is kept", async () => {
  const b = await engaged();
  b.put("relationships/counsel-work/m1-advise-ruiz.json", { ...b.work()[0], asked: "My own fuller words", due: "2027-01-02" });
  b.add({ "relationships/matters/m1.json": { ...b.matters()[0], tasks: [TASKS[1], { id: "court", what: "Appear in court", done_by: "outside-counsel", knowledge: "procedure" }] } });
  const { open } = await b.settle();
  assert.deepEqual(b.work().map((w) => w.id), ["m1-advise-ruiz", "m1-court-ruiz"]); assert.equal(b.work()[0]?.asked, "My own fuller words"); assert.equal(b.work()[0]?.due, "2027-01-02");
  assert.match(open, /m1-advise-ruiz asks for something else/);
  await b.close();
});

test("an answer to a choice holds only for the words the lawyer had written", async () => {
  const b = await engaged(), says = (choice: string) => b.put("relationships/counsel-work/m1-advise-ruiz.json", { ...b.work()[0], status: "in-progress", received_on: "2026-12-22", choices: [{ choice, by: "2099-01-10" }] });
  const yes = { [CHECK]: { fill: { check_found: "Fine", readers: ["ana"] } } };
  says("Accept the offer"); await b.settle(yes);
  b.decide("choose-for-m1-advise-ruiz", b.decision("choose-for-m1-advise-ruiz")!.candidates![0]!.id); await b.settle();
  assert.equal(b.decision("choose-for-m1-advise-ruiz-2"), undefined);
  says("Refuse the offer and sue"); await b.settle(yes);
  assert.equal(b.decision("choose-for-m1-advise-ruiz-2")?.status, "open");
  await b.close();
});

test("a bill from nobody on record is not put to a person, and an approved sum that is no longer what is left is named", async () => {
  const b = await engaged({ ...bill("i1"), "supply-chain/suppliers/odd.json": { id: "odd", name: "Odd Law", supplies: ["legal services"], status: "approved" }, ...bill("i2", { supplier: "odd" }) });
  b.decide("matter-for-i2", "m1"); b.decide("pay-i1", "pay-1800-usd-to-ruiz");
  assert.match((await b.settle()).open, /i2 is from no supplier with a party on record/); assert.equal(b.decision("pay-i2"), undefined);
  b.put("operations/requests/wants-payment--decision-record--pay-i1.json", { ...b.requests().find((r) => r.id === "wants-payment--decision-record--pay-i1"), status: "approved" });
  b.add({ "finance/payments/p1.json": { id: "p1", invoice: "i1", direction: "outgoing", status: "fulfilled", amount: usd(400) } });
  assert.match((await b.settle()).open, /wants-payment--decision-record--pay-i1 was approved for another sum than is left on the bill now, so tell whoever pays it: Pay Firm ruiz 1,400 USD/);
  await b.close();
});

test("a paid bill that is cancelled and sent again, or moved to another matter, says what was already asked or paid", async () => {
  const b = await engaged({ ...matter("m2"), ...bill("i1", { status: "void" }), "finance/payments/p1.json": { id: "p1", invoice: "i1", direction: "outgoing", status: "fulfilled", amount: usd(1800) }, ...bill("i2", { invoice_number: "i1" }), ...bill("i3", { invoice_number: "z" }) });
  assert.match(JSON.stringify(b.decision("pay-i2")?.reasons), /i1 was cancelled and looks like the same bill, and 1,800 USD is paid/);
  b.decide("pay-i3", "pay-1800-usd-to-ruiz"); await b.settle();
  b.add({ "decisions/matter-for-i3.decision.json": { id: "matter-for-i3", question: "Which?", status: "decided", answer: "m2", reasons: [{ claim: "c", kind: "context", citations: [{ ref: "finance/invoices/i3.json" }, { ref: "relationships/matters/m2.json" }] }], provenance: { drafted_by: { kind: "person", id: "ana" }, approved_by: "ana", approved_at: "2026-12-23T00:00:00Z", phase: "beachhead" } } });
  await b.settle();
  assert.ok(b.decision("pay-i3-2")); assert.match(b.requests().find((r) => r.id === "wants-payment--decision-record--pay-i3")?.about ?? "", /^Do nothing/);
  await b.close();
});

test("a firm a person took off the open choice stays off, one they added stays on, and a withdrawn question is no answer", async () => {
  const b = business({ ...matter("m1"), ...firm("ruiz"), ...firm("lopez") });
  await b.settle();
  const d = b.decision("engage-counsel-for-m1")!, ana = { kind: "person", id: "ana" };
  b.put("decisions/engage-counsel-for-m1.decision.json", { ...d, note: "Ask Bo", candidates: [...d.candidates!.map((c) => c.id === "ruiz" ? { ...c, withdrawn_by: "ana" } : c), { id: "okoro", label: "Okoro", proposed_by: ana }] });
  b.add(firm("new")); await b.settle();
  const now = b.decision("engage-counsel-for-m1")!;
  assert.deepEqual(now.candidates?.map((c) => [c.id, c.withdrawn_by]).toSorted(), [["lopez", undefined], ["new", undefined], ["okoro", undefined], ["ruiz", "ana"]]); assert.equal(now.note, "Ask Bo");
  b.put("decisions/engage-counsel-for-m1.decision.json", { ...now, status: "withdrawn" });
  assert.match((await b.settle()).open, /was withdrawn, and the matter still gives work to a lawyer/);
  await b.close();
});

test("each question shows what it is about in words", async () => {
  const b = await engaged(), t = await b.runFor("m1");
  assert.equal(t.waitsOn ?? null, null);
  b.put("relationships/counsel-work/m1-advise-ruiz.json", { ...b.work()[0], status: "in-progress", received_on: "2026-12-22", stands: "The business can end it", choices: [{ choice: "Send notice", by: "2099-01-10" }] });
  const asked = await b.runFor("m1"), note = asked.lines.findLast((l) => l.wait === asked.waitsOn)?.note ?? "";
  assert.match(note, /Firm ruiz was asked: /); assert.match(note, /Where the matter stands: The business can end it/); assert.match(note, /- Send notice, by 2099-01-10/);
  await b.close();
});

test("a question to a person ends each sentence once, whatever full stop the model wrote", async () => {
  const b = business(matter("m1"), () => ({ ...DRAFT, tasks: [{ ...TASKS[1], what: "Say whether it can end.", knowledge: "Contract law." }] }));
  const asked = await b.runFor("m1"), note = asked.lines.findLast((l) => l.wait === asked.waitsOn)?.note ?? "";
  assert.match(note, /It is for a lawyer, who must know this: Contract law\. Nobody has said/); assert.doesNotMatch(note, /\.\./);
  await b.close();
});

test("what losing would cost is said not to be on record when no record says it, and never guessed by a model", async () => {
  const guess = { ...DRAFT, could_lose: "It loses its customers" }, notice = { id: "n1", authority: "Test Court", received_on: "2026-12-01", kind: "assessment", subject: "Test notice", status: "open", risk: "r1" };
  const lost = async (over: Partial<LegalMatter>, files: Files = {}) => { const b = business({ ...matter("m1", over), ...files }, () => guess); const t = await b.runFor("m1"), q = t.lines.findLast((l) => l.wait === t.waitsOn)?.question; await b.close(); return q?.kind === "confirm" ? q.records[0]?.value["could_lose"] : undefined; };
  const unsaid = "When this was written, nothing on record said what losing this would cost";
  assert.equal(await lost({}), unsaid);
  assert.equal(await lost({ privileged: true }), unsaid, "a matter no model may be shown says it too");
  assert.equal(await lost({ exposure: usd(9000) }), guess.could_lose);
  assert.equal(await lost({ could_lose: "My own words" }), "My own words");
  assert.equal(await lost({ risk: "r1" }, { "legal/authority-notices/n1.json": notice }), unsaid);
  assert.equal(await lost({ risk: "r1" }, { "legal/authority-notices/n1.json": { ...notice, amount: usd(400) } }), guess.could_lose);
});

test("a matter names the business's own contract with the other side, and no draft or cancelled one", async () => {
  const paper = (id: string, over = {}): Files => ({ [`relationships/contracts/${id}.json`]: { id, title: "Wholesale agreement", counterparty: "north-roasters", contract_type: "reseller", status: "issued", ...over } });
  const b = business({ ...matter("m1"), ...paper("whole"), ...paper("old", { status: "void" }), ...paper("new", { status: "draft" }), ...paper("else", { counterparty: "ruiz" }) });
  await b.settle({ [APPROVE]: SETTLED });
  assert.deepEqual(b.matters()[0]?.turns_on, ["relationships/contracts/whole"]); assert.match(b.prompts.join(), /Wholesale agreement/);
  await b.close();
});

test("a bill that comes after the matter is closed is still put to a person, and nothing else is asked for it", async () => {
  const b = await engaged();
  b.put("relationships/matters/m1.json", { ...b.matters()[0], status: "closed" }); b.add(bill("i1"));
  assert.deepEqual((await b.settle()).asked, []); assert.equal(b.decision("pay-i1")?.status, "open");
  b.decide("pay-i1", "pay-1800-usd-to-ruiz"); await b.settle();
  assert.ok(wants(b).includes("wants-payment--decision-record--pay-i1"));
  await b.close();
});

test("a budget's total counts its expenses, and a bill inside that total is not over it", async () => {
  const b = await engaged({ ...bill("i1", { lines: [{ description: "Advice and court fee", line_amount: usd(2000) }], payable_amount: usd(2000) }) });
  assert.match(JSON.stringify(b.decision("pay-i1")?.reasons), /has cost 2,000 USD, and the accepted budget is 1,800 USD/);
  await b.close();
  const c = business({ ...matter("m1"), ...firm("ruiz") });
  await c.settle({ [APPROVE]: SETTLED }); c.decide("engage-counsel-for-m1", "ruiz");
  c.add({ ...ready("m1"), ...budget("b1", "m1", { stages: [{ name: "Advice", cost: usd(1800), expenses: [{ what: "Court fee", amount: usd(200) }] }] }), ...bill("i1", { lines: [{ description: "Advice and court fee", line_amount: usd(2000) }], payable_amount: usd(2000) }) });
  await c.settle();
  assert.match(c.requests().find((r) => r.wants === "budget")?.about ?? "", /^Room for 2,000 USD/); assert.doesNotMatch(JSON.stringify(c.decision("pay-i1")?.reasons), /accepted budget is/);
  await c.close();
});

test("a law firm acts under a service agreement or the letter the matter names, and not under any other paper", async () => {
  const paper = (id: string, over: object): Files => ({ [`relationships/contracts/${id}.json`]: { id, title: id, counterparty: "ruiz", contract_type: "nda", status: "issued", ...over } });
  const b = business({ ...matter("m1"), ...firm("ruiz"), ...paper("secrecy", {}) });
  await b.settle(); b.decide("engage-counsel-for-m1", "ruiz");
  assert.match((await b.settle()).open, /no agreement with Firm ruiz is in force/);
  b.put("relationships/matters/m1.json", { ...b.matters()[0], contract: "letter" }); b.add(paper("letter", { contract_type: "other" }));
  assert.doesNotMatch((await b.settle()).open, /no agreement with/);
  b.add(paper("letter", { contract_type: "other", ending: { notice_on: "2020-01-01", by: "them", last_day: "2020-02-01" } }));
  assert.match((await b.settle()).open, /no agreement with Firm ruiz is in force/);
  await b.close();
});

test("an answered request is asked again when its sum changes, and not when only other words do", async () => {
  const b = business({ ...matter("m1"), ...firm("ruiz") });
  await b.settle({ [APPROVE]: SETTLED }); b.decide("engage-counsel-for-m1", "ruiz"); await b.settle();
  const yes = (id: string) => b.put(`operations/requests/${id}.json`, { ...b.requests().find((r) => r.id === id), status: "approved" });
  yes("wants-budget--party--m1-ruiz"); b.add(budget("b1", "m1", { stages: [{ name: "Advice", cost: usd(1500) }] })); await b.settle({ [ACCEPT]: { answer: "reject", why: "Say what the figures rest on" } });
  assert.ok(!wants(b).includes("wants-budget--party--m1-ruiz-2"), "the lawyer's figure is the one already agreed");
  b.add(budget("b2", "m1", { version: 2, stages: [{ name: "Advice", cost: usd(2600) }] })); await b.settle({ [ACCEPT]: { answer: "reject" } });
  yes("wants-budget--party--m1-ruiz-2"); b.add(budget("b3", "m1", { version: 3, stages: [{ name: "Advice", cost: usd(1500) }] })); await b.settle();
  assert.match(b.requests().find((r) => r.id === "wants-budget--party--m1-ruiz-3")?.about ?? "", /^Room for 1,500 USD/);
  await b.close();
});

test("the process says what it cannot do yet", () => {
  assert.deepEqual(holesOf(program).map((h) => h.at), ["12.4.5.2.N6", "12.4.5.3.N2", "12.4.5.4.N2", "12.4.5.5.N5", "12.4.5.5.N6", "12.4.5.6.N1"]);
});
