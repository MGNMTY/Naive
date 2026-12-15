// The hand-written code steps of the risk-and-compliance function's old workflows, kept for the element programs
// (plan row B4). Each was a body or a test of a step in a workflow module under
// packages/naive/src/functions/risk-and-compliance/workflows/, and those modules import it from here, so their
// behaviour is unchanged. No element calls these yet. CODE_STEPS at the end names the element and the old step each
// one served.

import { Effect } from "effect";
import { now } from "../../platform/clock.ts";
import type { Board, StakeholderUpdate, DecisionRecord, Risk, Obligation, DataMaster, Venture } from "../../records/types/records.d.ts";
import { readRecord, recordsUnder, departmentsOf, atOrAfter, phaseOf } from "../workflow-facts.ts";
import type { StepContext } from "../workflow-module.ts";
import type { CodeStep } from "./types.ts";

// From the old workflow risk-and-compliance/11-1-1-establish-the-enterprise-risk-framework-and.
//
// What moved from prose into code: whether anyone is owed a risk report is a rule, because a board is a record and an
// investor update records that it was sent. The report step and its citation check share one `when`, so they share
// one test.

/** Someone outside the founders reads a risk report: the business has a board, or it has sent an investor update. */
export const owesARiskReport = Effect.fn("owesARiskReport")(function* (ctx: StepContext) {
  const boards = (yield* readRecord<Board>(ctx.dir, "governance/board.json"))?.boards ?? [];
  const sent = (yield* recordsUnder<StakeholderUpdate>(ctx.dir, "investor-relations/updates")).map((u) => u.record).filter((u) => u.status === "sent");
  if (boards.length) return { holds: true, why: `the business has ${boards.length} board record${boards.length === 1 ? "" : "s"}: ${boards.map((b) => b.id).join(", ")}` };
  if (sent.length) return { holds: true, why: `the business has sent ${sent.length} investor update${sent.length === 1 ? "" : "s"}, the latest ${sent.map((u) => u.period).toSorted().at(-1)}` };
  return { holds: false, why: "the business has no board record and has sent no investor update, so nobody outside the founders is owed a risk report" };
});

// From the old workflow risk-and-compliance/11-1-2-oversee-and-coordinate-enterprise-risk-management.
//
// What moved from prose into code: whether each risk was written through the register with its ranges, an owner and a
// review date is a rule over the register, and so is whether coordination is work at all, which turns on how many
// functions the business runs and whether any risk is live.
//
// Each test here says false only when the `when` is certainly false, because a test that says false settles its step
// as not needed. A risk a founder keeps in notes is in no record, so no rule can see it: the register and the
// decisions are all these rules read, and they say so.

/** A risk the venture is still carrying: one the register has not closed. */
const LIVE = new Set(["open", "treating"]);

/** The register's risks, and the open decisions that settle a risk rather than a record of the register. */
const register = Effect.fnUntraced(function* (dir: string) {
  const risks = (yield* recordsUnder<Risk>(dir, "legal/risks")).map((r) => r.record);
  const held = (yield* recordsUnder<DecisionRecord>(dir, "decisions", ".decision.json"))
    .map((d) => d.record)
    .filter((d) => d.status === "open" && d.decides?.record === "risk");
  return { risks, held };
});

/** Coordination is work only when the business runs more than one function and a risk of the register is live. */
export const riskToCoordinate = Effect.fn("riskToCoordinate")(function* (ctx: StepContext) {
  const functions = yield* departmentsOf(ctx.dir);
  if (functions.length < 2) return { holds: false, why: `the business runs ${functions.length === 1 ? `one function (${functions[0]})` : "no function"}, so there is no second function to coordinate with` };
  const live = (yield* register(ctx.dir)).risks.filter((r) => LIVE.has(r.status));
  if (!live.length) return { holds: false, why: `the register holds no live risk across the ${functions.length} functions the business runs, so there is nothing to fold in` };
  return { holds: true, why: `${live.length} live risk${live.length === 1 ? "" : "s"} across ${functions.length} functions: ${live.map((r) => r.id).join(", ")}` };
});

/** A risk is worth chasing outside the register only when more than one function writes risks and a risk exists at all. */
export const riskOutsideTheRegister = Effect.fn("riskOutsideTheRegister")(function* (ctx: StepContext) {
  const functions = yield* departmentsOf(ctx.dir);
  if (functions.length < 2) return { holds: false, why: `the business runs ${functions.length === 1 ? `one function (${functions[0]})` : "no function"}, so no second function can be keeping risks of its own` };
  const { risks, held } = yield* register(ctx.dir);
  if (!risks.length && !held.length) return { holds: false, why: "no risk is written anywhere the records reach, neither in the register nor in an open decision, so there is nothing to bring into it" };
  return { holds: true, why: `${risks.length} risk record${risks.length === 1 ? "" : "s"} and ${held.length} open decision${held.length === 1 ? "" : "s"} about a risk, across ${functions.length} functions` };
});

