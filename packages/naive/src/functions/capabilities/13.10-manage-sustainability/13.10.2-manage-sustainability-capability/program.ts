// capabilities 13.10.2 "Manage sustainability capability". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// The three activities do what ./writes.ts says of them. Of 13.10.2.3 the statement itself is not written yet: the figures
// it is put together from are.

import { e13_10_2 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, changed, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { ProjectStep } from "../../../../records/types/project-step.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor, stillToSay } from "../../activity-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  whoMustLearn: {
    id: "whoMustLearn",
    text: "Ask for a training plan on keeping this policy. For each rule say who must be able to keep it, new staff and contractors on site included, and who teaches it and how, the day it starts and the hours it takes, the change at work that shows it was learned, and who keeps the plan up to date. A person must learn a rule when a step they do keeps or breaks it, and everyone else needs only to read the policy. A process whose status is not active is no longer used, so nobody is taught its steps. When no process is given, say that nothing on record says whose work the rules touch, so everyone is taught the same. A contractor whose status is retired no longer works here, so leave its people out. When no contractor is given, say that none was read. Where the records do not say who teaches, when or for how long, ask for it.",
  },
  helpWithWhat: {
    id: "helpWithWhat",
    text: "A team gets help to reach the goal you are given. Give the piece of work a name: what the team is helped with, in a few words. Use only the goal.",
  },
} as const;

const POLICIES = placeOf(Policy), PEOPLE = placeOf(People), GOALS = placeOf(Goal), METRICS = placeOf(Metric);
const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));

type Person = { readonly id: string; readonly name: string; readonly role: string; readonly hours_per_week?: number };
const people = (f: Facts): readonly Person[] => all(f, People).flatMap((r) => (Array.isArray(r.value["people"]) ? r.value["people"] as readonly Person[] : []));

/** The approved policies on people and the environment: those that rest on the promise 13.10.1.3 has a person sign, or, when none names it, those on no other subject a policy can have. */
const promises = (f: Facts): readonly Rec[] => {
  const approved = all(f, Policy).filter((r) => r.value["status"] === "approved"), signed = approved.filter((r) => r.value["decision"] === "what-we-promise-about-people-and-the-environment");
  return signed.length ? signed : approved.filter((r) => r.value["topic"] === "other");
};
const settled: Guard = { says: `${POLICIES} holds a policy on people and the environment that a person approved`, reads: [POLICIES], holds: (f) => promises(f).length > 0 };
const someoneWorks: Guard = { says: `${PEOPLE} holds somebody who gives the business time`, reads: [PEOPLE], holds: (f) => people(f).some((p) => p.hours_per_week !== 0) };
/** The processes a promise is kept by: those that name one of these policies, or all of them when none does. */
const processes = (f: Facts): readonly Rec[] => {
  const routes = new Set(promises(f).map((r) => `${POLICIES}/${r.id}`)), named = all(f, Process).filter((r) => Array.isArray(r.value["governed_by"]) && r.value["governed_by"].some((x) => routes.has(String(x))));
  return named.length ? named : all(f, Process);
};
/** Those whose people may work on site: the suppliers of a service. */
const contractors = (f: Facts): readonly Rec[] => all(f, Supplier).filter((r) => r.value["kind"] === "service");
const working = (r: Rec): boolean => r.value["status"] === "approved" || r.value["status"] === "conditional";
const KEEPING = "keeping-sustainability-promises";

type Aim = { readonly statement: string; readonly owner?: string; readonly due?: string; readonly measures?: readonly { readonly id: string; readonly statement: string; readonly target?: string | number }[] };
const aim = (r: Rec): Aim => r.value as Aim;
/** The goals of a team that stand, with somebody who answers for them and a measure to see the help by. */
const helpable = (f: Facts): readonly Rec[] => all(f, Goal).filter((r) => r.value["status"] === "active" && r.value["kind"] === "function" && aim(r).owner !== undefined && (aim(r).measures ?? []).length > 0);
const teamGoal: Guard = { says: `${GOALS} holds a goal of a team that is active, with an owner and a measure`, reads: [GOALS], holds: (f) => helpable(f).length > 0 };
const twoOrMore: Guard = {
  says: `${PEOPLE} holds more than one person, so one can help another`, reads: [PEOPLE], holds: (f) => people(f).length > 1,
  lacks: (f) => (people(f).length ? `${PEOPLE} holds one person. Nobody else here can help you. Which adviser from outside will, or do you go on alone?` : `${PEOPLE} says who works here`),
};
const HELP = "help-with", helpFor = (goal: Rec): string => `${HELP}-${goal.id}`;
/** The goal and the project of each piece of help a person said yes to. */
const helped = (f: Facts): readonly { readonly goal: Rec; readonly project: Rec }[] => helpable(f).flatMap((goal) => all(f, Project).filter((p) => p.id === helpFor(goal)).map((project) => ({ goal, project })));
/** What each measure of a goal should come to, by when, and the metric in use that says it shows that measure. */
const benefits = (f: Facts, goal: Rec) => {
  const ms = aim(goal).measures ?? [], due = aim(goal).due;
  return ms.map((m) => {
    const metric = all(f, Metric).find((r) => r.value["status"] !== "retired" && (r.value["goal"] === `${goal.id}/${m.id}` || (ms.length === 1 && r.value["goal"] === goal.id)));
    return { what: m.statement, ...(metric ? { metric: metric.id } : {}), ...(typeof m.target === "number" ? { target: m.target } : {}), ...(due === undefined ? {} : { due }) };
  });
};

