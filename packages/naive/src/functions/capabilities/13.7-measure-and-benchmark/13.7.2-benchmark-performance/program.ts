// capabilities 13.7.2 "Benchmark performance". packages/naive/importers/generate-programs.ts wrote its skeleton from the
// element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// 13.7.2.2 and 13.7.2.5 do what ./writes.ts says of them. The other three activities are not written yet.

import { e13_7_2 } from "./element.ts";
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, changed, process, task, unchecked, unwritten, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { all, basisOf, leftBehind, RAISED, requestInTheirWords, requestsFor } from "../../activity-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  whereFiguresAre: {
    id: "whereFiguresAre",
    text: "The business wants to compare these measures with businesses like itself. List as options the public sources that publish such figures for this kind of business, one source in each option, with what it leaves out or how old its figures are. Name only a source that you are sure exists. When you do not know one by name, write what kind of public source to look for, such as a trade group's yearly survey or a statistics office's figures by size of firm. Never list a source that is not public. When industry says none on record, list sources for small firms of any kind, and say in each option that no industry was named. Do not say which is best, because a person chooses.",
  },
  howToCompare: {
    id: "howToCompare",
    text: "Write the steps for comparing these measures with the figures of other businesses, in order. Say how the figure is found, with what tool, and how it is written down with the day and the place it was read. One step checks, before the two figures are put side by side, that both count the same thing in the same unit. Mark that step as the control point, and say in it to stop when they do not. Use the measures as they are given. Do not name a person, because someone is asked who does this.",
  },
  countExactly: {
    id: "countExactly",
    text: "Say in one line how this measure is worked out: what is counted, over what, and in which period. Be so exact that a reader could tell whether another business counts the same. Keep what it counts as it is, because to count something else would be a new measure. When it already says how it is worked out, only make that more exact. When the records do not say something, do not make it up.",
  },
  whetherToAct: {
    id: "whetherToAct",
    text: "The business has fallen behind others like it on one measure. In question, ask whether to do something about this gap, with both figures in it. In options, write the choices, each in one plain sentence. The first option begins with the word Leave and is to leave it as it is, with what the gap costs now. Each other option is one way to catch up, with what it would take. Use the steps of the work to find the ways. When work says that how it goes is not written down, say so in the option that would change it. When the work has no steps, make finding out how it is done today the first way to catch up, and keep the others general. When goal says none on record, say in the first option that no goal says catching up matters. When the goal was dropped, say in the first option that the goal it would serve was dropped. Use nothing that stands under left_out, because no record says that this measure is about that work. Do not say which option is best, because a person chooses.",
  },
  whatIsWrong: {
    id: "whatIsWrong",
    text: "A person has decided to close this gap. Say in problem how far behind the business is, in both figures, on what day that was found, and what it costs. Use only what you are given. When the records do not say what it costs, say that this is not known.",
  },
  beforeAndAfter: {
    id: "beforeAndAfter",
    text: "A person has decided to close this gap, and chosen the way in answer. In current_state, say how the work goes today, from its steps, and what comes of it in figures. When the steps are not written down, say that nobody has written down how the work goes. In future_state, say what is true once the way chosen is how the work is done, with the figure of the others as the one to reach. In if_not, say what the gap goes on costing when nothing is done, or that this is not known. Use a few plain sentences that people can repeat, and only what you are given. Use nothing that stands under left_out, because no record says that this measure is about that work.",
  },
  whoIsAffected: {
    id: "whoIsAffected",
    text: "The way this role works is about to change. In name, write who that is, in the words people in the business would use for whoever does this work. Do not make up the name of a person.",
  },
} as const;

const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
const NONE = "none on record";

// 13.7.2.2