/** Every risk of the register carries its two ranges, an owner and a review date, and no risk sits in a decision instead. */
export const riskProcessFollowed = Effect.fn("riskProcessFollowed")(function* (ctx: StepContext) {
  const { risks, held } = yield* register(ctx.dir);
  const outside: string[] = held.map((d) => `${d.id} holds a risk as an open decision rather than as a record of the register`);
  for (const r of risks) {
    const missing: string[] = [];
    if (typeof r.likelihood?.low !== "number" || typeof r.likelihood?.high !== "number") missing.push("a likelihood range");
    if (typeof r.impact?.low !== "number" || typeof r.impact?.high !== "number") missing.push("an impact range");
    if (!r.owner) missing.push("an owner");
    if (!r.review_date) missing.push("a review date");
    if (missing.length) outside.push(`${r.id} is missing ${missing.join(", ")}`);
  }
  if (outside.length) return { ok: true, why: `${outside.length} of ${risks.length + held.length} risks were not written through the register properly: ${outside.join("; ")}` };
  return { ok: true, why: `all ${risks.length} risks of the register carry a likelihood range, an impact range, an owner and a review date, and no open decision holds a risk instead` };
});

// From the old workflow risk-and-compliance/11-2-2-manage-regulatory-compliance.
//
// What moved from prose into code: whether a report is owed at all is a rule over the obligations register, the
// obligation's own `kind` saying it.
//
// `assess-compliance-position`, `monitor-and-test-controls` and `compliance-scorecard` keep their engine. Each one
// writes operations/handoff/[id], and a code body writes nothing: a body settles its step as nothing to record, so
// giving one to a step that writes would drop the write. The scorecard's three counts are arithmetic and wait on a
// code step that can write through the router (not built). Testing a control means trying it, which is not a rule.

/** A duty that is met by handing someone a report or a return. */
const REPORTED = new Set(["report", "filing", "tax"]);

/** A live obligation of the register requires a report or a return. */
export const reportIsOwed = Effect.fn("reportIsOwed")(function* (ctx: StepContext) {
  const all = (yield* recordsUnder<Obligation>(ctx.dir, "legal/obligations")).map((o) => o.record);
  const owed = all.filter((o) => o.status === "upcoming" && REPORTED.has(o.kind));
  if (!owed.length) return { holds: false, why: `none of the ${all.length} obligations in the register is an upcoming report, filing or return, so no rule obliges the business to report` };
  return { holds: true, why: `${owed.length} upcoming obligation${owed.length === 1 ? "" : "s"} require a report or a return: ${owed.map((o) => `${o.id} (${o.kind}, due ${o.due_date})`).join(", ")}` };
});

// From the old workflow risk-and-compliance/11-4-2-perform-continuous-business-operations-planning.
//
// What moved from prose into code: whether the business has anyone to tell during an outage is a rule, because a
// customer is a record and a duty to notify is an obligation of kind notice.

/** The business has someone to tell during an outage: a customer record, or a live duty to notify. */
export const someoneToTell = Effect.fn("someoneToTell")(function* (ctx: StepContext) {
  const customers = yield* recordsUnder<DataMaster>(ctx.dir, "customers");
  const notices = (yield* recordsUnder<Obligation>(ctx.dir, "legal/obligations")).map((o) => o.record).filter((o) => o.status === "upcoming" && o.kind === "notice");
  if (customers.length) return { holds: true, why: `the business holds ${customers.length} customer record${customers.length === 1 ? "" : "s"}` };
  if (notices.length) return { holds: true, why: `${notices.length} live obligation${notices.length === 1 ? "" : "s"} require a notice: ${notices.map((o) => o.id).join(", ")}` };
  return { holds: false, why: "the business holds no customer record and no live obligation to notify anyone, so there is nobody to tell" };
});

// From the old workflow risk-and-compliance/intake.
//
// What moved from prose into code: two of the steps to consider turn on the business's phase, which venture.json
// records, and each `when` has a second half a record can settle one way only. A test says false only when the whole
// `when` is certainly false, so `ask-entity` says false only for a business before Validation that records no legal
// form, and `draft-risks` only for one before Beachhead with no risk written anywhere.

/** The business is at Validation or later, or it records a legal form of its own. */
export const entityOrValidation = Effect.fn("entityOrValidation")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  if (atOrAfter(phase, "validation")) return { holds: true, why: `the business is in ${phase}, which is Validation or later` };
  const form = (yield* readRecord<Venture>(ctx.dir, "venture.json"))?.form?.legal_form ?? null;
  if (form && form !== "none") return { holds: true, why: `the business records its legal form as ${form}` };
  return { holds: false, why: `the business is in ${phase ?? "no recorded phase"}, before Validation, and records no legal form, so no filing duty follows from an entity yet` };
});

