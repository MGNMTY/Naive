// What 8.1.4's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_1_4_1, E8_1_4_4, E8_1_4_5, E8_1_4_7, E8_1_4_9 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { every, inUse, isNeedOfIt, isWorkOnIt, letsIn, ownFirst, said, saysOr, stands } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

const systems = (read: Read): readonly Rec[] => read(ConfigurationItem).filter(inUse);
const needs = (read: Read): readonly Rec[] => read(Requirement).filter(isNeedOfIt);
/** The goal a link names, also where it names one of its measures. */
const goalOf = (x: string): string => x.split("/")[0]!;

const MOVE = "systems-move-for-", ROUND = "systems-ideas-", CASE = "work-for-";

export const moves: readonly [Writing, How] = [specOf(writing, E8_1_4_1), {
  title: "Develop IT transformation plans",
  parts: {
    [StrategicInitiative.id]: {
      named: ["systems-move-for-"],
      prompt: "Describe one large move from the systems the business has to the ones it needs, for the goal and the needs in the inputs. Say what is wrong today and what will be different after the move. Do not choose a product, set a price or give a date.",
      items: (read, f) => read(Goal).filter(stands).flatMap((g): readonly Item[] => {
        const behind = needs(read).filter((r) => letsIn(said(r, "derives_from[]"), g, every(f, Goal)));
        return behind.length ? [{ about: `${MOVE}${g.id}`, from: [[Goal, [g]], [Requirement, behind], [ConfigurationItem, systems(read)]] }] : [];
      }),
      question: "Who answers for this whole move, and what is the most the business is ready to put into it?",
    },
  },
}];

export const designs: readonly [Writing, How] = [specOf(writing, E8_1_4_5), {
  title: "Facilitate solution design activities",
  parts: {
    [DecisionRecord.id]: {
      named: ["design-for-"],
      prompt: "Lay out two to four designs that could meet the need in the inputs, with leaving things as they are always among them. Say what speaks for each, what it leaves unmet and which systems it has to work with, and name what is not known. Say which one you recommend, and do not answer the question. Whether it is built or bought is asked later.",
      items: (read) => needs(read).map((r) => {
        const goals = said(r, "derives_from[]").map(goalOf), moved = read(StrategicInitiative).filter((m) => stands(m) && said(m, "serves[]").some((x) => goals.includes(goalOf(x))));
        return { about: `design-for-${r.id}`, from: [[Requirement, [r]], [ConfigurationItem, systems(read)], [StrategicInitiative, moved]] };
      }),
      question: "Which designs should be on the table for this need, and what speaks for each? Leaving things as they are is always one of them.",
    },
  },
}];

/** Whether a question asks which design to pay for. It has its designs, it decides no other record, and it is not a round of ideas. */
const asksForMoney = (d: Rec): boolean => !d.id.startsWith(ROUND) && saysOr(d, "decides.record", Project.id);
/** The question is open, or this activity wrote its case and a person has answered it since. */
const cases = (read: Read, f: Facts): readonly Rec[] => read(DecisionRecord).filter((d) => asksForMoney(d) && (saysOr(d, "status", "open") || every(f, Project).some((p) => p.id === `${CASE}${d.id}`)));
const caseFor = (read: Read, d: Rec): Item["from"] | null => {
  const asked = said(d, "requirements[].id"), met = needs(read).filter((r) => !asked.length || asked.includes(r.id));
  const goals = met.flatMap((r) => read(Goal).filter((g) => stands(g) && letsIn(said(r, "derives_from[]"), g, read(Goal))));
  return met.length ? [[DecisionRecord, [d]], [Requirement, met], [Goal, [...new Set(goals)]], [SpendRegister, read(SpendRegister).filter(stands)]] : null;
};
/** The bills, needs and goals a reason of this case may point at. */
const grounds = (item: Item): readonly string[] => item.from.filter(([t]) => t.id !== DecisionRecord.id).flatMap(([, rs]) => rs.map((r) => r.id));
type Reason = { readonly claim?: unknown; readonly citations?: readonly { readonly ref?: unknown }[] };
const reasonsOf = (value: Rec["value"]): readonly Reason[] => (value["reasons"] ?? []) as readonly Reason[];
/** Whether a reason was given for this case: it points at one of its bills, needs or goals. */
const isOfCase = (x: Reason, item: Item): boolean => (x.citations ?? []).some((c) => grounds(item).includes(String(c.ref)));
/** Whether somebody else gave a reason: it points at nothing, or only at files. One of this activity's own always names a record, which may be gone by now. */
const isOfOthers = (x: Reason): boolean => (x.citations ?? []).every((c) => String(c.ref).includes("/"));
/** A reason has no id, so it is known by its place, and one that somebody else gave has to keep the place it has. */
const movesAReason = (draft: Rec["value"], item: Item): string | null => {
  const stood = item.from.filter(([t]) => t.id === DecisionRecord.id).flatMap(([, rs]) => rs).flatMap((d) => reasonsOf(d.value)), now = reasonsOf(draft);
  const n = stood.findIndex((x, i) => isOfOthers(x) && now[i]?.claim !== x.claim);
  return n < 0 ? null : `reason ${n + 1} was given by somebody else, so it stays in its place and says ${JSON.stringify(stood[n]!.claim)}`;
};
const casesOf = (read: Read, f: Facts, id: (_d: Rec) => string): readonly Item[] => cases(read, f).flatMap((d) => { const from = caseFor(read, d); return from ? [{ about: id(d), from }] : []; });

