// What 8.2.1's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import type { How } from "../../as-specified.ts";
import { E8_2_1_3, E8_2_1_4, E8_2_1_6 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { all, answerOf, decisionIn, fileOf, has, linesOf, metricId, readsOtherwise, restingOn, standing, state, updatedSince, wordsAt } from "../picks.ts";
import { writing } from "./what-it-writes.ts";

const STRATEGY = "digital-strategy";
/** The strategy that holds, or the next one once a person has withdrawn the last. */
const strategyNow = (f: Facts): string => {
  const gone = all(f, DecisionRecord).filter((d) => (d.id === STRATEGY || d.id.startsWith(`${STRATEGY}-`)) && state(d) === "withdrawn").length;
  return gone ? `${STRATEGY}-${gone + 1}` : STRATEGY;
};
/** The work the founder put first, by its name in the answer. What follows the words "left out" is not chosen, and an answer that names no work narrows nothing. */
const chosen = (d: Rec | undefined, work: readonly Rec[]): readonly Rec[] => {
  const first = (answerOf(d) ?? "").split(/left out/i)[0]!.toLowerCase(), said = work.filter((p) => wordsAt(p, "name").some((n) => first.includes(n.toLowerCase())));
  return said.length ? said : work;
};

export const digitalStrategy: readonly [Writing, How] = [specOf(writing, E8_2_1_3), {
  title: "Define and communicate digital transformation strategy",
  parts: {
    [DecisionRecord.id]: {
      named: ["digital-strategy"],
      prompt: "The founder has to choose which kinds of work move to software and agents first. Set out the question and the areas that could go first, each named as the business names the work. Do not choose for them.",
      items: (read, f) => [{ about: strategyNow(f), settled: { decides: { record: StrategicInitiative.id } }, from: [[Goal, standing(read(Goal))], [Process, standing(read(Process))], [Constraints, read(Constraints)]] }],
      question: "Which kinds of work should move to software and agents first, in what order, and why? Name them as they are listed. Put what stays as it is after the words \"left out\".",
      yes: () => ({ status: "decided" }),
    },
    [StrategicInitiative.id]: {
      named: ["digital-"],
      prompt: "Plan the change of one kind of work to a new way of doing it, by software or by agents. Say which work it is and what it moves to, and which goals it helps. Do not plan a move from an old system to a new one. Where the work itself was taken back, let the name say so.",
      items: (read, f) => {
        const d = decisionIn(f, DecisionRecord, strategyNow(f)), goals = standing(read(Goal));
        // Until the founder has answered there is no area to plan.
        if (d !== undefined && answerOf(d) === undefined) return [];
        // Work that was taken back is planned no more, and a plan for it that stands has to say so.
        const work = read(Process).filter((p) => standing([p]).length > 0 || all(f, StrategicInitiative).some((i) => i.id === `digital-${p.id}`));
        return read(Process).length ? chosen(d, work).map((p) => ({ about: `digital-${p.id}`, from: [[Process, [p]], [Goal, goals]] })) : [{ about: "digital-first-area", from: [[Goal, goals]] }];
      },
      question: "Who answers for this change, what will be true at the end of each stage, and by what day?",
    },
  },
}];

/** The goals a piece of work says it is for. */
const servedBy = (s: Rec, goals: readonly Rec[]): readonly Rec[] => goals.filter((g) => wordsAt(s, "serves").includes(g.id));

export const alignment: readonly [Writing, How] = [specOf(writing, E8_2_1_4), {
  title: "Develop IT strategic alignment",
  parts: {
    [StrategicInitiative.id]: {
      prompt: "For each stage of this piece of work, name the record that will show, before the end, that the work helps its goal. Choose it from what the goal is measured by.",
      items: (read) => standing(read(StrategicInitiative)).flatMap((s) => { const goals = servedBy(s, standing(read(Goal))); return goals.length ? [{ about: s.id, from: [[StrategicInitiative, [s]], [Goal, goals]] as const }] : []; }),
      // One stage with its proof does not make the others proven.
      written: (s) => linesOf(s, "milestones").every((m) => has(m, "evidence_route")),
      question: "What will this work change so that its goal gets easier to reach? Use words the goal's owner agrees with.",
    },
  },
}];

/** Which goals a piece of work is for, in words that the question about it keeps. */
const goalsNow = (s: Rec): string => `When this was asked, the work was for: ${wordsAt(s, "serves").join(", ")}.`;
const STOP = /^\s*stop\b/i;
/** Whether the work shows what the person chose for it: it was dropped, or it is for other goals than it was. */
const shows = (s: Rec, d: Rec | undefined): boolean => STOP.test(answerOf(d) ?? "") ? state(s) === "dropped" : readsOtherwise(d, goalsNow(s));
const questionOn = (s: Rec): string => `still-worth-doing-${s.id}`;
/** Work that missed a stage, or whose goal is gone, and work that was already asked about. */
const comeApart = (f: Facts): readonly Rec[] => {
  const goals = new Set(standing(all(f, Goal)).map((g) => g.id));
  return all(f, StrategicInitiative).filter((s) => decisionIn(f, DecisionRecord, questionOn(s)) !== undefined
    || (standing([s]).length > 0 && has(s, "owner") && has(s, "milestones[].status") && (wordsAt(s, "milestones[].status").includes("missed") || wordsAt(s, "serves").some((g) => !goals.has(g)))));
};
/** The readings of what these goals are measured by, or all of them where the goals name no measure. */
const readingsOf = (goals: readonly Rec[], readings: readonly Rec[]): readonly Rec[] => {
  const metrics = goals.flatMap((g) => wordsAt(g, "measures[].id").flatMap((m) => [m, metricId(g.id, m)]));
  return metrics.length ? readings.filter((r) => wordsAt(r, "metric").some((m) => metrics.includes(m))) : readings;
};

export const stillAligned: readonly [Writing, How] = [specOf(writing, E8_2_1_6), {
  title: "Maintain IT strategic alignment",
  parts: {
    [DecisionRecord.id]: {
      named: ["still-worth-doing-"],
      prompt: "A piece of IT work has come apart from the goal it was planned for. Ask whether to go on with it, and say what happened: the stages it missed, what became of the goal and which way its figure is going. Give the four ways open in this order: leave it as it is, point it at another goal, change the work, stop it. Do not choose one.",
      items: (read, f) => comeApart(f).map((s) => {
        // A goal that still stands does not call for this work, and the reasons need to say so, so every goal it names is shown.
        const goals = servedBy(s, all(f, Goal));
        // The note keeps what the work was for on the day it was asked, also when the question is put again.
        const asked = decisionIn(f, DecisionRecord, questionOn(s)), note = (asked && wordsAt(asked, "note")[0]) ?? goalsNow(s);
        return { about: questionOn(s), settled: { note, decides: { record: StrategicInitiative.id, path: fileOf(StrategicInitiative, s.id) } }, from: [[StrategicInitiative, [s]], [Goal, goals], [MetricReading, readingsOf(goals, read(MetricReading)).filter((r) => has(r, "as_of") && has(r, "value"))]] };
      }),
      question: "What becomes of this work? Begin your answer with one of these: leave, another goal, change, stop. For another goal, say which one.",
      yes: () => ({ status: "decided" }),
    },
    [StrategicInitiative.id]: {
      prompt: "A person decided what becomes of this piece of work. Change nothing but what they decided.",
      items: (_, f) => comeApart(f).flatMap((s) => {
        const d = decisionIn(f, DecisionRecord, questionOn(s)), answer = answerOf(d);
        if (d === undefined || answer === undefined || /^\s*(leave|change)\b/i.test(answer)) return [];
        // Work that was pointed at another goal goes on in the state it had, so it is not asked about again once it names that goal.
        if (!STOP.test(answer) && ["serves", "status", "milestones[].status"].every((p) => has(s, p)) && shows(s, d) && updatedSince(s, d)) return [];
        return [{ about: s.id, from: [[StrategicInitiative, [s]], [Goal, standing(all(f, Goal))], [DecisionRecord, [d]]] as const }];
      }),
      // The work names goals and a day before anybody chose, so neither says that the choice was carried out.
      written: (s, item) => restingOn(item, DecisionRecord).every((d) => updatedSince(s, d)),
      said: (s, item) => restingOn(item, DecisionRecord).every((d) => shows(s, d)),
      question: "Which goals is this work for from now on? Leave them as they are if the work stops. If it goes on, name at least one other goal.",
      yes: (s, f) => ({ status: STOP.test(answerOf(decisionIn(f, DecisionRecord, questionOn(s))) ?? "") ? "dropped" : state(s) ?? "active" }),
    },
  },
}];
