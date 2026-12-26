// What 8.2.5's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { How, Item } from "../../as-specified.ts";
import { E8_2_5_1, E8_2_5_5, E8_2_5_6, E8_2_5_9 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { about, all, answerOf, budgetsNow, decisionIn, forServices, has, hasCome, inUse, isDay, linesOf, metricId, named, ofIt, quarterOf, restingOn, standing, wordsAt } from "../picks.ts";
import { writing } from "./what-it-writes.ts";

const INDEX = "it-service-index";
/** Each figure a goal is judged by, as the goal with that figure alone, or the goal itself where it names none. */
const figures = (g: Rec): readonly (readonly [string, Rec])[] => {
  const ms = g.value["measures"];
  return Array.isArray(ms) && ms.length ? ms.map((m: unknown, n) => [metricId(g.id, wordsAt({ id: g.id, value: { m } }, "m.id")[0] ?? String(n + 1)), { ...g, value: { ...g.value, measures: [m] } }] as const) : [[`measure-of-${g.id}`, g]];
};

export const measures: readonly [Writing, How] = [specOf(writing, E8_2_5_1), {
  title: "Determine IT performance measures",
  parts: {
    [Metric.id]: {
      named: [INDEX, "measure-of-"],
      prompt: `Define one measure of how well the services do their job, as the people who depend on them would judge it. The record called ${INDEX} is the one index that puts all service measures together, those on help with IT and on online services among them: say what each part is and how much it counts. Every other record is for the one goal in the inputs and one of the services.`,
      items: (read, f) => {
        const goals = forServices(standing(read(Goal))), services = inUse(read(Service));
        // A figure that another measure says it counts needs no second one.
        const counted = new Set(all(f, Metric).flatMap((m) => wordsAt(m, "goal").filter((g) => g.includes("/")).map((g) => { const [goal, measure] = g.split("/"); return metricId(goal!, measure!); }).filter((id) => id !== m.id)));
        return [
          { about: INDEX, settled: { kind: "derived", entity: "it" }, from: [[Goal, goals], [Service, services]] },
          ...goals.flatMap(figures).filter(([id]) => !counted.has(id)).map(([id, g]): Item => ({ about: id, from: [[Goal, [g]], [Service, services]] })),
        ];
      },
      question: "Is this the right thing to count? Say which question it answers, how it is worked out, which figure you want to reach, at which reading you would do something and what, and who answers for it.",
    },
  },
}];

/** What a decision can settle that costs money for an IT project or a service. */
const PAID_FOR: readonly string[] = [Project.id, Service.id];
const PHASE = /^(discovery|validation|beachhead|scale|platform)$/;
const TOLD: readonly string[] = ["actual", "result", "recorded_by", "recorded_at", "evidence"];
/** Whether a promise is due: its day has come, or it says in words that are neither a day nor a phase when it should show. */
const isDue = (by: string, f: Facts): boolean => isDay(by) ? hasCome(by, f) : !PHASE.test(by);
/** The projects a decision paid for: those it names or that name it, and those that say nothing about it. */
const paidFor = (d: Rec, projects: readonly Rec[]): readonly Rec[] => {
  const file = wordsAt(d, "decides.path").map((p) => p.split("/").at(-1)?.split(".")[0] ?? "");
  return about(wordsAt(d, "decides.record").includes(Project.id) ? named(file, projects) : projects, "decision", d.id);
};
/** The readings of what these projects were to move, or all of them where the projects name no measure. */
const readingsOn = (projects: readonly Rec[], readings: readonly Rec[]): readonly Rec[] => {
  const metrics = projects.flatMap((p) => wordsAt(p, "benefits[].metric"));
  return metrics.length ? readings.filter((r) => wordsAt(r, "metric").some((m) => metrics.includes(m))) : readings;
};

export const benefits: readonly [Writing, How] = [specOf(writing, E8_2_5_5), {
  title: "Monitor and analyze IT value and benefits",
  parts: {
    [DecisionRecord.id]: {
      prompt: "A decision to spend money on IT promised a result, and its day has come. A person says what came of it. Change nothing else.",
      none: "no promised result is due yet",
      items: (read, f) => read(DecisionRecord).flatMap((d): readonly Item[] => {
        const kinds = wordsAt(d, "decides.record"), due = linesOf(d, "outcomes").filter((o) => has(o, "actual") || wordsAt(o, "by").some((by) => isDue(by, f)));
        if (!due.length || (kinds.length && !kinds.some((k) => PAID_FOR.includes(k)))) return [];
        // Only the promises that are due, or that somebody began to answer, are looked at. The others of the same decision keep waiting for their day.
        const projects = paidFor(d, ofIt(read(Project)));
        return [{ about: d.id, from: [[DecisionRecord, [{ ...d, value: { ...d.value, outcomes: due.map((o) => o.value) } }]], [Project, projects], [MetricReading, readingsOn(projects, read(MetricReading)).filter((r) => has(r, "as_of"))]] }];
      }),
      // Each promise that is due needs its own result, and one that has it does not speak for the others.
      said: (d, item) => {
        const told = new Set(linesOf(d, "outcomes").filter((o) => TOLD.every((p) => has(o, p))).flatMap((o) => wordsAt(o, "id")));
        return restingOn(item, DecisionRecord).every((x) => wordsAt(x, "outcomes[].id").every((id) => told.has(id)));
      },
      question: "What really came of each result that was due by now, beside what it cost? Say whether the promise was met, partly met or missed, and what shows it. Leave the results whose day has not come. If nothing was measured, say whose word it is.",
    },
  },
}];

export const allocation: readonly [Writing, How] = [specOf(writing, E8_2_5_6), {
  title: "Optimize IT resource allocation",
  parts: {
    [DecisionRecord.id]: {
      named: ["share-of-hours-and-money-"],
      prompt: "Set out two or three ways to share the hours and the money for IT between the projects in the inputs over the coming months. Each way has to fit the hours and the money there are. Name what has to wait, and name anybody whose hours are not known as somebody to ask, without giving them work. Do not choose a way.",
      // One for each quarter, since the question is about the coming months.
      items: (read, f) => { const projects = ofIt(standing(read(Project))); return projects.length ? [{ about: `share-of-hours-and-money-${quarterOf(f.today)}`, settled: { decides: { record: Budget.id } }, from: [[Project, projects], [People, read(People)], [Budget, budgetsNow(read(Budget), f)]] }] : []; },
      question: "Which work gets the hours and the money for the coming months, and why does it go first? Say by what day this has to be known, what should be finished because of it, and by when.",
      yes: () => ({ status: "decided" }),
    },
  },
}];

const TOOL = "tool-that-shows-the-figures", AS_NOW = "as-now", BY_HAND = "by-hand";
/** The name of the tool a person chose: the label of the way they named, or their own words. */
const toolIn = (d: Rec | undefined): string | undefined => {
  const answer = answerOf(d), ways = d?.value["candidates"];
  const way = Array.isArray(ways) ? ways.map((w: unknown): Rec => ({ id: "way", value: { w } })).find((w) => wordsAt(w, "w.id")[0] === answer) : undefined;
  return (way && wordsAt(way, "w.label")[0]) ?? answer;
};

export const figuresTool: readonly [Writing, How] = [specOf(writing, E8_2_5_9), {
  title: "Select, deploy, and operate IT performance analytics tools",
  parts: {
    [DecisionRecord.id]: {
      named: ["tool-that-shows-the-figures"],
      prompt: `Set out the ways to show the figures the business has agreed to watch. Start with an unused part of a tool it already pays for. Always add two ways with these ids: ${AS_NOW} for going on as before, and ${BY_HAND} for counting by hand. Say which measures each way can show, what it would cost, and what speaks against it. Where a price or a reading right is not known, say so. Do not choose a way.`,
      items: (read) => [{ about: TOOL, settled: { decides: { record: ChangeRequest.id } }, from: [[Metric, standing(read(Metric))], [Connection, standing(read(Connection))], [SpendRegister, standing(read(SpendRegister))]] }],
      question: "Which tool should show how IT is doing, and what settled it? You can also go on as before or count by hand.",
      yes: () => ({ status: "decided" }),
    },
    [ChangeRequest.id]: {
      named: ["bring-in-the-tool-that-shows-the-figures"],
      prompt: "Draft the change that brings the tool a person chose into use, or turns on the part that is already there. The title names the tool, so call it the chosen tool. Say which systems it reads and for which measures, the least it has to be allowed to see, what somebody can then act on, and how it is taken out again and its access closed.",
      items: (read, f) => {
        const d = decisionIn(f, DecisionRecord, TOOL), answer = answerOf(d), tool = toolIn(d);
        if (d !== undefined && (answer === undefined || [AS_NOW, BY_HAND].includes(answer))) return [];
        return [{ about: "bring-in-the-tool-that-shows-the-figures", settled: { type: "normal", ...(tool === undefined ? {} : { title: `Start to watch the systems with: ${tool}` }) }, from: [[Metric, standing(read(Metric))], [Connection, standing(read(Connection))]] }];
      },
      question: "How much harm could this tool do by what it reads, or by slowing what it watches?",
    },
  },
}];
