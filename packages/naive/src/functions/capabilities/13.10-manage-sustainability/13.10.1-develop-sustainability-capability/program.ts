// capabilities 13.10.1 "Develop sustainability capability". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.10.1.1, 13.10.1.2, 13.10.1.3 and 13.10.1.5 do what ./writes.ts says of them. 13.10.1.4 is not written yet.

import { e13_10_1 } from "./element.ts";
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, changed, process, task, unchecked, unwritten, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MaterialTopic } from "../../../../records/types/material-topic.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { ProjectStep } from "../../../../records/types/project-step.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor, stillToSay } from "../../activity-parts.ts";

/** The subjects a duty on people or the environment can fall under, each the id of its record, by the pillar it belongs to. 13.9.2.1 writes the one on safety at work under the same id. */
const PILLARS = {
  environmental: ["energy", "water", "waste", "materials", "emissions-to-air", "land-and-wildlife", "noise-and-nuisance"],
  social: ["pay-and-hours", "health-and-safety-at-work", "equal-treatment", "training", "forced-and-child-labor", "neighbors", "customer-safety", "privacy"],
  governance: ["bribery-and-fair-dealing"],
} as const;
const SUBJECTS = [...PILLARS.environmental, ...PILLARS.social, ...PILLARS.governance] as const;
const pillarOf = (id: string): string | undefined => Object.entries(PILLARS).find(([, ids]) => ids.some((s) => s === id))?.[0];
const LEAVE_OUT = "An entry with leave_out is shown only so that you know it is there: use nothing of it, for the reason it gives.";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  dutiesToRecord: {
    id: "dutiesToRecord",
    text: `Ask the function that keeps legal duties for each requirement on people or the environment that binds this business and is not on record yet. Go by the work the business does, the terms of its contracts and what its suppliers supply. For each one give its name, the law, contract or standard it comes from, who sets it, and the licence or record that would prove it is met. Name a law only when a record names it: where the work suggests that some law applies, ask for it to be checked. Do not ask again for a duty that is on record, nor for one that was judged not to apply, and say so in one sentence. When nothing is missing, say so and ask for that to be confirmed. Under not_on_record is what could not be read: say what was left unchecked because of it. ${LEAVE_OUT}`,
  },
  requestsByChoice: {
    id: "requestsByChoice",
    text: `List what the business could do for people or the environment although no law or contract makes it, as options for a person to choose from. Go by its customers, its suppliers and its work. Each option names who would ask for it and which work it would change. Leave out whatever a contract term already asks. Do not claim that anybody has asked, because only the person knows that, and do not say which is best. ${LEAVE_OUT}`,
  },
  subjectsOfDuties: {
    id: "subjectsOfDuties",
    text: `Sort the duties you are given by the subject they bear on. Write one record for each subject that at least one duty falls under. Its id is one of these and no other: ${SUBJECTS.join(", ")}. Give its name in a word or two, what the work of this business does to people or the environment on that subject, good and bad, under value_chain where it happens (upstream for what suppliers do, own-operations for its own work, downstream for customers and after), and under obligations the ids of the duties that fall under it. Put a duty under one subject only. Leave out a duty that has nothing to do with people or the environment, such as a tax return, and answer with an empty array when all of them are left out. Do not say whether a subject is large enough to matter, because a person says that.`,
  },
  goalsForPromises: {
    id: "goalsForPromises",
    text: `Ask the function that keeps goals for one goal for each promise the business has made. For each one propose what will be true, the figure or the finished work that shows it, the day it is due, one smaller goal for each year when it takes several, and who answers for it: the person who made the promises, unless a record names another. Name the promise or the duty it answers, and the larger goal it serves. Take a date from a duty where one sets it, and otherwise say that no duty sets a date and that the date is a proposal. When there is no larger goal to serve, say so. ${LEAVE_OUT}`,
  },
  promisesToWeigh: {
    id: "promisesToWeigh",
    text: `List what this business could promise about people and the environment, as two to four options for a person to choose from. Begin with what the law asks anyway, going only by the duties you are given. Let each next option go further, toward what the business wants to become. Every promise must be one that can be kept and shown. When no duty was read, let the first option be to promise nothing until the law has been checked. Do not say which option is best. ${LEAVE_OUT}`,
  },
  promisesPolicy: {
    id: "promisesPolicy",
    text: `Ask the function that keeps policies for a policy of one page that holds the promises the business has just made. Say what it is for, whom it covers and whether subcontractors are among them, one rule for each promise with the law behind it where a duty names one, and that it is read again in a year. When a policy in force already covers the subject, ask for a new version of that one. Leave out a rule that a policy in force already sets, and say which policy that is. When there is no policy at all, say that this is the first. When no duty was read, say so and ask for the law to be checked before anyone signs. ${LEAVE_OUT}`,
  },
  projectForGoal: {
    id: "projectForGoal",
    text: `Write the work toward this goal as a project: the goal as a name of a few words, and one sentence on what the business gets from reaching it. When the promises you are given hold one that this goal keeps, say which. When they do not, say so or leave promises out. Promise no figure that the goal does not name. ${LEAVE_OUT}`,
  },
  supplierPart: {
    id: "supplierPart",
    text: "Say in a few words what this supplier is to the work toward this goal, going by what it supplies. Do not say what it stands to gain or lose, because a person says that.",
  },
  stepsToGoal: {
    id: "stepsToGoal",
    text: "List the things to do to reach this goal, in the order they are done, as three to six records, or fewer when fewer will do. Each says under what one thing that one person can start. Give each any id of its own. Do not say who does it or by when, because a person says that.",
  },
} as const;

