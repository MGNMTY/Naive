// 13.3.1.5 "Finalize quality plan": a person agrees how quality is kept, and only then each measure gets its target and
// comes into use.

import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { CRITICAL, named, show, standing } from "./parts.ts";

const PLAN = "how-we-keep-quality-in", NOT_GOOD = "when-work-is-not-good-enough", WHO = "who-checks-quality", CHANGE_FIRST = "Change it first", LEAST = 1;

export const prompts = {
  thePlan: {
    id: "thePlan",
    text: `Put the whole quality plan for this product to a person as options to choose from. The first option begins with Yes and says in a few lines what they would agree to: what is counted and for which requirement, what is done to prevent what could go wrong, and that the customer is told the same day when work is not good enough. Use only what you are given that bears on this product. When requirements says none on record, say that no requirement was read. Name each requirement under least_important as left out, because it matters least. When risks says none on record, say that nothing is done yet to prevent a failure. Say nothing about a risk under closed_risks. Give another way of working only when the records show one. The last option is exactly: ${CHANGE_FIRST}`,
  },
  whoChecks: {
    id: "whoChecks",
    text: "Nobody on the team plan has these checks yet. Ask for each to be given to a role. Say which filled role makes each check, which role does what prevents a failure, and who looks at the results, which is the person who answers for the requirement. When a check has an owner that is no role on the team plan, say so. When nobody answers for a requirement, or there is none on the list, say that nobody is named yet to look at the results. When there is no team plan, or no role on it is filled, say that, and say that the founder makes the checks until somebody shares the work. When nothing is on the prevention list, say nothing about prevention. Name only roles and people you are given.",
  },
} as const;

const isText = (v: unknown): v is string => typeof v === "string";
/** The measures of what customers care about that are not in use yet, which is what there is to agree. */
const proposed = (f: Facts): readonly Rec[] => all(f, Metric).filter((r) => named(r, CRITICAL) && isText(r.value["entity"]) && (r.value["status"] === undefined || r.value["status"] === "proposed"));
/** Each product with its measures. */
const products = (f: Facts): readonly { readonly product: string; readonly measures: readonly Rec[] }[] =>
  [...new Set(proposed(f).map((r) => String(r.value["entity"])))].map((product) => ({ product, measures: proposed(f).filter((r) => r.value["entity"] === product) }));
/** The last decision on the plan of a product. Its id is the product and then a day, so one product's name may begin with another's. */
const planOf = (f: Facts, product: unknown): Rec | undefined =>
  all(f, DecisionRecord).filter((r) => r.id.startsWith(`${PLAN}-${String(product)}-`) && /^\d{4}-\d{2}-\d{2}$/.test(r.id.slice(-10)) && r.id.length === `${PLAN}-${String(product)}-`.length + 10).toSorted((a, b) => (a.id < b.id ? 1 : -1))[0];
/** Whether a person chose one of the ways put to them, and not to change the plan first. */
const agreed = (f: Facts, product: unknown): boolean => {
  const v = planOf(f, product)?.value;
  return v?.["status"] === "decided" && v["answer"] !== CHANGE_FIRST && Array.isArray(v["options"]) && v["options"].includes(v["answer"]);
};

/** The requirements the plan is about, and the ones that matter least, which a short plan leaves out. */
const least = (r: Rec): boolean => r.value["weight"] === LEAST;
const counted = (f: Facts): readonly Rec[] => standing(f).filter((r) => !least(r));
const closed = (r: Rec): boolean => r.value["status"] === "closed";
const openRisks = (f: Facts): readonly Rec[] => all(f, Risk).filter((r) => !closed(r));
type Role = { readonly id?: unknown; readonly name?: unknown; readonly status?: unknown };
const roles = (f: Facts): readonly Role[] => all(f, TeamPlan).flatMap((p) => (Array.isArray(p.value["roles"]) ? p.value["roles"] as readonly Role[] : []));
/** The measures nobody with a filled role answers for. */
const unowned = (f: Facts, measures: readonly Rec[]): readonly Rec[] => measures.filter((m) => !roles(f).some((r) => r.status === "filled" && isText(m.value["owner"]) && [r.id, r.name].includes(m.value["owner"])));

const somethingToAgree: Guard = {
  says: `${placeOf(Metric)} holds a measure of what customers care about that is not retired and not in use yet`, reads: [placeOf(Metric)], holds: (f) => proposed(f).length > 0,
};

