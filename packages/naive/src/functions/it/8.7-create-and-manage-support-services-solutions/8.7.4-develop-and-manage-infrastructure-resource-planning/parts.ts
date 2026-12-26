// What 8.7.4's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { addDays } from "../../../../platform/clock.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import type { How, Item } from "../../as-specified.ts";
import { E8_7_4_1, E8_7_4_3, E8_7_4_4, E8_7_4_5 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { goes } from "../../8.5-develop-and-manage-services-solutions/8.5.2-manage-service-solution-lifecycle-planning/parts.ts";
import { groupedBy, inUse, lastDayOf, linesOf, linked, lookedBackOn, stands, wordsAt } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

/** What the systems run on has three parts, each with a direction of its own, and the sorts of system that belong to each. */
const PARTS = { hosting: ["application", "environment", "data-store", "domain", "account"], network: ["network"], devices: ["device"] } as const;
const directionFor = (part: string): string => `direction-for-${part}`;

export const directions: readonly [Writing, How] = [specOf(writing, E8_7_4_1), {
  title: "Develop IT service delivery strategy",
  parts: {
    [DecisionRecord.id]: {
      named: ["direction-for-"],
      prompt: "The record's id names one part of what the systems run on: hosting, the network or the devices people work with. Set out the directions the business could take for that one part, with staying as things are among them where the inputs show something in use. Hold each against the goals, what the product needs and how long the work may stand still. Do not choose one.",
      items: (read) => {
        // A goal nobody has agreed to is no ground for a choice that is costly to turn around.
        const goals = read(Goal).filter((g) => g.value["status"] === "active"), systems = read(ConfigurationItem).filter(inUse);
        return goals.length ? Object.entries(PARTS).map(([part, kinds]) => ({
          about: directionFor(part), settled: { decides: { record: ConfigurationItem.id } },
          from: [[Goal, goals], [Product, read(Product).filter(stands)], [ConfigurationItem, systems.filter((s) => (kinds as readonly unknown[]).includes(s.value["kind"]))], [ContinuityPlan, read(ContinuityPlan).filter(stands)]],
        })) : [];
      },
      question: "Which way do we go with this, for the years ahead? Would it mean moving everything again if we turned back, and what should be true in a year if we chose well?",
      yes: (r, f) => ({ status: "decided", ...lookedBackOn(r, addDays(f.today.slice(0, 10), 365)) }),
    },
  },
}];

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
      named: ["use-of-"],
      prompt: "This system can carry only so much. Name the measure that shows how close its use comes to that limit. Do not set the level at which somebody acts, because a person does that.",
      // A system whose limit nobody has looked up gets its measure once the limit is known.
      items: (read) => read(ConfigurationItem).filter(inUse).flatMap((s): readonly Item[] => {
        const limit = limitOf(s);
        return limit === null ? [] : [{ about: `use-of-${s.id}`, settled: { kind: "indicator", unit: limit.unit, target: { value: limit.value, direction: "down" } }, from: [[ConfigurationItem, [s]], [Forecast, read(Forecast).filter(stands)]] }];
      }),
      question: "How often should somebody look at how full this is? At what level should you act, at what level is it as good as full, and what would you do then?",
    },
    [Requirement.id]: {
      named: ["carry-"],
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

/** What software runs on: devices, servers, networks and hosting accounts. The programs on them, with their parts and their data, are kept up elsewhere. */
const UNDER_THE_SOFTWARE: readonly unknown[] = ["device", "environment", "network", "account"];
/** How far ahead a replacement is planned, and how far while nobody has said which way the business goes. */
const A_YEAR = 365, CANT_WAIT = 90;
/** How long a device is taken to last where nobody has said. */
const USUAL_LIFE_MONTHS = 60;
/** The day a device is past its working life. */
const wornOutOn = (asset: Rec): string | null => {
  const [bought] = wordsAt(asset, "acquired"), life = asset.value["useful_life_months"];
  return bought === undefined ? null : addDays(bought.slice(0, 10), Math.round((typeof life === "number" ? life : USUAL_LIFE_MONTHS) * 30.44));
};
const CARRY = "carry-", REPLACE = "replace-";
/** Whether a load ahead that no system can carry (8.7.4.3 writes them) is of the kind this system carries. */
const outgrows = (need: Rec, system: Rec): boolean => { const limit = limitOf(system); return need.id.startsWith(CARRY) && limit !== null && countsTheSame(need.id.slice(CARRY.length), limit.unit); };
const draftOf = (f: Facts, id: string): Rec | undefined => f.records.get(placeOf(ChangeRequest))?.find((c) => c.id === id);

export const replacements: readonly [Writing, How] = [specOf(writing, E8_7_4_4), {
  title: "Plan IT infrastructure change",
  parts: {
    [ChangeRequest.id]: {
      named: ["replace-"],
      // What comes in its place is for a person to say, and a request that does not say it asks for nothing.
      first: true,
      prompt: "The system in the inputs is due to be replaced, upgraded or moved. Say which, and give the reason: its maker stops fixing it, it is past its working life, or it can't carry the growth ahead. Give the days and figures the inputs give and no others. Where the inputs no longer show any such reason, or the system is no longer in use, say that the reason is gone and the request can be cancelled. Do not say what comes in its place.",
      items: (read, f) => {
        const today = f.today.slice(0, 10), systems = read(ConfigurationItem), assets = read(FixedAsset), needs = read(Requirement).filter((n) => stands(n) && linked(wordsAt(n, "constrains"), ["it"]));
        const settling = read(DecisionRecord).filter((d) => stands(d) && wordsAt(d, "decides.record").includes(ConfigurationItem.id));
        const itemFor = (id: string): Item => {
          const system = systems.filter((s) => s.id === id), kind = system[0]?.value["kind"];
          const [part] = Object.entries(PARTS).find(([, kinds]) => (kinds as readonly unknown[]).includes(kind)) ?? [];
          const others = [...Object.keys(PARTS).filter((p) => p !== part).map(directionFor), ...systems.filter((s) => s.id !== id).map((s) => `future-of-system-${s.id}`)];
          return {
            about: `${REPLACE}${id}`, settled: { type: "normal", configuration_items: [id], services: system.flatMap((s) => wordsAt(s, "services")) },
            from: [[ConfigurationItem, system], [Requirement, needs.filter((n) => !n.id.startsWith(CARRY) || system.some((s) => outgrows(n, s)))],
              [FixedAsset, assets.filter((a) => system.some((s) => s.value["fixed_asset"] === a.id))], [DecisionRecord, settling.filter((d) => !others.includes(d.id))]],
          };
        };
        const due = systems.filter((s) => {
          if (!inUse(s) || !UNDER_THE_SOFTWARE.includes(s.value["kind"]) || wordsAt(s, "planned_retirement.on").length) return false;
          const rests = itemFor(s.id).from.flatMap(([r, rs]) => r.id === DecisionRecord.id ? rs : []);
          // Somebody has said that it stays.
          if (rests.some((d) => d.id === `future-of-system-${s.id}` && wordsAt(d, "answer").length > 0 && !goes(d))) return false;
          // While the direction is still open, only what can't wait for it is planned.
          const by = addDays(today, rests.some((d) => d.id.startsWith(directionFor("")) && !wordsAt(d, "answer").length) ? CANT_WAIT : A_YEAR);
          const ends = [...wordsAt(s, "support_ends"), ...assets.filter((a) => stands(a) && s.value["fixed_asset"] === a.id).flatMap((a) => wornOutOn(a) ?? [])];
          return ends.some((d) => d <= by) || needs.some((n) => outgrows(n, s));
        }).map((s) => s.id);
        // A request that has left the draft is in somebody's hands, so it is not written again.
        const drafts = (f.records.get(placeOf(ChangeRequest)) ?? []).filter((c) => c.id.startsWith(REPLACE) && c.value["status"] === "draft").map((c) => c.id.slice(REPLACE.length));
        return [...new Set([...due.filter((id) => (draftOf(f, `${REPLACE}${id}`)?.value["status"] ?? "draft") === "draft"), ...drafts])].map(itemFor);
      },
      none: "nothing the software runs on has to be replaced within a year",
      question: "This has to be replaced, upgraded or moved. Which of the three is it, and what comes in its place? What is the first day it could be done, and by which day must it be done? Say no if it stays as it is.",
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
      named: ["licenses-for-"],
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