const PROCESSES = placeOf(Process), DECISIONS = placeOf(DecisionRecord), GOALS = placeOf(Goal), METRICS = placeOf(Metric);
const BY_CHOICE = "which-requests-we-meet-by-choice", PROMISE = "what-we-promise", PROMISED = `${PROMISE}-about-people-and-the-environment`, KEEP = "keep-our-promises", REACH = "reach", NONE = "None for now";
const ABOUT = "people-and-the-environment", PROMISES = "promises-about-people-and-the-environment";

const listed = <T>(r: Rec, field: string): readonly T[] => (Array.isArray(r.value[field]) ? r.value[field] as readonly T[] : []);
/** A record as the worker is shown it. `leave_out` says why one that is not to be used is there. */
const show = (r: Rec, fields: readonly string[], leave_out: string | null = null) => ({ ...Object.fromEntries(fields.flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))), ...(leave_out === null ? {} : { leave_out }) });

const active = (f: Facts): readonly Rec[] => all(f, Process).filter((p) => p.value["status"] === "active");
const inUse: Guard = { says: `${PROCESSES} holds a process that is active`, reads: [PROCESSES], holds: (f) => active(f).length > 0 };
/** The duties that apply to the business. */
const applying = (f: Facts): readonly Rec[] => all(f, Obligation).filter((o) => o.value["status"] !== "not-applicable");
const duties = (f: Facts, ...fields: readonly string[]) => all(f, Obligation).map((o) => show(o, fields, o.value["status"] === "not-applicable" ? "it was judged not to apply to this business" : null));
const isBinding = (c: Rec): boolean => c.value["status"] === "issued" || c.value["status"] === "disputed";
const contracts = (f: Facts) => all(f, Contract).map((c) => ({
  ...show(c, ["title", "counterparty"], isBinding(c) ? null : (c.value["status"] ?? "draft") === "draft" ? "it is not signed yet, so its terms bind nobody" : "it no longer binds anybody"),
  terms: listed<{ readonly text?: string; readonly on?: string }>(c, "terms").map((t) => ({ text: t.text, binds: t.on === "them" ? "the other side" : "this business" })),
}));
/** The suppliers the business still orders from. */
const orderedFrom = (f: Facts): readonly Rec[] => all(f, Supplier).filter((s) => s.value["status"] === "approved" || s.value["status"] === "conditional");
const suppliers = (f: Facts) => all(f, Supplier).map((s) => show(s, ["name", "supplies"], orderedFrom(f).includes(s) ? null : "the business does not order from them now"));
const goals = (f: Facts, only: (_g: Rec) => boolean) => all(f, Goal).filter(only).map((g) => show(g, ["statement", "due"], g.value["status"] === "active" ? null : "the business is not working toward this goal"));