type Reading = { readonly metric: string; readonly as_of: string; readonly value: number; readonly unit?: string; readonly scenario?: string; readonly definition_version?: string };
const reading = (r: Rec): Reading => r.value as Reading;
/** The year before this one, which is what a statement covers. */
const period = (f: Facts) => { const year = Number(f.today.slice(0, 4)) - 1; return { first: `${year}-01-01`, last: `${year}-12-31` }; };
const TRAINING = "training-hours-per-person";
/** A unit of energy, volume, weight, gas or land. Energy, emissions, pollution, water, waste and land are each measured in one. */
const PHYSICAL = /^([kMGT]?Wh|[kMGT]?J|m3|m³|l|litres?|liters?|m2|m²|km2|km²|ha|hectares?|((g|kg|t|tonnes?|tons?)( ?CO2e?)?))$/i;
/** The measures in use that may be on the environment. A person says no to one that is not. */
const environment = (f: Facts): readonly Rec[] => all(f, Metric).filter((r) => r.value["status"] !== "retired" && PHYSICAL.test(String(r.value["unit"])));
const measured: Guard = { says: `${METRICS} holds a measure in use of energy, emissions, pollution, land, water or waste`, reads: [METRICS], holds: (f) => environment(f).length > 0 };
const knownStaff: Guard = {
  says: `${PEOPLE} says who works here`, reads: [PEOPLE], holds: (f) => people(f).length > 0 && all(f, People).every((r) => r.value["mode"] !== null),
  lacks: (f) => (people(f).length ? `${PEOPLE} does not say for sure who works here. Who worked here during the period, and are they all on the list?` : `${PEOPLE} says who works here`),
};
/** The measure a reading of the period is of, when it is one on the environment. */
const measureOf = (f: Facts, r: Rec): Rec | undefined => environment(f).find((m) => r.id === `${m.id}-${period(f).last}`);
/** What a person is told about the figure of the period before, when there is one worked out the same way. */
const yearBefore = (f: Facts, m: Rec): string => {
  const last = all(f, MetricReading).filter((r) => reading(r).metric === m.id && (reading(r).scenario ?? "actual") === "actual" && reading(r).as_of < period(f).first).toSorted((a, b) => (reading(a).as_of < reading(b).as_of ? 1 : -1))[0];
  if (!last) return "There is no figure from the year before to set this one beside.";
  if (reading(last).definition_version !== m.value["defined_on"]) return "The figure from the year before was worked out by an older definition, so the two are not set side by side.";
  return `The figure for the period that ended on ${reading(last).as_of} was ${reading(last).value} ${String(m.value["unit"])}.`;
};
/** The hours of training that were held in the period. */
const hoursHeld = (f: Facts): number => { const { first, last } = period(f); return all(f, TrainingRecord).reduce((sum, r) => { const { completed_on: on, hours } = r.value; return typeof on === "string" && first <= on && on <= last && typeof hours === "number" ? sum + hours : sum; }, 0); };

