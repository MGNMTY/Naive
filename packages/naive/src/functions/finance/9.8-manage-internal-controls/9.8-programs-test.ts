// Internal controls (9.8) on businesses that are not the ones its examples hold: several auditors, duties, services,
// boards, processes and currencies, none at all, a second run, and one odd record among good ones. Every value is made up.
//
//   node packages/naive/src/functions/finance/9.8-manage-internal-controls/9.8-programs-test.ts
import { test } from "node:test";
import { deepEqual, equal, match } from "node:assert/strict";
import { placeOf } from "../../../engine/program/acts.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { Board } from "../../../records/types/board.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { asks, factsOf, raisedBy, withRequests } from "../records-for-tests.ts";
import { requestOf, type Asking } from "../asks-for-records.ts";
import type { Findings } from "../findings.ts";
import { type Rec, rec, TEST_NOW } from "../silent-activities/what-an-activity-writes.ts";
import { overseers, partLimits, processDangers } from "./9.8.1-establish-internal-controls-policies-and-procedures/controls-set-up.ts";
import { auditorLetters, dutyReports, managementReport, serviceReports } from "./9.8.3-report-on-internal-controls-compliance/controls-reported.ts";

const idsOf = (found: Findings): readonly string[] => found.wants.map(requestOf);
const audit = (id: string, kind: Audit["kind"], over: Partial<Audit> = {}): Rec => rec(Audit, {
  id, status: kind === "internal" ? "completed" : "active", title: `Look at ${id}`, kind, scope: "The accounts", objective: "Say whether the controls worked", period_start: "2025-01-01", period_end: "2025-12-31",
  ...(kind === "internal" ? { criteria: ["A standard"], conclusion: "All worked." } : { party: `${id}-firm` }), ...over,
});
const control = (id: string, over: Partial<Control> = {}): Rec => rec(Control, { id, status: "active", name: `The ${id}`, objective: "Keep the accounts right", component: "control-activity", kind: "preventive", owner: "dana", ...over });
const tried = (id: string, of: string, on: string, result: ControlTest["result"]): Rec => rec(ControlTest, { id, control: of, tested_on: on, method: "inspection", sample: 5, exceptions: result === "effective" ? 0 : 1, result });
const finding = (id: string, over: Partial<AuditFinding> = {}): Rec => rec(AuditFinding, { id, status: "open", title: id, condition: "One lock was open.", effect: "Money could go", grade: "minor-nonconformity", control: "lock", ...over });
const duty = (id: string, over: Partial<Obligation> = {}): Rec => rec(Obligation, { id, title: `Report on the controls, ${id}`, kind: "report", authority: `${id} office`, basis: "Rule 9", recurrence: "annual", due_date: "2026-04-30", prep_days: 10, owner: "dana", status: "upcoming", ...over });
const service = (id: string, users?: string): Rec => rec(Service, { id, status: "active", name: `The ${id} service`, description: "Something people use", kind: "customer-facing", supplier: "a-host", ...(users ? { users } : {}) });

const books = [audit("own", "internal"), audit("tax-audit", "external"), audit("bank-audit", "external"), tried("t1", "lock", "2025-03-01", "ineffective"), tried("t2", "lock", "2025-11-01", "effective"), finding("open-lock")];

test("two outside auditors get a letter each, the later test counts, and each figure says whose letter it is for", () => {
  const f = factsOf(TEST_NOW, ...books), found = auditorLetters.find(f);
  deepEqual(idsOf(found), ["wants-disclosure--audit--bank-audit", "wants-disclosure--audit--tax-audit"]);
  deepEqual(found.figures["Which controls worked, which failed and which were not tested"], { "bank-audit": { lock: "effective" }, "tax-audit": { lock: "effective" } });
});
test("one odd auditor holds up only its own letter, and a business with no outside auditor asks for nothing", () => {
  const found = auditorLetters.find(factsOf(TEST_NOW, ...books, audit("nameless", "external", { party: undefined })));
  deepEqual([found.wants.length, found.lacks], [2, ["the firm and the period of audit nameless"]]);
  deepEqual(auditorLetters.find(factsOf(TEST_NOW, audit("own", "internal"))), { wants: [], lacks: [], figures: {} });
});
test("the letter, the lender's copy and the customers' report of one day are three requests", () => {
  const f = factsOf(TEST_NOW, ...books, audit("shop-check", "external", { status: "completed", title: "Look at the shop service", conclusion: "Fine." }), duty("lender"), control("lock"), service("shop", "the shoppers"));
  const ids = [auditorLetters, dutyReports, serviceReports].flatMap((a) => Object.keys(asks(a, f).raised));
  deepEqual(ids, ["wants-disclosure--audit--bank-audit", "wants-disclosure--audit--tax-audit", "wants-disclosure--2025-12-31--obligation--lender", "wants-disclosure--service--shop-shop-check"]);
});
test("a second run writes nothing, an open letter is brought up to date and an answered one gets one beside it", () => {
  const place = placeOf(Request), first = factsOf(TEST_NOW, ...books), worse = factsOf(TEST_NOW, audit("own", "internal", { conclusion: "Some failed." }), ...books.slice(1));
  const again = (a: Asking, f: typeof first, status: Request["status"]) => asks(a, withRequests(f, place, raisedBy(a, first, status)));
  deepEqual(again(auditorLetters, first, "requested"), { raised: {}, updated: {} });
  deepEqual(Object.keys(again(auditorLetters, worse, "requested").updated), ["wants-disclosure--audit--bank-audit", "wants-disclosure--audit--tax-audit"]);
  deepEqual(Object.keys(again(auditorLetters, worse, "approved").raised), ["wants-disclosure--audit--bank-audit-new-conclusion", "wants-disclosure--audit--tax-audit-new-conclusion"]);
});
test("a duty whose day has passed is asked about while the others are reported, each on the check of its own year", () => {
  const found = dutyReports.find(factsOf(TEST_NOW, audit("own", "internal"), audit("older", "internal", { period_end: "2024-12-31" }), control("lock"), finding("open-lock", { grade: "major-nonconformity" }), duty("bank"), duty("gone", { due_date: "2026-01-31" }), duty("month", { recurrence: "monthly" })));
  deepEqual(idsOf(found), ["wants-disclosure--2025-12-31--obligation--bank"]);
  equal(found.lacks.length, 2);
  match(String(found.wants[0]?.about), /may not say the controls worked: One lock was open\.$/);
});
test("a service nobody examined is claimed nothing about, and one that names no users holds up only itself", () => {
  const found = serviceReports.find(factsOf(TEST_NOW, audit("a", "external", { status: "completed", title: "Look at the shop service", conclusion: "Fine." }), control("lock"), service("shop", "the shoppers"), service("till", "the clerks"), service("mail")));
  deepEqual([idsOf(found), found.lacks], [["wants-disclosure--service--shop-a"], ["for the service mail, who uses it"]]);
  match(found.notes?.[0] ?? "", /nobody has examined.*: till$/);
});
test("where nobody has looked the report does not say that nothing is wrong", () => {
  const { figures } = managementReport.find(factsOf(TEST_NOW, control("lock", { tested_every: "monthly" }), control("key")));
  deepEqual([figures["Which weaknesses are open, the most serious first, and who must answer each"], figures["Which tests are overdue"], figures["Which controls do not say how often they are tested"]], [null, ["lock"], ["key"]]);
});