/** The last decision on what the business promises, once a person took it. */
const promises = (f: Facts): Rec | undefined => all(f, DecisionRecord).filter((d) => d.id.startsWith(PROMISE) && d.value["status"] === "decided").toSorted((a, b) => String(a.value["decided_at"]).localeCompare(String(b.value["decided_at"]))).at(-1);
const promised: Guard = { says: `${DECISIONS} holds a decision on what we promise about people and the environment`, reads: [DECISIONS], holds: (f) => promises(f) !== undefined };
/** A larger goal is one of the whole business, and not of one function or product. */
const isLarger = (g: Rec): boolean => g.value["kind"] === "venture" || g.value["kind"] === "owner" || g.value["kind"] === "scale";
/** The promises rest on nothing that has to be there first: a person may promise more than the law asks at any time. */
const anyTime: Guard = { says: "a person may say what the business promises at any time", reads: [], holds: () => true };

type Measure = { readonly id?: string; readonly statement?: string; readonly target?: unknown };
/** The goals to plan for: active, with somebody who answers for them and a day, and with a policy, a duty or a decision as their source. */
const toPlan = (f: Facts): readonly Rec[] => all(f, Goal).filter((g) => g.value["status"] === "active" && typeof g.value["owner"] === "string" && typeof g.value["due"] === "string"
  && listed<string>(g, "sources").some((s) => /^(policy|obligation|decision-record)\//.test(s)));
/** The measures in use that show a goal. A measure names the goal, or one measure of it as <goal>/<measure>. */
const metricsOf = (f: Facts, g: Rec): readonly Rec[] => all(f, Metric).filter((m) => m.value["status"] !== "retired" && (m.value["goal"] === g.id || String(m.value["goal"]).startsWith(`${g.id}/`)));
/** The metric that shows one measure of a goal: the one that names it, or the only one there is for a goal with one measure. */
const metricFor = (f: Facts, g: Rec, m: Measure): Rec | undefined => {
  const ms = metricsOf(f, g);
  return ms.find((x) => x.value["goal"] === `${g.id}/${String(m.id)}`) ?? (listed(g, "measures").length === 1 ? ms[0] : undefined);
};
const latest = (f: Facts, m: Rec): Rec | undefined => all(f, MetricReading).filter((r) => r.value["metric"] === m.id).toSorted((a, b) => String(a.value["as_of"]).localeCompare(String(b.value["as_of"]))).at(-1);
/** The reading a measure starts from: the one it names, or the latest while it names none that is on record. */
const startOf = (f: Facts, m: Rec): Rec | undefined => all(f, MetricReading).find((r) => r.id === (m.value["baseline"] as { readonly reading?: string } | undefined)?.reading) ?? latest(f, m);
/** The goals whose measure is defined, and each measure of them that shows where the business stands. */
const measured = (f: Facts): readonly { readonly goal: Rec; readonly metrics: readonly Rec[] }[] => toPlan(f).map((goal) => ({ goal, metrics: metricsOf(f, goal) })).filter((x) => x.metrics.length > 0);
/** Whether the latest figure on one measure of a goal is not what the goal asks for. */
const isShort = (f: Facts, g: Rec, m: Measure): boolean => {
  const metric = metricFor(f, g, m), at = metric && latest(f, metric)?.value["value"];
  if (typeof at !== "number" || typeof m.target !== "number") return false;
  return (metric?.value["target"] as { readonly direction?: string } | undefined)?.direction === "down" ? at > m.target : at < m.target;
};
/** The goals that are not reached yet. */
const unreached = (f: Facts): readonly Rec[] => measured(f).map((x) => x.goal).filter((g) => listed<Measure>(g, "measures").some((m) => isShort(f, g, m)));
const projectOf = (g: Rec): string => `${REACH}-${g.id}`;
/** Each goal that is not reached with the project proposed for it, once a person has said what it may cost. */
const planned = (f: Facts): readonly { readonly goal: Rec; readonly project: string }[] => unreached(f).map((goal) => ({ goal, project: projectOf(goal) })).filter((x) => all(f, Project).some((p) => p.id === x.project));
const goalStands: Guard = { says: `${GOALS} holds an active goal on people and the environment, with its owner, its day and what it answers`, reads: [GOALS], holds: (f) => toPlan(f).length > 0 };
const measureStands: Guard = { says: `${METRICS} holds a measure in use for such a goal`, reads: [GOALS, METRICS], holds: (f) => measured(f).length > 0 };
/** What the business can pay, in words, for the question on cost. */
const canPay = (f: Facts): string => {
  const m = all(f, MoneySummary)[0], cash = m?.value["cash"] as { readonly amount: number; readonly currency: string } | undefined, months = m?.value["runway_months"];
  if (!m || !cash) return "No record says what the business can pay, so nobody has checked that.";
  const lasts = typeof months !== "number" ? "" : months <= 3 ? ` Be careful: at the present rate that lasts only ${months} more months.` : ` At the present rate that lasts ${months} months.`;
  return `The business had ${(cash.amount / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })} ${cash.currency} on ${String(m.value["as_of"]).slice(0, 10)}.${lasts}`;
};

export const program = process(e13_10_1, {
  title: "Develop sustainability capability",
  activities: {
    "13.10.1.1": activity({
      title: "Identify sustainability requirements",
      entry: inUse,
      exit: leftBehind("the duties that bind the business are asked for, the subjects they fall under are on record, and a person said what is met by choice", [
        { record: Request, which: requestsFor(Obligation, ABOUT), fields: RAISED },
        { record: DecisionRecord, which: (r) => r.id === BY_CHOICE, fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"], unless: "nobody asked for more than the law and the contracts do" },
        { record: MaterialTopic, which: (r) => SUBJECTS.some((s) => s === r.id), fields: ["id", "name", "pillar", "value_chain", "effect", "reason", "obligations", "status"], unless: "no duty on record bears on people or the environment" },
      ], [Contract, Obligation, Supplier]),
      tasks: {
        "13.10.1.1.1": request({
          title: "Define sustainability disclosure requirements", from: "13.10.1.1", wants: Obligation, subject: ABOUT, reads: [Process], mayRead: [Contract, Obligation, Supplier], prompt: prompts.dutiesToRecord,
          due: (f) => [{
            inputs: {
              work: active(f).map((p) => show(p, ["name", "purpose"])), contracts: contracts(f), duties_on_record: duties(f, "title", "authority", "basis"), suppliers: suppliers(f),
              not_on_record: [Contract, Obligation, Supplier].filter((t) => !all(f, t).length).map((t) => `no ${t.id}`),
            },
            basis: [...basisOf(Obligation, all(f, Obligation)), ...basisOf(Contract, all(f, Contract).filter(isBinding)), ...basisOf(Process, active(f)), ...basisOf(Supplier, orderedFrom(f))],
          }],
        }),
        "13.10.1.1.3": leaving(task.worker.generate({
          title: "Define sustainability functional and performance requirements", act: create(DecisionRecord, "id", { ids: [BY_CHOICE] }), reads: [Process], mayRead: [Contract, Supplier], prompt: prompts.requestsByChoice, fills: ["options"],
          each: (f) => [{
            about: BY_CHOICE, inputs: { work: active(f).map((p) => show(p, ["name", "purpose"])), contracts: contracts(f), suppliers: suppliers(f) },
            fixed: { id: BY_CHOICE, question: "Which requests about people and the environment do we meet, though no law or contract makes us?", status: "open" },
          }],
          // Meeting none is always the last option, whatever the worker wrote.
          finish: (d) => ({ ...d, value: { ...d.value, options: [...listed<string>(d, "options").filter((o) => o !== NONE), NONE] } }),
        }), ["answer", "reasons", "decided_by"]),
        "13.10.1.1.2": task.person({
          title: "Define sustainability governance requirements", act: create(DecisionRecord, "id", { ids: [BY_CHOICE] }), reads: [Process], mayRead: [Contract, Supplier],
          only: stillToSay([BY_CHOICE], ["answer", "reasons", "decided_by"]), asks: { id: "byChoice", text: "Has a customer, lender or neighbor asked for something that no law or contract holds you to? If so, which of these will you meet, why these and not the others, and who decided it? Say no when nobody has asked." },
          fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
        }),
        "13.10.1.1.N1": task.worker.generate({
          title: "Sort the duties by subject", act: create(MaterialTopic, "id", { ids: SUBJECTS }), reads: [Process], mayRead: [Obligation], prompt: prompts.subjectsOfDuties, fills: ["id", "name", "value_chain", "effect", "obligations"],
          each: (f) => (applying(f).length ? [{ inputs: { work: active(f).map((p) => show(p, ["name", "purpose"])), duties: applying(f).map((o) => ({ id: o.id, ...show(o, ["title", "authority", "basis"]) })) }, fixed: { pillar: "environmental", status: "proposed" } }] : []),
          refuse: (d, f, answer) => {
            const own = listed<string>(d, "obligations"), known = applying(f).map((o) => o.id), stray = own.filter((o) => !known.includes(o));
            if (!SUBJECTS.some((s) => s === d.id)) return `${d.id} is not one of the subjects`;
            if (!own.length) return `${d.id} names no duty`;
            if (stray.length) return `${stray.join(", ")} is not a duty that applies`;
            const twice = own.filter((o) => answer.some((x) => x !== d && listed<string>(x, "obligations").includes(o)));
            return twice.length ? `${twice.join(", ")} is under two subjects` : null;
          },
          // The pillar follows from the subject, so code sets it over the one every draft starts with.
          finish: (d) => ({ ...d, value: { ...d.value, pillar: pillarOf(d.id) } }),
        }),
        "13.10.1.1.N2": task.person({
          title: "Say which subjects matter", act: modify(MaterialTopic, ["reason", "status"], { ids: SUBJECTS }), reads: [Process], mayRead: [Obligation],
          asks: { id: "material", text: "Is what we do on this subject large enough that we must manage it and tell others about it? If yes, say why. If no, say no and why not, and the subject is closed with that reason." }, only: stillToSay(SUBJECTS, ["reason"]), fill: ["reason"], confirm: { status: "active" },
          whyNo: true, reject: (why) => ({ status: "retired", reason: why }),
        }),
      },
    }),
    "13.10.1.2": activity({
      title: "Establish sustainability goals/objectives",
      entry: promised,
      exit: leftBehind("a goal is asked for on each promise about people and the environment", [{ record: Request, which: requestsFor(Goal, PROMISES), fields: RAISED }], [Obligation, Goal]),
      tasks: {
        "13.10.1.2.N1": request({
          title: "Ask for a goal on each promise", from: "13.10.1.2", wants: Goal, subject: PROMISES, reads: [DecisionRecord], mayRead: [Obligation, Goal], prompt: prompts.goalsForPromises,
          due: (f) => {
            const made = promises(f);
            return made ? [{
              inputs: { today: f.today, promises: { decision: made.id, ...show(made, ["answer", "decided_by"]) }, duties: duties(f, "title", "due_date", "recurrence"), larger_goals: goals(f, isLarger) },
              basis: [...basisOf(DecisionRecord, [made]), ...basisOf(Obligation, applying(f)), ...basisOf(Goal, all(f, Goal).filter((g) => isLarger(g) && g.value["status"] === "active"))],
            }] : [];
          },
        }),
      },
    }),
    "13.10.1.3": activity({
      title: "Create sustainability policies",
      entry: anyTime,
      exit: leftBehind("a person signed what the business promises, the policy that holds it is asked for, and what keeps the promises is written down or asked for", [
        { record: DecisionRecord, which: (r) => r.id === PROMISED, fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decision_maker", "decided_at", "status"] },
        { record: Process, which: (r) => r.id === KEEP, fields: ["id", "name", "purpose", "trigger", "steps", "owner", "status"], unless: "the promises are kept by the way people work already" },
        { record: Request, which: requestsFor(Policy, ABOUT), fields: RAISED },
        { record: Request, which: requestsFor(Control, PROMISES), fields: RAISED, unless: "no promise could be broken unseen" },
      ], [Obligation, Goal, Policy]),
      tasks: {
        "13.10.1.3.N1": leaving(task.worker.generate({
          title: "List what the business could promise", act: create(DecisionRecord, "id", { ids: [PROMISED] }), reads: [], mayRead: [Obligation, Goal], prompt: prompts.promisesToWeigh, fills: ["options"],
          each: (f) => [{ about: PROMISED, inputs: { duties: duties(f, "title", "authority", "basis"), goals: goals(f, isLarger) }, fixed: { id: PROMISED, question: "What do we promise about people and the environment?", status: "open" } }],
        }), ["answer", "reasons", "decided_by", "decision_maker"]),
        "13.10.1.3.N2": task.person({
          title: "Say what the business promises", act: create(DecisionRecord, "id", { ids: [PROMISED] }), reads: [], mayRead: [Obligation, Goal],
          only: stillToSay([PROMISED], ["answer", "reasons", "decided_by", "decision_maker"]), asks: { id: "promises", text: "Which promises do you make? Choose only what you can keep and show. Why these, and what did you leave out and why? What is your name, and in what position do you approve this?" },
          fill: ["answer", "reasons", "decided_by", "decision_maker"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
        }),
        "13.10.1.3.N3": leaving(task.code.compute({
          title: "Start the process that keeps the promises", act: create(Process, "id", { ids: [KEEP] }), reads: [DecisionRecord],
          compute: (f) => (promises(f) ? [{ id: KEEP, value: { id: KEEP, name: "Keep our promises on people and the environment", purpose: "What we promise is what we do", status: "draft" } }] : []),
        }), ["trigger", "steps", "owner"]),
        "13.10.1.3.N4": task.person({
          title: "Say what people do differently", act: create(Process, "id", { ids: [KEEP] }), reads: [DecisionRecord],
          only: stillToSay([KEEP], ["trigger", "steps", "owner"]), asks: { id: "keep", text: "Do people have to work differently from today to keep these promises? If so, when does it come up: with every order, every new supplier, or once a month? What will they do differently, who does each thing, and who sees to it that it is done? Say no when nothing has to change." }, fill: ["trigger", "steps", "owner"], confirm: {},
        }),
        "13.10.1.3.N5": request({
          title: "Ask for the policy that holds the promises", from: "13.10.1.3", wants: Policy, subject: ABOUT, reads: [DecisionRecord], mayRead: [Obligation, Policy], prompt: prompts.promisesPolicy,
          due: (f) => {
            const made = promises(f), inForce = all(f, Policy).filter((p) => p.value["status"] === "approved");
            return made ? [{
              inputs: { promises: show(made, ["answer", "reasons"]), duties: duties(f, "title", "basis"), policies: all(f, Policy).map((p) => show(p, ["title", "scope", "rules"], inForce.includes(p) ? null : "it is not in force")) },
              basis: [...basisOf(Obligation, applying(f)), ...basisOf(Policy, inForce)],
            }] : [];
          },
        }),
        ...Object.fromEntries(requestInTheirWords({
          title: "Prepare the ask for a check on the promises", from: "13.10.1.3", wants: Control, subject: PROMISES, reads: [DecisionRecord], mayRead: [Obligation],
          question: { id: "unseen", text: "Which promise could be broken without anyone noticing? What should be looked at, how often and by whom, and what does it leave behind? Say no when none could." },
          due: (f) => (promises(f) ? [{ basis: basisOf(Obligation, applying(f)) }] : []),
        }).map((t, n) => [`13.10.1.3.N${6 + n}`, t])),
      },
    }),
    "13.10.1.4": activity({
      title: "Define sustainability measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.10.1.5": activity({
      title: "Create sustainability plan(s)",
      entry: both(goalStands, measureStands),
      exit: leftBehind("each goal has a reading of where the business stands, and one that is not reached yet has a project with its steps", [
        // A measure without a starting point is not held against the activity: N9 names one as soon as there is a reading.
        { record: MetricReading, which: (r, f) => measured(f).some((x) => x.metrics.some((m) => startOf(f, m) === r)), fields: ["id", "metric", "as_of", "unit", "value", "source"] },
        { record: Project, which: (r) => r.id.startsWith(`${REACH}-`), fields: ["id", "name", "purpose", "serves", "sponsor", "ends", "budget", "benefits", "status"], unless: "every goal is reached already" },
        { record: ProjectStakeholderRegister, which: (r) => r.id.startsWith(`${REACH}-`), fields: ["id", "name", "project", "role", "interest", "needs", "engagement", "frequency", "owner", "status"], unless: "no project touches a supplier" },
        { record: ProjectStep, which: (r) => r.id.startsWith(`${REACH}-`), fields: ["id", "project", "what", "by", "due", "status"], unless: "no project has a step yet" },
      ], [DecisionRecord, MoneySummary, Supplier]),
      tasks: {
        "13.10.1.5.N1": leaving(task.code.compute({
          title: "Prepare the first reading of each goal", act: create(MetricReading), reads: [Goal, Metric], mayRead: [Project],
          // A goal with a project had its reading before the work started.
          compute: (f) => measured(f).filter((x) => !all(f, Project).some((p) => p.id === projectOf(x.goal))).flatMap((x) => x.metrics.map((m) => { const id = `${m.id}-${f.today}`; return { id, value: { id, metric: m.id, as_of: f.today, unit: m.value["unit"] } }; })),
        }), ["value", "source"]),
        "13.10.1.5.N2": task.person({
          title: "Say where the business stands today", act: create(MetricReading), reads: [Goal, Metric], mayRead: [Project],
          asks: { id: "today", text: "Where do you stand on this today, as a figure? And what does that figure come from? Say so if it is a guess." }, only: (r, f) => r.value["value"] === undefined && measured(f).some((x) => x.metrics.some((m) => r.id === `${m.id}-${f.today}`)), fill: ["value", "source"], confirm: {},
        }),
        "13.10.1.5.N3": leaving(task.worker.generate({
          title: "Propose a project for each goal that is not reached", act: create(Project, "id", { ids: [`${REACH}-`] }), reads: [Goal, Metric], mayRead: [MetricReading, DecisionRecord], prompt: prompts.projectForGoal, fills: ["name", "purpose"],
          each: (f) => unreached(f).map((g) => ({
            about: projectOf(g),
            inputs: { goal: show(g, ["statement", "due", "measures"]), promises: all(f, DecisionRecord).filter((d) => d.id.startsWith(PROMISE)).map((d) => show(d, ["answer"], d.value["status"] === "decided" ? null : "no person has settled it yet, so it is no promise")) },
            fixed: {
              id: projectOf(g), serves: [g.id, ...listed<string>(g, "sources").map((s) => s.slice(s.lastIndexOf("/") + 1))], sponsor: g.value["owner"], ends: g.value["due"], status: "proposed",
              benefits: listed<Measure>(g, "measures").map((m) => { const metric = metricFor(f, g, m); return { what: m.statement, ...(metric ? { metric: metric.id } : {}), ...(typeof m.target === "number" ? { target: m.target } : {}), due: g.value["due"] }; }),
            },
          })),
        }), ["budget"]),
        "13.10.1.5.N4": task.person({
          title: "Say what the project may cost", act: create(Project, "id", { ids: [`${REACH}-`] }), reads: [Goal, Metric], mayRead: [MetricReading, DecisionRecord, MoneySummary],
          only: stillToSay([`${REACH}-`], ["budget"]), asks: { id: "cost", text: "How much money may this take?" }, shows: (_r, f) => canPay(f), fill: ["budget"], confirm: {},
        }),
        "13.10.1.5.N5": leaving(task.worker.generate({
          title: "List the suppliers each project touches", act: create(ProjectStakeholderRegister, "id", { ids: [`${REACH}-`] }), reads: [Goal, Metric], mayRead: [MetricReading, Project, Supplier], prompt: prompts.supplierPart, fills: ["role"],
          each: (f) => planned(f).flatMap((x) => orderedFrom(f).map((s) => { const id = `${x.project}-${s.id}`; return { about: id, inputs: { goal: show(x.goal, ["statement"]), supplier: show(s, ["name", "supplies"]) }, fixed: { id, name: s.value["name"], project: x.project, status: "proposed" } }; })),
        }), ["interest", "needs", "engagement", "frequency", "owner"]),
        "13.10.1.5.N6": task.person({
          title: "Say how each supplier is involved", act: create(ProjectStakeholderRegister, "id", { ids: [`${REACH}-`] }), reads: [Goal, Metric], mayRead: [MetricReading, Project, Supplier],
          only: stillToSay([`${REACH}-`], ["interest", "needs", "engagement", "frequency", "owner"]), asks: { id: "involved", text: "What do they stand to gain or lose by it, as they would say it? What must they know or be able to do before it starts? Do you tell them, ask them, or work on it with them? How often will they hear from you, and who talks to them? Say no when this work does not touch them." },
          fill: ["interest", "needs", "engagement", "frequency", "owner"], confirm: {},
        }),
        "13.10.1.5.N7": leaving(task.worker.generate({
          title: "List the steps of each project", act: create(ProjectStep, "id", { ids: [`${REACH}-`] }), reads: [Goal, Metric], mayRead: [MetricReading, Project], prompt: prompts.stepsToGoal, fills: ["id", "what"],
          each: (f) => planned(f).map((x) => ({ inputs: { goal: show(x.goal, ["statement", "due", "measures"]) }, fixed: { project: x.project, status: "proposed" } })),
          // A step is named after its project and its place in the order, and not as the worker named it.
          finish: (d, _f, answer) => { const id = `${String(d.value["project"])}-step-${answer.indexOf(d) + 1}`; return { ...d, id, value: { ...d.value, id } }; },
        }), ["by", "due"]),
        "13.10.1.5.N8": task.person({
          title: "Say who does each step and by when", act: create(ProjectStep, "id", { ids: [`${REACH}-`] }), reads: [Goal, Metric], mayRead: [MetricReading, Project],
          only: stillToSay([`${REACH}-`], ["by", "due"]), asks: { id: "steps", text: "Who does each of these steps, and by which day? Say no to a step that is not needed." }, fill: ["by", "due"], confirm: {},
        }),
        "13.10.1.5.N9": task.code.compute({
          // Last, because a change to a measure in use waits for a yes, and nothing else should wait for it too.
          title: "Name the starting point on the measure", act: modify(Metric, ["baseline"]), reads: [Goal, Metric], mayRead: [MetricReading],
          compute: (f) => measured(f).flatMap((x) => x.metrics).flatMap((m) => { const r = latest(f, m); return m.value["baseline"] === undefined && r ? [{ id: m.id, value: { ...m.value, baseline: { reading: r.id, why: "It is the last figure from before the work starts" } } }] : []; }),
        }),
      },
    }),
  },
  triggers: [
    { kind: "request" }, changed(Process, ["purpose"]), changed(Contract, ["terms"]), changed(Supplier, ["supplies"]), changed(DecisionRecord, ["answer"]), changed(Metric, ["attribute", "measurement_function", "unit"]),
  ],
});
