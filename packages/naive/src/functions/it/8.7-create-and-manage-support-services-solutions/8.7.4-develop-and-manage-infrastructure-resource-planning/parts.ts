// What 8.7.4's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import type { How, Item } from "../../as-specified.ts";
import { E8_7_4_3, E8_7_4_5 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { groupedBy, inUse, lastDayOf, linesOf, stands, wordsAt } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

/** The most a system can carry, once somebody has looked it up. */
const limitOf = (system: Rec): { readonly value: number; readonly unit: string } | null => {
  const limit = system.value["capacity_limit"] as { readonly value?: unknown; readonly unit?: unknown } | undefined;
  return typeof limit?.value === "number" && typeof limit.unit === "string" && limit.unit !== "" ? { value: limit.value, unit: limit.unit } : null;
};
const plain = (words: string): string => words.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** Whether a forecast counts the same thing as a limit: one of the two names the other in its own words. */
const countsTheSame = (measure: string, unit: string): boolean => {
  const [m, u] = [plain(measure), plain(unit)];
  return m !== "" && u !== "" && (` ${m} `.includes(` ${u} `) || ` ${u} `.includes(` ${m} `));
};
/** The loads ahead that go past every system that carries that kind of load, each with the forecasts and systems it was read from. */
const tooMuch = (forecasts: readonly Rec[], systems: readonly Rec[]): readonly { readonly measure: string; readonly forecasts: readonly Rec[]; readonly systems: readonly Rec[] }[] => {
  const found = new Map<string, { readonly forecasts: readonly Rec[]; readonly systems: readonly Rec[] }>();
  for (const f of forecasts) for (const line of linesOf(f, "lines")) {
    const { measure, quantity } = line;
    if (typeof measure !== "string" || typeof quantity !== "number") continue;
    const carriers = systems.filter((s) => { const limit = limitOf(s); return limit !== null && countsTheSame(measure, limit.unit); });
    if (!carriers.length || carriers.some((s) => limitOf(s)!.value >= quantity)) continue;
    const id = plain(measure).replaceAll(" ", "-"), was = found.get(id);
    found.set(id, { forecasts: [...new Set([...(was?.forecasts ?? []), f])], systems: carriers });
  }
  return [...found].map(([measure, x]) => ({ measure, ...x }));
};

export const limits: readonly [Writing, How] = [specOf(writing, E8_7_4_3), {
  title: "Determine ongoing IT infrastructure capabilities",
  parts: {
    [Metric.id]: {
      prompt: "This system can carry only so much. Name the measure that shows how close its use comes to that limit. Do not set the level at which somebody acts, because a person does that.",
      // A system whose limit nobody has looked up gets its measure once the limit is known.
      items: (read) => read(ConfigurationItem).filter(inUse).flatMap((s): readonly Item[] => {
        const limit = limitOf(s);
        return limit === null ? [] : [{ about: `use-of-${s.id}`, settled: { kind: "indicator", unit: limit.unit, target: { value: limit.value, direction: "down" } }, from: [[ConfigurationItem, [s]], [Forecast, read(Forecast).filter(stands)]] }];
      }),
      question: "How often should somebody look at how full this is? At what level should you act, at what level is it as good as full, and what would you do then?",
    },
    [Requirement.id]: {
      prompt: "The forecast asks for more than any system in use can carry. Write down how much the systems must be able to carry, with the figure and the month it is needed. Do not say how to get there.",
      // With no goal on record nobody has said what is to grow, so no load ahead is a need yet.
      items: (read) => {
        const goals = read(Goal).filter(stands);
        return goals.length ? tooMuch(read(Forecast).filter(stands), read(ConfigurationItem).filter(inUse)).map((x) => ({ about: `carry-${x.measure}`, from: [[Forecast, x.forecasts], [ConfigurationItem, x.systems], [Goal, goals]] })) : [];
      },
      question: "Your systems can't carry what is coming. Who answers for getting this done, and at what stage of the business does it have to be there?",
    },
  },
}];

/** The budget the licenses are counted for: the one that starts last, and of those the plan the founder works to. */
const budgetOf = (budgets: readonly Rec[]): Rec | undefined => budgets.toSorted((x, y) => String(y.value["start"]).localeCompare(String(x.value["start"])) || Number(y.value["scenario"] === "base") - Number(x.value["scenario"] === "base"))[0];
/** The last count of each measure that was really read, leaving out what was only planned or expected. */
const lastRead = (readings: readonly Rec[]): readonly Rec[] => groupedBy(readings.filter((r) => ["actual", undefined].includes(r.value["scenario"] as string | undefined)), (r) => JSON.stringify([r.value["metric"], r.value["entity"]]))
  .map(([, rs]) => rs.toSorted((x, y) => String(y.value["as_of"]).localeCompare(String(x.value["as_of"])))[0]!);

export const licenses: readonly [Writing, How] = [specOf(writing, E8_7_4_5), {
  title: "Plan and budget IT license usage volumes",
  parts: {
    [Forecast.id]: {
      prompt: "Lay out one line for each software license in each month of the budget year. Take only the charges that are for software. Write down who is expected to join and how use is taken to grow, and mark each as an assumption. Do not fill in how many are needed.",
      items: (read) => {
        const budget = budgetOf(read(Budget));
        if (budget === undefined) return [];
        const [start, end] = [wordsAt(budget, "start")[0], wordsAt(budget, "end")[0]];
        return [{
          about: `licenses-for-${budget.id}`,
          settled: { kind: "demand", granularity: "month", scenario: budget.value["scenario"], ...(start ? { period_start: `${start}-01` } : {}), ...(end ? { period_end: lastDayOf(end) } : {}) },
          from: [[Budget, [budget]], [SpendRegister, read(SpendRegister).filter(stands)], [TeamPlan, read(TeamPlan)], [MetricReading, lastRead(read(MetricReading))]],
        }];
      },
      question: "How many of each license will you need in each month, counting the people and agents who are still to join? Who answers for this count?",
      yes: () => ({ status: "approved" }),
    },
    [Budget.id]: {
      prompt: "Ask for the software line of this budget to follow the licenses: for each month, what falls due then and where each price comes from. Mark a price as an assumption where no charge on record shows it. Do not ask for any other line to change.",
      items: (read) => { const budget = budgetOf(read(Budget)); return budget === undefined ? [] : [{ about: `licenses-in-${budget.id}`, from: [[Budget, [budget]], [SpendRegister, read(SpendRegister).filter(stands)], [TeamPlan, read(TeamPlan)]] }]; },
    },
  },
}];