const seat = (id: string, person: string | null) => ({ id, person, type: "independent" as const, appointed_by: "board" });
const people = rec(People, { venture: "a-shop", mode: "team", people: [{ id: "dana", name: "Dana", role: "founder" }] });
test("two boards with an empty seat are two requests, a duty with no board asks for one, and no duty asks for no committee", () => {
  const two = rec(Board, { updated: "2026-01-01", boards: ["north", "south"].map((id) => ({ id, kind: "formal" as const, meets: "quarterly" as const, seats: [seat(`${id}-1`, null), seat(`${id}-2`, "dana")] })) });
  const none = rec(Board, { updated: "2026-01-01", boards: [] }), unit = rec(OrgUnit, { id: "shop", status: "active", name: "Shop" });
  deepEqual(idsOf(overseers.find(factsOf(TEST_NOW, two, people, unit, duty("tax", { title: "Pay the tax", basis: "Act" })))), ["wants-board--board--north", "wants-board--board--south"]);
  deepEqual(idsOf(overseers.find(factsOf(TEST_NOW, none, people, unit, duty("law", { title: "Have two directors" })))), ["wants-board--obligation--law"]);
});

const process = (id: string, steps = true): Rec => rec(Process, { id, name: `The ${id} work`, purpose: "Do it well", owner: "dana", trigger: "A bill falls due", status: "active", ...(steps ? { steps: [{ id: "one", do: "Look", by: "dana", control_point: false }] } : {}) });
const risk = (id: string, currency: string, over: Partial<Risk> = {}): Rec => rec(Risk, {
  id, title: id, cause: "A cause", consequence: "A loss", category: "operational", owner: "dana", likelihood: { low: 0.1, high: 0.2 }, impact: { low: 100, high: 1000, currency, estimate: { basis: "Last year", by: "dana" } }, treatment: "reduce", status: "open", review_date: "2026-09-30", ...over,
});
test("each process is asked about on its own, even where one id begins with another, and the cost is in each currency", () => {
  const f = factsOf(TEST_NOW, process("pay"), process("pay-staff"), process("blank", false), risk("a", "USD", { related: ["process/pay"] }), risk("b", "EUR", { related: ["process/pay-staff"] })), found = processDangers.find(f);
  deepEqual(idsOf(found), ["wants-risk--process--pay", "wants-metric--process--pay", "wants-risk--process--pay-staff", "wants-metric--process--pay-staff"]);
  deepEqual([found.lacks, found.figures["What the listed risks of the process could cost in a year"]], [["the steps of process blank"], { USD: { low: 10, high: 200 }, EUR: { low: 10, high: 200 } }]);
});
test("a risk in another currency is left out of the limit and named, and a business with no parts keeps one limit", () => {
  const policy = rec(Policy, { id: "rules", status: "approved", title: "Rules", topic: "risk", purpose: "Say how much", scope: "All", owner: "dana", rules: [{ id: "r", text: "No fraud" }], limits: [{ id: "all", name: "Most the whole business may lose", amount: { value: 5000, currency: "EUR" } }], effective_from: "2026-01-01", review_date: "2027-01-01" });
  const found = partLimits.find(factsOf(TEST_NOW, policy, risk("a", "EUR"), risk("b", "USD")));
  deepEqual([idsOf(found), found.figures["How much of the limit for the whole business is left"]], [["wants-policy--policy--rules"], { EUR: 4800 }]);
  match(found.notes?.[0] ?? "", /the limit is in EUR.*: b$/);
});
