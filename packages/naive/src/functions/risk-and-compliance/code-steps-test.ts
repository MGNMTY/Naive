// Tests the risk-and-compliance function's code steps (each in the folder of the element it serves): the code bodies and
// the tests. Each rule is run twice over a business in memory (MemoryFs), once where it holds and once where it does
// not, and once more over the coaching example venture on disk, which is the business these rules will meet. It also
// holds CODE_STEPS to the functions the file exports.
//
//   node packages/naive/src/functions/risk-and-compliance/code-steps-test.ts

import { Effect } from "effect";
import { fileURLToPath } from "node:url";
import { MemoryFs, NodeFs } from "../../core/effect/fs.ts";
import type { StepContext } from "../../engine/program/code.ts";
import type { Obligation } from "../../records/types/records.d.ts";
import { CODE_STEPS } from "./code-steps.ts";
import * as f0 from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/11.1.1.5-prepare-and-report-enterprise-risk-to-executive-management-and-board/report-enterprise-risk.ts";
import * as f1 from "./11.1-manage-enterprise-risk/11.1.1-establish-the-enterprise-risk-framework-and-policies/owes-a-risk-report.ts";
import * as f2 from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.7-coordinate-business-unit-and-functional-risk-management-activities/risk-to-coordinate.ts";
import * as f3 from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/risk-outside-the-register.ts";
import * as f4 from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/risk-process-followed.ts";
import * as f5 from "./11.1-manage-enterprise-risk/11.1.2-oversee-and-coordinate-enterprise-risk-management-activities/what-the-rules-read.ts";
import * as f6 from "./11.2-manage-compliance/11.2.2-manage-regulatory-compliance/11.2.2.8-compile-and-communicate-internal-and-regulatory-compliance-reports/report-is-owed.ts";
import * as f7 from "./11.4-manage-business-resiliency/11.4.2-perform-continuous-business-operations-planning/someone-to-tell.ts";
import * as f8 from "./entity-or-validation.ts";
import * as f9 from "./find-due.ts";
import * as f10 from "./risks-worth-drafting.ts";

const own = { ...f0, ...f1, ...f2, ...f3, ...f4, ...f5, ...f6, ...f7, ...f8, ...f9, ...f10 };
import { keyOf } from "../../engine/program/code.ts";

const { riskProcessFollowed, riskToCoordinate, riskOutsideTheRegister, owesARiskReport, reportIsOwed, someoneToTell, entityOrValidation, risksWorthDrafting, alertDate, findDue } = own;

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
const on = <A>(files: Record<string, unknown>, e: Effect.Effect<A, unknown, "kernel/Files">): A =>
  Effect.runSync(e.pipe(Effect.provide(MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]))))));
const onDisk = <A>(e: Effect.Effect<A, unknown, "kernel/Files">): A => Effect.runSync(e.pipe(Effect.provide(NodeFs)));
const ctx = (step: string, dir = "/v"): StepContext => ({ dir, workflow: "risk-and-compliance/x", run: "r2", step });
const coaching = fileURLToPath(new URL("../../records/examples/coaching/ventures/steadfast", import.meta.url));
const day = (offset: number): string => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

const venture = (over: Record<string, unknown> = {}) => ({ "/v/venture.json": { id: "v", name: "V", phase: "discovery", departments: ["strategy", "risk-and-compliance"], ...over } });
const risk = (id: string, over: Record<string, unknown> = {}) => ({ id, title: id, cause: "c", consequence: "c", category: "legal", owner: "p-1", likelihood: { low: 0.1, high: 0.3 }, impact: { low: 1, high: 2, currency: "USD" }, treatment: "reduce", status: "treating", review_date: "2027-01-01", ...over });
const obligation = (id: string, over: Record<string, unknown> = {}): Obligation => ({ id, title: id, kind: "filing", authority: "a", basis: "b", recurrence: "annual", due_date: day(10), prep_days: 2, owner: "p-1", status: "upcoming", ...over }) as Obligation;