const SOURCES = "where-figures-about-others-come-from-", COMPARE = "compare-with-others", THEIRS = "figures-of-others", LEARN = "comparing-with-others";
/** More than this many measures are too much to compare at once for a small business. A person agreed three. */
const PLENTY = 3;
/** The measures to compare: the active ones, those with a target first. */
const compared = (f: Facts): readonly Rec[] => {
  const active = all(f, Metric).filter((m) => m.value["status"] === "active");
  return [...active.filter((m) => m.value["target"] !== undefined), ...active.filter((m) => m.value["target"] === undefined)].slice(0, PLENTY);
};
const inexact = (m: Rec): boolean => ["measurement_function", "sources", "boundary"].some((k) => m.value[k] === undefined);
/** An industry is named by the id it says itself. */
const industryBasis = (f: Facts): readonly string[] => all(f, IndustryAnatomy).map((r) => `${IndustryAnatomy.id}/${String(r.value["id"] ?? r.id)}`);
/** Whether the sources are to be chosen: nobody has yet, the industry was described anew since, or the day to look again has come. */
const toChoose = (f: Facts): boolean => {
  const its = all(f, DecisionRecord).filter((r) => r.id.startsWith(SOURCES) && r.value["status"] !== "withdrawn");
  if (its.some((r) => r.value["status"] === "open")) return false;
  const chosen = its.map((r) => String(r.value["decided_at"]).slice(0, 10)).toSorted().at(-1);
  if (chosen === undefined) return true;
  const review = all(f, Process).find((r) => r.id === COMPARE)?.value["review_due"];
  return all(f, IndustryAnatomy).some((r) => String(r.value["updated"] ?? "") > chosen) || (typeof review === "string" && review > chosen && review <= f.today);
};
const somethingToCompare: Guard = { says: `${placeOf(Metric)} holds an active measure`, reads: [placeOf(Metric)], holds: (f) => compared(f).length > 0 };

const [partner, theirPartner] = requestInTheirWords({
  title: "Prepare the ask for a group that shares figures", from: "13.7.2.2", wants: Partner, subject: THEIRS, reads: [Metric], mayRead: [IndustryAnatomy],
  question: { id: "partner", text: "Do you belong to a group whose members share their figures, or would you join one? If so, which one, what is it for, who keeps the contact, and what would you be willing to show them? Say no when there is none." },
  due: (f) => [{ basis: [...industryBasis(f), ...basisOf(Metric, compared(f))] }],
});
const [training, theirTraining] = requestInTheirWords({
  title: "Prepare the ask for learning to compare", from: "13.7.2.2", wants: TrainingPlan, subject: LEARN, reads: [Metric],
  question: { id: "training", text: "Has the person who will compare done this before? If not, who is it, what can they not do yet, and who can show them on the first real one? Say no when they have done it before." },
  due: (f) => [{ basis: basisOf(Metric, compared(f)) }],
});

