// 13.4.1.9 "Assess cultural context". It does what ./writes.ts says of it. A habit is a value of the business, or, when it
// has none written, whether problems are raised early. Each is scored twice: as it is now, and as people would like it.

import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, asWhen, both, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Values } from "../../../../records/types/values.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";
import { assessCulturalContextRule } from "./13.4.1.9-assess-cultural-context/stale-process.ts";
import { agree, changeIsKnown, changes, type Force, forces, hasMeasure, holds, listIn, notRetired, people, roleName, roles, wordsIn } from "./the-change.ts";

export const prompts = {
  habitMeasure: {
    id: "habitMeasure",
    text: "People are about to score one habit from 1, never, to 5, always. Name the measure: the habit in a few words, and whether it is scored as it is now or as people would like it. Then write the question a score answers, in one plain sentence about how people work together. When the habit comes from a value of the business, use what the value means and what somebody who holds to it does.",
  },
  wordsAndDeeds: {
    id: "wordsAndDeeds",
    text: "People score these habits lower today than they would like them to be. For each, put what the business says it holds to beside what people see done, with both scores and how many people were asked. Then ask for the words or the deeds to be put right. When a value does not say what somebody who holds to it does, say that nothing tells people what it looks like on an ordinary day. When no values are given, say that none were written to compare with, and ask whether this is something the business holds to.",
  },
  habitsAndTheChange: {
    id: "habitsAndTheChange",
    text: "Say what these scores mean for this change. For each habit, say in plain words whether it helps the change or holds it back, and why, naming what the change alters and no person. A score for now of 3 or less means people seldom see the habit done. Say it comes from people. Give its strength today: a score of 1 or 5 is strong, 2 or 4 is medium, 3 is weak, unless the change plainly leans on the habit. Leave out anything that is on the list already.",
  },
} as const;

const PARTS = ["now", "wanted"] as const, HABIT = "habit-", WHOLE = "the whole business", PARTED = "where-words-and-deeds-part", HALF_A_YEAR = 183;
/** How many of the same role make a group of its own. A smaller one could trace a score to a person. */
const GROUP = 3;
type Value = { readonly name: string; readonly meaning: string; readonly behaviours?: readonly string[] };
type Habit = { readonly id: string; readonly value?: Value };
const slug = (words: string): string => words.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const habits = (f: Facts): readonly Habit[] => {
  const values = all(f, Values).flatMap((r) => listIn<Value>(r, "values"));
  return values.length ? values.map((value) => ({ id: `${HABIT}${slug(value.name)}`, value })) : [{ id: `${HABIT}problems-are-raised-early` }];
};
const measureIds = (f: Facts): readonly string[] => habits(f).flatMap((h) => PARTS.map((part) => `${h.id}-${part}`));
const shown = (h: Habit) => h.value ?? { name: "Problems are raised early", meaning: "People say so when something is going wrong" };

/** Who is scored together: everybody, and each role that three or more people hold. A digital worker is asked nothing. */
const groups = (f: Facts): readonly { readonly name: string; readonly count: number }[] => {
  const held = [...new Set(people(f).map((p) => p.role))].map((role) => ({ role, count: people(f).filter((p) => p.role === role).length })).filter((g) => g.count >= GROUP);
  return [{ name: WHOLE, count: people(f).length }, ...held.map((g) => { const r = roles(f).find((x) => x.id === g.role && x.occupant === "person"); return { name: r ? roleName(r) : g.role, count: g.count }; })];
};
const placeIn = (group: string): string => (group === WHOLE ? "whole-business" : slug(group));
/** The last score of a habit for the whole business, or none. */
const score = (f: Facts, h: Habit, part: (typeof PARTS)[number]): number | undefined => {
  const last = all(f, MetricReading).filter((r) => r.value["metric"] === `${h.id}-${part}` && r.value["entity"] === WHOLE).toSorted((a, b) => (wordsIn(a, "as_of") < wordsIn(b, "as_of") ? -1 : 1)).at(-1)?.value["value"];
  return typeof last === "number" ? last : undefined;
};
const scores = (f: Facts) => habits(f).flatMap((h) => { const now = score(f, h, "now"), wanted = score(f, h, "wanted"); return now === undefined || wanted === undefined ? [] : [{ ...shown(h), now, wanted }]; });
/** The processes that were dropped, or that nobody has read again for half a year. */
const leftAlone = (f: Facts): readonly Rec[] => {
  const since = new Date(Date.parse(`${f.today}T00:00:00Z`) - HALF_A_YEAR * 86400000).toISOString().slice(0, 10);
  return all(f, Process).filter((r) => r.value["status"] === "retired" || wordsIn(r, "last_reviewed") < since);
};