export const businessCases: readonly [Writing, How] = [specOf(writing, E8_1_4_7), {
  title: "Develop business cases",
  parts: {
    [Project.id]: {
      named: ["work-for-"],
      prompt: "Describe the piece of work the business is asked to pay for, for the design that is recommended in the question. Say what will be there at the end and which gains it brings, each with the unit it is counted in. Its kind is it, or process when hardly any system changes. Do not set the price, the size of a gain or who answers for it.",
      items: (read, f) => casesOf(read, f, (d) => `${CASE}${d.id}`),
      question: "What does this work cost to put in place, how large must each gain be for the money to be well spent, and who answers for those gains?",
    },
    [DecisionRecord.id]: {
      prompt: "Give the reasons a person needs before they decide about the money: how things stand today and what that costs, why they can't stay so, what speaks for spending it and what speaks against. Point each reason at the bill, need or goal it can be checked in. If nothing is paid today, say that every cost is new money. Where reasons stand already that point at none of these, repeat them first, word for word, in the same order and without what they point at. Do not answer the question.",
      items: (read, f) => casesOf(read, f, (d) => d.id),
      question: "Which design does the money go to, or is none of them worth it?",
      yes: () => ({ status: "decided" }),
      refuse: movesAReason,
      written: (r, item) => reasonsOf(r.value).some((x) => isOfCase(x, item)),
    },
  },
}];

/** The questions a project was put forward for: the one its id or its own link names, or all where it names none. */
const askedFor = (p: Rec, questions: readonly Rec[]): readonly Rec[] =>
  p.id.startsWith(CASE) || said(p, "decision").length ? questions.filter((d) => p.id === `${CASE}${d.id}` || said(p, "decision").includes(d.id)) : questions;

/** Whether a decided question ended in a yes to one of its designs and not in a no to all of them. */
const agreed = (d: Rec): boolean => asksForMoney(d) && !said(d, "answer").some((x) => /^(no|none|neither)\b/i.test(x));

export const roadmaps: readonly [Writing, How] = [specOf(writing, E8_1_4_9), {
  title: "Develop transformation roadmap",
  parts: {
    [StrategicInitiative.id]: {
      prompt: "Set out the stages of the move in the inputs, in the order they come. Name each stage by what will be true when it is reached, taken from what the projects deliver and the design that was chosen. An old system has to be replaced before its supplier stops fixing it. Where the move has stages already, keep them first and in their order, and change one only where the work behind it changed. Do not promise a stage that no project in the inputs works on.",
      items: (read, f) => ownFirst(read(StrategicInitiative).filter(stands), MOVE).flatMap((m): readonly Item[] => {
        const work = read(Project).filter((p) => isWorkOnIt(p) && letsIn(said(p, "portfolio"), m, every(f, StrategicInitiative)));
        const yes = read(DecisionRecord).filter(agreed), paid = work.filter((p) => askedFor(p, yes).length);
        const answers = yes.filter((d) => paid.some((p) => askedFor(p, yes).includes(d)));
        return paid.length ? [{ about: m.id, from: [[StrategicInitiative, [m]], [DecisionRecord, answers], [Project, paid], [ConfigurationItem, systems(read)]] }] : [];
      }),
      question: "On which day does the first piece of work begin, by which day is each stage reached, and when is the last old way of working over?",
      // One stage with a day says nothing about the others.
      said: (r) => ((r.value["milestones"] ?? []) as readonly { readonly status?: string; readonly due?: string }[]).every((x) => x.status !== "planned" || Boolean(x.due)),
    },
  },
}];

/** The quarter a round of ideas belongs to. */
const quarter = (day: string): string => `${day.slice(0, 4)}-q${Math.ceil(Number(day.slice(5, 7)) / 3)}`;

export const ideas: readonly [Writing, How] = [specOf(writing, E8_1_4_4), {
  title: "Identify and prioritize IT opportunities",
  parts: {
    [DecisionRecord.id]: {
      named: ["systems-ideas-"],
      prompt: "List the ideas for doing better with the systems the business has, so that a person can pick which to take up next. Each idea answers a need in the inputs or replaces a system whose supplier will soon stop fixing it. Say whom it helps, which goal it brings closer and how much work it looks like. Do not pick for them, and do not work out a design.",
      items: (read, f) => {
        const behind = needs(read);
        if (!behind.length) return [];
        // A round nobody has answered yet stays the round, so two never wait side by side.
        const waits = every(f, DecisionRecord).find((d) => d.id.startsWith(ROUND) && said(d, "status").includes("open"));
        const ending = systems(read).filter((c) => said(c, "support_ends").length);
        return [{ about: waits?.id ?? `${ROUND}${quarter(f.today)}`, from: [[Requirement, behind], [Goal, read(Goal).filter(stands)], [ConfigurationItem, ending]] }];
      },
    },
  },
}];