/** The business is at Beachhead or later, or a risk has been written down at all. */
export const risksWorthDrafting = Effect.fn("risksWorthDrafting")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  if (atOrAfter(phase, "beachhead")) return { holds: true, why: `the business is in ${phase}, which is Beachhead or later` };
  const risks = yield* recordsUnder<Risk>(ctx.dir, "legal/risks");
  if (risks.length) return { holds: true, why: `${risks.length} risk${risks.length === 1 ? " is" : "s are"} already written, so the register has something to draft from` };
  return { holds: false, why: `the business is in ${phase ?? "no recorded phase"}, before Beachhead, and no risk is written down, so the founder has named none` };
});

// From the old workflow risk-and-compliance/weekly-compliance-check.
//
// What moved from prose into code: finding which obligations are due is arithmetic over the register, the alert date
// being twice an obligation's preparation days before its due date, which the obligation record's own `prep_days`
// carries. Naive ships no threshold here: every number the rule uses is the obligation's own.
//
// `record-met` stays with its engine. Its sentence marks an obligation met and rolls a recurring one forward, which
// is a write to legal/obligations/[id], and a code body writes nothing: a body settles its step as nothing to record,
// so giving it one would drop the write. It needs a code step that can write through the router (not built).

/** How a miss ranks: not curable first, then a late fee, then curable, then an obligation that does not say. */
const CURE_RANK: Record<string, number> = { "not-curable": 0, "late-fee": 1, curable: 2 };

const rank = (o: Obligation): number => CURE_RANK[o.cure ?? ""] ?? 3;

/** The day the calendar raises an obligation: twice its preparation days before it is due. Pure. */
export const alertDate = (o: Obligation): string =>
  new Date(Date.parse(`${o.due_date}T00:00:00Z`) - 2 * o.prep_days * 86400000).toISOString().slice(0, 10);

/** Every upcoming obligation whose alert date has passed, the ones that cannot be cured first, then by due date. */
export const findDue = Effect.fn("findDue")(function* (ctx: StepContext) {
  const today = now().toISOString().slice(0, 10);
  const all = (yield* recordsUnder<Obligation>(ctx.dir, "legal/obligations")).map((o) => o.record);
  const due = all.filter((o) => o.status === "upcoming" && alertDate(o) <= today)
    .toSorted((a, b) => rank(a) - rank(b) || a.due_date.localeCompare(b.due_date) || a.id.localeCompare(b.id));
  if (!due.length) return { ok: true, why: `none of the ${all.length} obligations in the register is past its alert date on ${today}` };
  const named = due.map((o) => `${o.id} (${o.cure ?? "no cure recorded"}, due ${o.due_date}, raised ${alertDate(o)}, owner ${o.owner})`).join("; ");
  return { ok: true, why: `${due.length} of ${all.length} obligations are past their alert date on ${today}, most urgent first: ${named}` };
});

/** Each place an old workflow step used a body or a test above: the element it serves, and the step it came from. */
export const CODE_STEPS: readonly CodeStep[] = [
  { element: "11.1.1.5", from: "risk-and-compliance/11-1-1-establish-the-enterprise-risk-framework-and", step: "report-enterprise-risk", kind: "test", run: owesARiskReport },
  { element: "11.1.1", from: "risk-and-compliance/11-1-1-establish-the-enterprise-risk-framework-and", step: "report-enterprise-risk-check-citations", kind: "test", run: owesARiskReport },
  { element: "11.1.2.7", from: "risk-and-compliance/11-1-2-oversee-and-coordinate-enterprise-risk-management", step: "coordinate-function-risk", kind: "test", run: riskToCoordinate },
  { element: "11.1.2.8", from: "risk-and-compliance/11-1-2-oversee-and-coordinate-enterprise-risk-management", step: "follow-the-risk-process", kind: "body", run: riskProcessFollowed },
  { element: "11.1.2.8", from: "risk-and-compliance/11-1-2-oversee-and-coordinate-enterprise-risk-management", step: "follow-the-risk-process", kind: "test", run: riskOutsideTheRegister },
  { element: "11.2.2.8", from: "risk-and-compliance/11-2-2-manage-regulatory-compliance", step: "compliance-reports", kind: "test", run: reportIsOwed },
  { element: "11.4.2", from: "risk-and-compliance/11-4-2-perform-continuous-business-operations-planning", step: "plan-the-notices", kind: "test", run: someoneToTell },
  { element: null, from: "risk-and-compliance/intake", step: "ask-entity", kind: "test", run: entityOrValidation },
  { element: null, from: "risk-and-compliance/intake", step: "draft-risks", kind: "test", run: risksWorthDrafting },
  { element: null, from: "risk-and-compliance/weekly-compliance-check", step: "find-due", kind: "body", run: findDue },
];