const developBenchmarking = activity({
  title: "Develop benchmarking capabilities",
  entry: somethingToCompare,
  exit: leftBehind("a person has chosen where figures about others come from, and the way they are compared is written down", [
    { record: DecisionRecord, which: (r) => r.id.startsWith(SOURCES), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
    { record: Process, which: (r) => r.id === COMPARE, fields: ["id", "name", "purpose", "trigger", "owner", "steps", "review_due", "status"] },
    { record: Metric, which: (r, f) => compared(f).includes(r) && (r.value["sources"] !== undefined || r.value["boundary"] !== undefined), fields: ["measurement_function", "sources", "boundary"], unless: "no measure compared was made exact yet" },
    { record: Request, which: requestsFor(Partner, THEIRS), fields: RAISED, unless: "the business is in no group that shares figures" },
    { record: Request, which: requestsFor(TrainingPlan, LEARN), fields: RAISED, unless: "whoever compares has done it before" },
  ], [IndustryAnatomy]),
  tasks: {
    "13.7.2.2.N1": leaving(task.worker.generate({
      title: "List where figures about others are found", act: create(DecisionRecord, "id", { ids: [SOURCES] }), reads: [Metric], mayRead: [IndustryAnatomy, Process, DecisionRecord], prompt: prompts.whereFiguresAre, fills: ["options"],
      each: (f) => {
        if (!toChoose(f)) return [];
        const id = `${SOURCES}${f.today}`;
        return [{ about: id, inputs: { measures: show(compared(f), "name", "attribute", "unit"), industry: all(f, IndustryAnatomy).length ? show(all(f, IndustryAnatomy), "name", "naics", "cells") : NONE }, fixed: { id, question: "Where do we get figures about businesses like ours?", status: "open" } }];
      },
    }), ["answer", "reasons", "decided_by"]),
    "13.7.2.2.N2": task.person({
      title: "Choose the source", act: create(DecisionRecord, "id", { ids: [SOURCES] }), reads: [Metric],
      asks: { id: "source", text: "Which of these sources will you use? Why do you trust this one, and what is wrong with it? Who made this decision?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }), only: (r) => r.id.startsWith(SOURCES) && r.value["status"] === "open",
    }),
    "13.7.2.2.N3": leaving(task.worker.generate({
      title: "Write down how the figures are compared", act: create(Process, "id", { ids: [COMPARE] }), reads: [Metric], mayRead: [Process], prompt: prompts.howToCompare, fills: ["steps"],
      each: (f) => (all(f, Process).some((r) => r.id === COMPARE) ? [] : [{ about: COMPARE, inputs: { measures: show(compared(f), "name", "unit", "measurement_function") }, fixed: {
        id: COMPARE, name: "Compare with others", trigger: "The day of the next comparison, or a measure that has a year of readings for the first time", status: "draft",
      } }]),
    }), ["purpose", "owner", "review_due"]),
    "13.7.2.2.N4": task.person({
      title: "Say what comparing is for and who does it", act: create(Process, "id", { ids: [COMPARE] }), reads: [Metric],
      asks: { id: "why-compare", text: "What do you want to find out by comparing yourself with others, and what would you do with the answer? Who does this? On what day should we look at this way of comparing again?" },
      fill: ["purpose", "owner", "review_due"], confirm: {}, only: (r) => r.id === COMPARE,
    }),
    "13.7.2.2.N5": task.worker.generate({
      title: "Say exactly what each measure counts", act: modify(Metric, ["measurement_function"]), reads: [Metric], prompt: prompts.countExactly, fills: ["measurement_function"],
      each: (f) => compared(f).filter(inexact).map((m) => ({ about: m.id, inputs: { measure: show([m], "name", "information_need", "attribute", "unit", "measurement_function", "frequency") }, fixed: { id: m.id } })),
    }),
    "13.7.2.2.N6": task.person({
      title: "Say where each measure comes from and what it leaves out", act: modify(Metric, ["sources", "boundary"]), reads: [Metric],
      asks: { id: "boundary", text: "Which of your own records does this figure come from? What do you leave out of it, that others might count?" },
      fill: ["sources", "boundary"], confirm: {}, only: (r, f) => compared(f).some((m) => m.id === r.id) && inexact(r),
    }),
    "13.7.2.2.N7": partner,
    "13.7.2.2.N8": theirPartner,
    "13.7.2.2.N9": training,
    "13.7.2.2.N10": theirTraining,
  },
});

// 13.7.2.5

const ASKED = "do-we-close-the-gap-", CLOSE = "close-the-gap-", AFFECTED = "affected-by-";
const BEHIND: readonly unknown[] = ["bottom-quartile", "below-median"];
/** The gaps to decide on: the newest comparison of each measure whose two figures count the same thing, when it shows the business behind. */
const gaps = (f: Facts): readonly Rec[] => {
  const fair = all(f, BenchmarkComparison).filter((r) => r.value["comparable"] !== false);
  return fair.filter((r) => BEHIND.includes(r.value["our_position"]) && !fair.some((x) => x.value["metric"] === r.value["metric"] && String(x.value["as_of"]) > String(r.value["as_of"])));
};
/** What the ids of a gap end with: the measure and the day it was compared. */
const gapOf = (c: Rec): string => `${String(c.value["metric"])}-${String(c.value["as_of"])}`;
const measureOf = (f: Facts, metric: unknown): Rec | undefined => all(f, Metric).find((m) => m.id === metric);
/** The work a measure is about: the process it names, or the only one there is. */
const workOf = (f: Facts, metric: unknown): Rec | undefined => {
  const known = all(f, Process).filter((p) => p.value["status"] !== "retired"), named = measureOf(f, metric)?.value["entity"];
  return known.find((p) => p.id === named) ?? (known.length === 1 ? known[0] : undefined);
};
/** The goal a measure serves: the one it names, the one that counts by it, or the only one there is. */
const goalOf = (f: Facts, metric: unknown): Rec | undefined => {
  const goals = all(f, Goal), named = String(measureOf(f, metric)?.value["goal"] ?? "").split("/")[0];
  return goals.find((g) => g.id === named) ?? goals.find((g) => ((g.value["measures"] ?? []) as readonly { readonly id: string }[]).some((m) => m.id === metric)) ?? (goals.length === 1 ? goals[0] : undefined);
};
const served = (f: Facts, metric: unknown): Rec | undefined => { const g = goalOf(f, metric); return g?.value["status"] === "active" ? g : undefined; };
type Step = { readonly do: string; readonly by?: string };
const stepsOf = (p: Rec): readonly Step[] => (p.value["steps"] ?? []) as readonly Step[];
/** The roles that do the work, each once. */
const rolesOf = (p: Rec): readonly string[] => [...new Set([p.value["owner"], ...stepsOf(p).map((s) => s.by)].filter((x): x is string => typeof x === "string"))];
const words = (role: string): string => role.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** The way a person chose to close a gap, or null when they left it or have not said. The first option always leaves it. */
const wayChosen = (f: Facts, c: Rec): string | null => {
  const d = all(f, DecisionRecord).find((r) => r.id === `${ASKED}${gapOf(c)}` && r.value["status"] === "decided"), [, ...ways] = (d?.value["options"] ?? []) as readonly string[];
  return ways.find((w) => w === d?.value["answer"]) ?? null;
};
const toClose = (f: Facts) => gaps(f).flatMap((gap) => { const way = wayChosen(f, gap); return way === null ? [] : [{ gap, way, id: `${CLOSE}${gapOf(gap)}` }]; });
const figures = (f: Facts, c: Rec) => ({ measure: measureOf(f, c.value["metric"])?.value["name"] ?? c.value["metric"], comparison: show([c], "metric", "our_value", "unit", "median", "top_quartile", "as_of", "note") });
/** How the work behind a gap goes today. When no record says which work that is, the work on record is shown apart, so that it is not taken for it. */
const howItGoes = (f: Facts, c: Rec) => {
  const p = workOf(f, c.value["metric"]);
  return p ? { work: show([p], "name", "owner", "customers", "steps") } : { work: "how the work goes is not written down", left_out: show(all(f, Process), "name", "steps") };
};
const fellBehind: Guard = { says: `${placeOf(BenchmarkComparison)} holds a comparison of two figures that count the same thing, and it shows the business behind`, reads: [placeOf(BenchmarkComparison)], holds: (f) => gaps(f).length > 0 };
const LEFT = "the person left the gap as it is";

const establishNeed = activity({
  title: "Establish need for change",
  entry: fellBehind,
  exit: leftBehind("a person has decided whether to close the gap, and a gap to close has a project that says what changes and for whom", [
    { record: DecisionRecord, which: (r) => r.id.startsWith(ASKED), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] },
    {
      record: Project, which: (r) => r.id.startsWith(CLOSE), fields: ["id", "name", "purpose", "problem", "sponsor", "benefits", "decision", "status"], unless: LEFT,
      // The id ends with the measure and a day of ten letters, with a hyphen between.
      wrong: (r, f) => (r.value["serves"] === undefined && served(f, r.id.slice(CLOSE.length, -11)) ? "has no serves, and its measure serves a goal" : null),
    },
    { record: OrganizationalChange, which: (r) => r.id.startsWith(CLOSE), fields: ["id", "project", "current_state", "future_state", "if_not", "leaves_out", "status"], unless: LEFT },
    { record: ProjectStakeholderRegister, which: (r) => r.id.startsWith(AFFECTED), fields: ["id", "name", "project", "interest", "needs"], unless: "nobody's day changes, or no process says who does the work" },
  ], [Goal, Process, Metric]),
  tasks: {
    "13.7.2.5.N1": leaving(task.worker.generate({
      title: "Set out the gap and the ways to close it", act: create(DecisionRecord, "id", { ids: [ASKED] }), reads: [BenchmarkComparison], mayRead: [Goal, Process, Metric], prompt: prompts.whetherToAct, fills: ["question", "options"],
      refuse: (d) => {
        const options = (d.value["options"] ?? []) as readonly string[];
        return options.length > 1 && /^leave\b/i.test(options[0]!) ? null : "The first option has to begin with the word Leave and be to leave it as it is, and at least one way to catch up has to follow it.";
      },
      each: (f) => gaps(f).map((c) => {
        const id = `${ASKED}${gapOf(c)}`, goal = goalOf(f, c.value["metric"]);
        return { about: id, inputs: { ...figures(f, c), ...howItGoes(f, c), goal: goal ? show([goal], "statement", "status") : NONE }, fixed: { id, status: "open" } };
      }),
    }), ["answer", "reasons", "decided_by"]),
    "13.7.2.5.N2": task.person({
      title: "Decide whether to close the gap", act: create(DecisionRecord, "id", { ids: [ASKED] }), reads: [BenchmarkComparison],
      asks: { id: "close-it", text: "Will you do something about this now, later or not at all? Answer with one of the options, in its own words. Why now? And what will not get done because of it? Who made this decision?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }), only: (r) => r.id.startsWith(ASKED) && r.value["status"] === "open",
      refuses: (r) => (((r.value["options"] ?? []) as readonly unknown[]).includes(r.value["answer"]) ? null : "The answer has to be one of the options, in its own words, because the project is made from the one you choose. To wait or to do nothing, choose the first."),
    }),
    "13.7.2.5.N3": leaving(task.worker.generate({
      title: "Propose the project that closes the gap", act: create(Project, "id", { ids: [CLOSE] }), reads: [BenchmarkComparison, DecisionRecord], mayRead: [Goal, Metric], prompt: prompts.whatIsWrong, fills: ["problem"],
      each: (f) => toClose(f).map(({ gap, id }) => {
        const goal = served(f, gap.value["metric"]);
        return { about: id, inputs: figures(f, gap), fixed: { id, decision: `${ASKED}${gapOf(gap)}`, ...(goal ? { serves: [goal.id] } : {}), status: "proposed" } };
      }),
    }), ["name", "purpose", "sponsor", "benefits"]),
    "13.7.2.5.N4": task.person({
      title: "Say what the project is for and who answers for it", act: create(Project, "id", { ids: [CLOSE] }), reads: [DecisionRecord],
      asks: { id: "project", text: "What will you call this change? What will be better for your customers, or for you? Who is the one person who answers for whether it pays off? What figure would show you that it worked, and by when?" },
      fill: ["name", "purpose", "sponsor", "benefits"], confirm: {}, only: (r) => r.id.startsWith(CLOSE) && r.value["sponsor"] === undefined,
    }),
    "13.7.2.5.N5": leaving(task.worker.generate({
      title: "Say how the work goes today and how it will go", act: create(OrganizationalChange, "id", { ids: [CLOSE] }), reads: [BenchmarkComparison, DecisionRecord], mayRead: [Process, Metric], prompt: prompts.beforeAndAfter, fills: ["current_state", "future_state", "if_not"],
      each: (f) => toClose(f).map(({ gap, way, id }) => ({ about: id, inputs: { ...figures(f, gap), ...howItGoes(f, gap), answer: way }, fixed: { id, project: id, status: "proposed" } })),
    }), ["leaves_out"]),
    "13.7.2.5.N6": task.person({
      title: "Say what stays as it is", act: create(OrganizationalChange, "id", { ids: [CLOSE] }), reads: [DecisionRecord],
      asks: { id: "stays", text: "Is this how the work goes today and how it should go then? What stays as it is, though somebody might expect it to change?" },
      fill: ["leaves_out"], confirm: {}, only: (r) => r.id.startsWith(CLOSE) && r.value["leaves_out"] === undefined,
    }),
    "13.7.2.5.N7": leaving(task.worker.generate({
      title: "List whose work changes", act: create(ProjectStakeholderRegister, "id", { ids: [AFFECTED] }), reads: [BenchmarkComparison, DecisionRecord], mayRead: [Process, Metric], prompt: prompts.whoIsAffected, fills: ["name"],
      each: (f) => toClose(f).flatMap(({ gap, id: project }) => {
        const work = workOf(f, gap.value["metric"]);
        return work ? rolesOf(work).map((role) => {
          const id = `${AFFECTED}${project}-${words(role)}`;
          return { about: id, inputs: { role, answers_for_the_work: work.value["owner"] === role, work: show([work], "name", "owner", "steps") }, fixed: { id, project } };
        }) : [];
      }),
    }), ["interest", "needs"]),
    "13.7.2.5.N8": task.person({
      title: "Say what changes for them", act: create(ProjectStakeholderRegister, "id", { ids: [AFFECTED] }), reads: [DecisionRecord],
      asks: { id: "affected", text: "Does closing the gap change their day? If so, what gets better for them, and what gets harder? What do they have to know or be able to do before it starts? Say no when it changes nothing for them." },
      fill: ["interest", "needs"], confirm: {}, only: (r) => r.id.startsWith(AFFECTED) && r.value["interest"] === undefined,
    }),
  },
});

export const program = process(e13_7_2, {
  title: "Benchmark performance",
  activities: {
    "13.7.2.1": activity({
      title: "Conduct performance assessments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.2.2": developBenchmarking,
    "13.7.2.3": activity({
      title: "Conduct internal and external benchmarking",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.2.4": activity({
      title: "Conduct gap analysis",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.7.2.5": establishNeed,
  },
  triggers: [{ kind: "request" }, changed(IndustryAnatomy, ["name", "cells"])],
});