// ---- weekly-compliance-check: find-due.
expect("the alert date is twice the preparation days before the due date", alertDate(obligation("x", { due_date: "2027-01-15", prep_days: 5 })) === "2027-01-05");
const nothingDue = on({ "/v/legal/obligations/later.json": obligation("later", { due_date: day(60), prep_days: 3 }) }, findDue(ctx("find-due")));
expect("find-due finds nothing while every obligation is before its alert date", nothingDue.ok && /none of the 1 obligations/.test(nothingDue.why), nothingDue);
const due = on({
  "/v/legal/obligations/curable.json": obligation("curable", { due_date: day(1), prep_days: 5, cure: "curable" }),
  "/v/legal/obligations/election.json": obligation("election", { due_date: day(4), prep_days: 5, cure: "not-curable" }),
  "/v/legal/obligations/fee.json": obligation("fee", { due_date: day(3), prep_days: 5, cure: "late-fee" }),
  "/v/legal/obligations/met.json": obligation("met", { due_date: day(1), prep_days: 5, cure: "not-curable", status: "met" }),
}, findDue(ctx("find-due")));
expect("find-due lists what is past its alert date, not curable before late fee before curable, and leaves a met one out",
  due.ok && /3 of 4 obligations/.test(due.why) && due.why.indexOf("election") < due.why.indexOf("fee") && due.why.indexOf("fee") < due.why.indexOf("curable (") && !/\bmet \(/.test(due.why), due);
// Business time is pinned for the coaching example, whose obligations carry fixed dates: on 2027-01-10 the fourth
// quarter's estimated tax (due 2027-01-15, five preparation days) is five days past its alert date.
process.env.NAIVE_NOW = "2027-01-10T00:00:00Z";
const coachingDue = onDisk(findDue(ctx("find-due", coaching)));
delete process.env.NAIVE_NOW;
expect("find-due reads the coaching example's register and raises the estimated tax past its alert date",
  coachingDue.ok && /1 of 3 obligations/.test(coachingDue.why) && /estimated-tax-q4 \(late-fee, due 2027-01-15, raised 2027-01-05, owner p-maya\)/.test(coachingDue.why), coachingDue);

// ---- 11-1-2: the register's own rules.
const register = { ...venture(), "/v/legal/risks/a.json": risk("a"), "/v/legal/risks/b.json": risk("b", { owner: "", review_date: "" }) };
const followed = on(register, riskProcessFollowed(ctx("follow-the-risk-process")));
expect("follow-the-risk-process lists the risks written without an owner or a review date, and does not stop the run",
  followed.ok && /b is missing an owner, a review date/.test(followed.why) && !/\ba is missing/.test(followed.why), followed);
const clean = on({ ...venture(), "/v/legal/risks/a.json": risk("a") }, riskProcessFollowed(ctx("follow-the-risk-process")));
expect("follow-the-risk-process passes a register whose every risk carries its ranges, owner and review date", clean.ok && /all 1 risks of the register/.test(clean.why), clean);
const inDecision = on({ ...venture(), "/v/decisions/d.decision.json": { id: "d", question: "Is this a risk?", status: "open", decides: { record: "risk" } } }, riskProcessFollowed(ctx("follow-the-risk-process")));
expect("follow-the-risk-process names a risk held as an open decision instead of a record", inDecision.ok && /d holds a risk as an open decision/.test(inDecision.why), inDecision);
const oneFunction = on(venture({ departments: ["strategy"] }), riskToCoordinate(ctx("coordinate-function-risk")));
expect("coordinating is not needed in a business that runs one function", !oneFunction.holds && /one function \(strategy\)/.test(oneFunction.why), oneFunction);
const noLive = on({ ...venture(), "/v/legal/risks/a.json": risk("a", { status: "closed" }) }, riskToCoordinate(ctx("coordinate-function-risk")));
expect("coordinating is not needed while no risk is live", !noLive.holds && /no live risk/.test(noLive.why), noLive);
expect("coordinating is needed with a live risk across two functions", on(register, riskToCoordinate(ctx("coordinate-function-risk"))).holds);
const nothingWritten = on(venture(), riskOutsideTheRegister(ctx("follow-the-risk-process")));
expect("chasing risks outside the register is not needed while no risk is written anywhere", !nothingWritten.holds && /no risk is written anywhere/.test(nothingWritten.why), nothingWritten);
expect("chasing risks outside the register is needed once a risk exists in a business of two functions", on(register, riskOutsideTheRegister(ctx("follow-the-risk-process"))).holds);

// ---- 11-1-1: who is owed a risk report.
expect("nobody is owed a risk report with no board and no sent update", !on(venture(), owesARiskReport(ctx("report-enterprise-risk"))).holds);
const board = on({ ...venture(), "/v/governance/board.json": { updated: "2026-01-01", boards: [{ id: "main", kind: "board-of-directors", seats: [] }] } }, owesARiskReport(ctx("report-enterprise-risk")));
expect("a board record means a risk report is owed", board.holds && /1 board record: main/.test(board.why), board);
const update = on({ ...venture(), "/v/investor-relations/updates/2026-11.json": { id: "2026-11", period: "2026-11", audience: ["investors"], status: "sent", headline: "h", metrics: [], highlights: [], lowlights: [], asks: [] } }, owesARiskReport(ctx("report-enterprise-risk")));
expect("a sent investor update means a risk report is owed", update.holds && /sent 1 investor update/.test(update.why), update);
expect("a drafted investor update does not mean a risk report is owed",
  !on({ ...venture(), "/v/investor-relations/updates/2026-11.json": { id: "2026-11", period: "2026-11", audience: ["investors"], status: "draft", headline: "h", metrics: [], highlights: [], lowlights: [], asks: [] } }, owesARiskReport(ctx("report-enterprise-risk"))).holds);

// ---- 11-2-2 and 11-4-2.
expect("no report is owed while the register holds only a notice", !on({ "/v/legal/obligations/n.json": obligation("n", { kind: "notice" }) }, reportIsOwed(ctx("compliance-reports"))).holds);
const owed = on({ "/v/legal/obligations/t.json": obligation("t", { kind: "tax" }) }, reportIsOwed(ctx("compliance-reports")));
expect("a live tax return means a report is owed", owed.holds && /t \(tax/.test(owed.why), owed);
expect("there is nobody to tell in a business with no customer and no notice duty", !on(venture(), someoneToTell(ctx("plan-the-notices"))).holds);
expect("a customer record means there is someone to tell", on({ ...venture(), "/v/customers/c-1.json": { id: "c-1", name: "C" } }, someoneToTell(ctx("plan-the-notices"))).holds);
expect("the coaching example has customers to tell", onDisk(someoneToTell(ctx("plan-the-notices", coaching))).holds);

// ---- intake.
expect("asking about the entity is not needed before Validation with no legal form", !on(venture(), entityOrValidation(ctx("ask-entity"))).holds);
expect("asking about the entity is needed once the business records a legal form", on(venture({ form: { legal_form: "llc" } }), entityOrValidation(ctx("ask-entity"))).holds);
expect("asking about the entity is needed from Validation on", on(venture({ phase: "validation" }), entityOrValidation(ctx("ask-entity"))).holds);
expect("drafting risks is not needed before Beachhead with no risk written", !on(venture(), risksWorthDrafting(ctx("draft-risks"))).holds);
expect("drafting risks is needed once a risk is written", on({ ...venture(), "/v/legal/risks/a.json": risk("a") }, risksWorthDrafting(ctx("draft-risks"))).holds);
expect("drafting risks is needed from Beachhead on", on(venture({ phase: "beachhead" }), risksWorthDrafting(ctx("draft-risks"))).holds);

// ---- CODE_STEPS runs functions this file exports, each from a risk-and-compliance step, and names no step and kind twice.
const exported = new Set<unknown>(Object.values(own).filter((v) => typeof v === "function"));
const keys = CODE_STEPS.map(keyOf);
expect("CODE_STEPS runs only functions risk-and-compliance.ts exports, each from a risk-and-compliance step, with no step and kind named twice",
  CODE_STEPS.length > 0 && CODE_STEPS.every((c) => exported.has(c.run) && c.from.startsWith("risk-and-compliance/")) && new Set(keys).size === keys.length, keys);

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("all passing");