export const agreeThePlan = activity({
  title: "Finalize quality plan",
  entry: somethingToAgree,
  exit: leftBehind("a person has decided how quality is kept, and each measure of an agreed plan has its target and is in use", [
    { record: DecisionRecord, which: (r) => named(r, `${PLAN}-`), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
    { record: Metric, which: (r, f) => named(r, CRITICAL) && r.value["status"] !== "retired" && agreed(f, r.value["entity"]), fields: ["target", "frequency", "decision_criteria", "status"], unless: "the plan has to change first" },
    { record: Process, which: (r) => r.id === NOT_GOOD, fields: ["id", "name", "purpose", "trigger", "owner", "steps", "ends_when", "status"], unless: "the way of dealing with such work is not written down" },
    { record: Request, which: requestsFor(TeamPlan, WHO), fields: RAISED, unless: "a filled role has every check" },
  ], [Requirement, Risk, TeamPlan]),
  tasks: {
    "13.3.1.5.N1": leaving(task.worker.generate({
      title: "Put the plan in a few lines", act: create(DecisionRecord, "id", { ids: [`${PLAN}-`] }), reads: [Metric], mayRead: [Requirement, Risk], prompt: prompts.thePlan, fills: ["options"],
      each: (f) => products(f).map(({ product, measures }) => {
        const id = `${PLAN}-${product}-${f.today}`;
        return {
          about: id,
          inputs: {
            product, measures: show(measures, "name", "attribute", "unit"),
            requirements: standing(f).length ? show(counted(f), "statement", "weight", "owner") : "none on record", least_important: show(standing(f).filter(least), "statement", "weight", "owner"),
            risks: all(f, Risk).length ? show(openRisks(f), "title", "treatment_plan") : "none on record", closed_risks: show(all(f, Risk).filter(closed), "title", "treatment_plan"),
          },
          fixed: { id, question: "Do we work to this from now on?", status: "open" },
        };
      }),
      refuse: (d) => { const o = d.value["options"]; return Array.isArray(o) && o.length > 1 && o.at(-1) === CHANGE_FIRST ? null : `options must hold at least one way to work, and end with exactly: ${CHANGE_FIRST}`; },
    }), ["answer", "reasons", "decided_by"]),
    "13.3.1.5.N2": task.person({
      title: "Agree the plan", act: create(DecisionRecord, "id", { ids: [`${PLAN}-`] }), reads: [Metric],
      asks: { id: "agree", text: "Do you agree to work this way, or should something change first? Say what makes this enough, what you leave out on purpose, and who made this decision." },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }), only: (r) => named(r, `${PLAN}-`) && r.value["status"] === "open",
      refuses: (r) => (Array.isArray(r.value["options"]) && r.value["options"].includes(r.value["answer"]) ? null : "choose one of the options, in its own words"),
    }),
    "13.3.1.5.N3": request({
      title: "Ask for a role for each check nobody has", from: "13.3.1.5", wants: TeamPlan, subject: WHO, reads: [Metric, DecisionRecord], mayRead: [Requirement, Risk, TeamPlan], prompt: prompts.whoChecks,
      due: (f) => products(f).filter((p) => agreed(f, p.product)).flatMap(({ product, measures }) => {
        const checks = unowned(f, measures);
        return checks.length ? [{
          of: product, inputs: { checks: show(checks, "name", "attribute", "owner"), requirements: show(counted(f), "statement", "owner"), prevention: show(openRisks(f), "title", "treatment_plan"), team_plan: all(f, TeamPlan).length ? roles(f) : "there is none" },
          basis: [...basisOf(Metric, checks), ...basisOf(Requirement, counted(f)), ...basisOf(Risk, openRisks(f)), ...basisOf(TeamPlan, all(f, TeamPlan))],
        }] : [];
      }),
    }),
    "13.3.1.5.N4": task.person({
      title: "Set the target of each measure", act: modify(Metric, ["target", "frequency", "decision_criteria", "status"], { ids: [CRITICAL] }), reads: [DecisionRecord],
      asks: { id: "targets", text: "What figure do you want to reach, and is higher or lower better? How often will someone look at it? As often as you could still do something about it is enough. At what figure would you stop and change something?" },
      fill: ["target", "frequency", "decision_criteria"], confirm: { status: "active" }, only: (r, f) => proposed(f).some((m) => m.id === r.id) && agreed(f, r.value["entity"]),
    }),
    "13.3.1.5.N5": leaving(task.code.compute({
      title: "Write down what is done with work that is not good enough", act: create(Process, "id", { ids: [NOT_GOOD] }), reads: [Metric], mayRead: [Process],
      compute: (f) => (all(f, Process).some((r) => r.id === NOT_GOOD) ? [] : [{ id: NOT_GOOD, value: {
        id: NOT_GOOD, name: "When work is not good enough", purpose: "Keep it from the customer or put it right with them, and stop it from happening again",
        trigger: "Someone sees work that does not meet what was promised, before or after the customer has it",
        steps: [
          { id: "stop", do: "Put the work aside and mark it so that nobody hands it over" }, { id: "tell", do: "If the customer already has it, tell them the same day" },
          { id: "decide", do: "Decide whether it is done again, given for less with the customer's word, or thrown out", control_point: true }, { id: "why", do: "Write one line on why it happened" },
        ],
        ends_when: "The customer has what was promised or has agreed to something else, and the cause is written down", status: "draft",
      } }]),
    }), ["owner"]),
    "13.3.1.5.N6": task.person({
      title: "Say who decides about such work", act: create(Process, "id", { ids: [NOT_GOOD] }), reads: [Metric],
      asks: { id: "who-decides", text: "Who may decide that work is done again, given away for less or thrown out?" }, fill: ["owner"], confirm: {}, only: (r) => r.id === NOT_GOOD,
    }),
  },
});