export const assessCulture = activity({
  title: "Assess cultural context",
  entry: both(
    holds([People], "more than one person", (f) => people(f).length > 1),
    changeIsKnown,
    holds([Process], "a process that was dropped, or that nobody has read again for half a year", (f) => leftAlone(f).length > 0),
    notRetired("one of the habits", measureIds, [Values]),
  ),
  exit: leftBehind("people scored how they work together and how they would like to, and the change says what that means for it", [
    { record: MetricReading, which: (r) => r.id.startsWith(HABIT), fields: ["id", "metric", "as_of", "value", "count", "entity", "source"] },
    { record: Metric, which: (r) => r.id.startsWith(HABIT), fields: ["id", "name", "information_need", "kind", "attribute", "unit", "frequency"], unless: "the measures are there already" },
    { record: Request, which: requestsFor(Values, PARTED), fields: RAISED, unless: "people see done what they would like to see" },
    { record: OrganizationalChange, which: (r, f) => changes(f).includes(r), fields: ["forces"] },
  ], [TeamPlan, Values]),
  when: [asWhen(assessCulturalContextRule)],
  tasks: {
    "13.4.1.9.N1": task.worker.generate({
      title: "Define the measures of each habit", act: create(Metric, "id", { ids: [HABIT] }), reads: [People], mayRead: [Values, Metric], prompt: prompts.habitMeasure, fills: ["name", "information_need"],
      each: (f) => habits(f).flatMap((h) => PARTS.filter((part) => !hasMeasure(f, `${h.id}-${part}`)).map((part) => {
        const id = `${h.id}-${part}`;
        return { about: id, inputs: { habit: shown(h), scored: part === "now" ? "as it is now" : "as people would like it" }, fixed: { id, kind: "base", attribute: "how often people see it done, or how often they would like to", unit: "points from 1 to 5", frequency: "yearly" } };
      })),
    }),
    "13.4.1.9.N2": leaving(task.code.compute({
      title: "Prepare a score for each habit and group", act: create(MetricReading, "id", { ids: [HABIT] }), reads: [People], mayRead: [Values, TeamPlan],
      compute: (f) => measureIds(f).flatMap((metric) => groups(f).map((g) => { const id = `${metric}-${placeIn(g.name)}-${f.today}`; return { id, value: { id, metric, as_of: f.today, count: g.count, entity: g.name, source: "the scores people gave that day" } }; })),
    }), ["value"]),
    "13.4.1.9.N3": task.person({
      title: "Give the scores", act: create(MetricReading, "id", { ids: [HABIT] }), reads: [People], mayRead: [Metric],
      only: stillToSay([HABIT], ["value"]), asks: { id: "habitScores", text: "Ask everybody to answer alone, and give the average. From 1, never, to 5, always: how true is this of us today, and how true would you like it to be?" },
      fill: ["value"], confirm: (_r, f) => ({ as_of: f.today }), shows: (r, f) => `${wordsIn(all(f, Metric).find((m) => m.id === r.value["metric"]), "name")}, for ${wordsIn(r, "entity")}`,
    }),
    "13.4.1.9.N4": request({
      title: "Ask about the habits where words and deeds part", from: "13.4.1.9", wants: Values, subject: PARTED, reads: [People, MetricReading], mayRead: [Values], prompt: prompts.wordsAndDeeds,
      due: (f) => {
        const apart = scores(f).filter((s) => s.now < s.wanted), written = all(f, Values);
        return apart.length ? [{ inputs: { habits: apart, from_values: written.length > 0, asked: people(f).length, roles: people(f).map((p) => p.role) }, basis: [...basisOf(Values, written), ...basisOf(People, all(f, People))] }] : [];
      },
    }),
    "13.4.1.9.N5": task.worker.generate({
      title: "Say which habits help the change and which hold it back", act: modify(OrganizationalChange, ["forces"]), reads: [OrganizationalChange, MetricReading], mayRead: [Values], prompt: prompts.habitsAndTheChange, fills: ["forces"],
      each: (f) => (scores(f).length ? changes(f).map((c) => ({ about: c.id, inputs: { alters: listIn(c, "covers"), habits: scores(f), on_the_list: forces(c).map((x) => x.what) }, fixed: { id: c.id } })) : []),
      // What others wrote for and against the change stays, and one that is written again takes its own place.
      finish: (d, f) => {
        const mine = listIn<Force>(d, "forces");
        return { ...d, value: { ...d.value, forces: [...forces(changes(f).find((c) => c.id === d.id)).filter((x) => !mine.some((m) => m.what === x.what)), ...mine] } };
      },
    }),
    "13.4.1.9.N6": agree(modify(OrganizationalChange, ["forces"]), "habitsAreRight", "Agree to which habits help and which hold back", "what helps this change and what holds it back"),
  },
});