export const program = process(e13_10_2, {
  title: "Manage sustainability capability",
  activities: {
    "13.10.2.1": activity({
      title: "Provide sustainability training",
      entry: both(settled, someoneWorks),
      exit: leftBehind("a plan is asked for by which people learn to keep the promises on people and the environment, and a record of who has", [
        { record: Request, which: requestsFor(TrainingPlan, KEEPING), fields: RAISED },
        { record: Request, which: requestsFor(TrainingRecord, KEEPING), fields: RAISED, unless: "nobody has been taught yet" },
      ], [Process, Supplier]),
      tasks: {
        "13.10.2.1.N1": request({
          title: "Ask for the training plan", from: "13.10.2.1", wants: TrainingPlan, subject: KEEPING, reads: [Policy, People], mayRead: [Process, Supplier], prompt: prompts.whoMustLearn,
          due: (f) => [{
            inputs: {
              today: f.today, policies: show(promises(f), "title", "rules"), people: people(f).map(({ id, role }) => ({ id, role })),
              processes: show(processes(f), "name", "status", "steps"), contractors: show(contractors(f), "name", "supplies", "status"),
            },
            basis: [...basisOf(Policy, promises(f)), ...basisOf(People, all(f, People)), ...basisOf(Process, processes(f).filter((r) => r.value["status"] === "active")), ...basisOf(Supplier, contractors(f).filter(working))],
          }],
        }),
        ...Object.fromEntries(requestInTheirWords({
          title: "Prepare the ask for a record of who has been taught", from: "13.10.2.1", wants: TrainingRecord, subject: KEEPING, reads: [Policy, People],
          question: { id: "taughtAlready", text: "Has anybody been taught to keep these promises already? Who, on which day, and what can they now do? We ask for one dated entry for each, so a customer who asks can be shown it. Say no when nobody has." },
          due: (f) => [{ basis: [...basisOf(Policy, promises(f)), ...basisOf(People, all(f, People))] }],
        }).map((t, n) => [`13.10.2.1.N${2 + n}`, t])),
      },
    }),
    "13.10.2.2": activity({
      title: "Provide sustainability support",
      entry: both(teamGoal, twoOrMore),
      exit: leftBehind("a team that asked for help has one small project with its steps, and it is known who helps whom", [
        { record: Project, which: (r) => r.id.startsWith(`${HELP}-`), fields: ["id", "name", "purpose", "serves", "sponsor", "hours_allowed", "budget", "deliverables", "benefits", "status"] },
        { record: ProjectStep, which: (r) => r.id.startsWith(`${HELP}-`), fields: ["id", "project", "what", "by", "due", "output", "needs", "status"] },
        { record: ProjectStakeholderRegister, which: (r) => r.id.startsWith(`${HELP}-`), fields: ["id", "name", "person", "project", "role", "interest", "status"] },
      ], [Metric]),
      tasks: {
        "13.10.2.2.N1": leaving(task.worker.generate({
          title: "Name the help", act: create(Project, "id", { ids: [HELP] }), reads: [Goal, People], mayRead: [Metric], prompt: prompts.helpWithWhat, fills: ["name"],
          each: (f) => helpable(f).filter((g) => !helped(f).some((h) => h.goal.id === g.id)).map((g) => ({ about: helpFor(g), inputs: { goal: show([g], "statement")[0] }, fixed: { id: helpFor(g), serves: [g.id], sponsor: aim(g).owner, benefits: benefits(f, g), status: "proposed" } })),
        }), ["purpose", "hours_allowed", "budget", "deliverables"]),
        "13.10.2.2.N2": task.person({
          title: "Say what the help is for and what it may take", act: create(Project, "id", { ids: [HELP] }), reads: [Goal, People], mayRead: [Metric],
          only: stillToSay([HELP], ["purpose", "hours_allowed", "budget", "deliverables"]), asks: { id: "help", text: "Did the team behind this goal ask for help with something on people or the environment? What should it be able to do on its own once the help ends? How many hours of anyone's time may this take, and how much money? None is a good answer. What will be there to see when the help has been given? Say no when it needs no help, or when the goal is about something else." },
          fill: ["purpose", "hours_allowed", "budget", "deliverables"], confirm: {},
        }),
        "13.10.2.2.N3": leaving(task.code.compute({
          title: "Lay out one step for each thing the help leaves behind", act: create(ProjectStep, "id", { ids: [HELP] }), reads: [Project, Goal],
          compute: (f) => helped(f).flatMap(({ project }) => (Array.isArray(project.value["deliverables"]) ? project.value["deliverables"] as readonly string[] : []).map((output, n) => { const id = `${project.id}-${n + 1}`; return { id, value: { id, project: project.id, output, status: "proposed" } }; })),
        }), ["what", "by", "due", "needs"]),
        "13.10.2.2.N4": task.person({
          title: "Say what is done in each step", act: create(ProjectStep, "id", { ids: [HELP] }), reads: [Project, Goal],
          only: stillToSay([HELP], ["what", "by", "due", "needs"]), asks: { id: "steps", text: "What will be done together to leave this behind: a session, advice or something else? Who gives it, and on which day? Which materials does it take, and who brings each of them? Leave the list of needs empty when it takes none." },
          fill: ["what", "by", "due", "needs"], confirm: {}, shows: (r) => `what it leaves behind: ${String(r.value["output"])}`,
        }),
        "13.10.2.2.N5": leaving(task.code.compute({
          title: "List who may give the help or receive it", act: create(ProjectStakeholderRegister, "id", { ids: [HELP] }), reads: [Project, Goal, People],
          compute: (f) => helped(f).flatMap(({ goal, project }) => people(f).filter((p) => p.id !== aim(goal).owner).map((p) => { const id = `${project.id}-${p.id}`; return { id, value: { id, name: p.name, person: p.id, project: project.id, status: "proposed" } }; })),
        }), ["role", "interest"]),
        "13.10.2.2.N6": task.person({
          title: "Say who helps whom", act: create(ProjectStakeholderRegister, "id", { ids: [HELP] }), reads: [Project, Goal, People],
          only: stillToSay([HELP], ["role", "interest"]), asks: { id: "whoHelps", text: "Does this person give the help, receive it, or advise from outside? And what do they get out of it, as they would say it? Say no to somebody who has no part in it." }, fill: ["role", "interest"], confirm: {},
        }),
      },
    }),
    "13.10.2.3": activity({
      title: "Perform sustainability reporting",
      entry: both(measured, knownStaff),
      exit: leftBehind("each figure on the environment and on the people who work here has a reading for last year, with its source", [
        {
          record: MetricReading, which: (r, f) => measureOf(f, r) !== undefined, fields: ["id", "metric", "unit", "period_start", "as_of", "value", "source", "note"],
          wrong: (r, f) => (r.value["definition_version"] === undefined && measureOf(f, r)?.value["defined_on"] !== undefined ? "has no definition_version, and the measure says since when it is defined so" : null),
        },
        { record: MetricReading, which: (r, f) => r.id === `${TRAINING}-${period(f).last}`, fields: ["id", "metric", "period_start", "as_of", "value", "count", "components", "source"] },
      ], [TrainingRecord]),
      tasks: {
        "13.10.2.3.1": leaving(task.code.compute({
          title: "Measure sustainability performance", act: create(MetricReading), reads: [Metric],
          compute: (f) => environment(f).map((m) => {
            const { first, last } = period(f), id = `${m.id}-${last}`, on = m.value["defined_on"];
            return { id, value: { id, metric: m.id, unit: m.value["unit"], ...(on === undefined ? {} : { definition_version: on }), period_start: first, as_of: last } };
          }),
        }), ["value", "source", "note"]),
        "13.10.2.3.N1": task.person({
          title: "Give the figure of the year for each measure", act: create(MetricReading), reads: [Metric], mayRead: [MetricReading],
          asks: { id: "figure", text: "What does the bill or the meter say for the whole period, and which bill, meter or note is that from? Is any month missing or guessed, and did anything change since the year before that moved it? Say no when this measure is not about the environment." },
          fill: ["value", "source", "note"], confirm: {}, only: (r, f) => measureOf(f, r) !== undefined, shows: (r, f) => { const m = measureOf(f, r); return m ? yearBefore(f, m) : ""; },
        }),
        "13.10.2.3.N2": leaving(task.code.compute({
          title: "Work out the training hours for each person", act: create(MetricReading), reads: [People], mayRead: [TrainingRecord],
          compute: (f) => {
            const { first, last } = period(f), id = `${TRAINING}-${last}`, count = people(f).length;
            return count ? [{ id, value: { id, metric: TRAINING, period_start: first, as_of: last, value: Math.round(hoursHeld(f) / count * 100) / 100, count, source: "the people and training records, and for contracts, gender and pay the person who answered" } }] : [];
          },
        }), ["components"]),
        "13.10.2.3.N3": task.person({
          title: "Give the other counts of the people who work here", act: create(MetricReading), reads: [People], mayRead: [TrainingRecord],
          asks: { id: "workforce", text: "How many of you have a lasting contract and how many a short one, how many are women and how many men, and what is the lowest hourly pay? Leave out any figure that would show what one person earns." },
          fill: ["components"], confirm: {}, only: (r, f) => r.id === `${TRAINING}-${period(f).last}`,
        }),
        "13.10.2.3.2": task.hole("Prepare sustainability statements", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(Policy, ["rules"]), changed(People, ["people"]), changed(Process, ["steps"]), changed(Metric, ["measurement_function", "unit", "defined_on"])],
});
