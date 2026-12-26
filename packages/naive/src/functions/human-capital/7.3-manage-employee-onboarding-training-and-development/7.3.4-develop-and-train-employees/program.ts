// human-capital 7.3.4 "Develop and train employees". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_3_4 } from "./element.ts";
import { activity, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { E7_1_1, E7_3_4_1, E7_3_4_7 } from "../../handles.ts";
import { asksTheFounder } from "../../asks.ts";
import { goalInForce, planInForce, trainingFinished } from "../../good-enough.ts";
import { helps, needs, writesOneRecord } from "../../writes-one-record.ts";

export const program = process(e7_3_4, {
  title: "Develop and train employees",
  activities: {
    "7.3.4.1": writesOneRecord<TrainingPlan>(E7_3_4_1, {
      title: "Align organizational development needs to employees", writes: TrainingPlan, named: "development-needs",
      from: [needs(Goal, goalInForce), needs(Skill, { says: "a skill in use, with the roles that need it", good: (s) => s.status === "active" && (s.needed_by ?? []).length > 0 }), helps(People)],
      settled: () => ({ id: "development-needs", name: "What the people here need to learn", status: "draft" }),
      worded: { fields: ["needs"], told: "Say what the people here need to learn so that the business can reach its goals. In `needs`, write one entry for each skill that a goal depends on and that a role needs, where the records do not show that somebody in that role holds it at the level the role needs. Each entry has an `id` of lower-case words joined by hyphens, the skill's id in `competency`, and in `good_when` what somebody does on the real task once the gap is closed, naming the skill and the role as the records do. Give the `level` where the skill says which one the role needs, and the goal's id in `blocks`. Give `people` only where the people shown hold the role, by their ids. Where every skill is held already, write the one the goals lean on most, and say in `good_when` that it has to be kept up. Leave out courses, costs, dates and which gap comes first, which are decided later. Invent no skill, level or person." },
      open: (p) => p.status === undefined || p.status === "draft",
    }),
    "7.3.4.2": activity({
      title: "Define employee competencies and skills",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.4.3": activity({
      title: "Align learning programs with competencies and skills",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.4.4": activity({
      title: "Establish training needs by analysis of required and available skills",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.4.5": activity({
      title: "Develop, conduct, and manage employee and/or management training programs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.4.6": activity({
      title: "Manage examinations and certifications",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "7.3.4.6.1": task.hole("Liaise with external certification authorities", "not written yet"),
        "7.3.4.6.2": task.hole("Administer certification tests", "not written yet"),
        "7.3.4.6.3": task.hole("Appraise experience qualifications", "not written yet"),
        "7.3.4.6.4": task.hole("Administer certificate issue and maintenance", "not written yet"),
      },
    }),
    "7.3.4.7": asksTheFounder(E7_3_4_7, {
      title: "Monitor and evaluate learning programs", id: "people-learning-review", question: "Which training should go on, change or stop?",
      from: [needs(TrainingPlan, planInForce), needs(TrainingRecord, trainingFinished)],
      told: "Draft the choices for the training the business gives. Hold the trainings somebody finished against the training plans in force: which need of a plan each one answers, and what its result or evidence shows. Each option names one or more trainings or plans by their titles, says whether they go on, change or stop, and says what in the records speaks for it. Where a training has no result or evidence, say that nothing shows yet whether it helped. Give a cost or hours only where the records hold them. Name no person, and give nobody's score.",
    }),
  },
  triggers: [{ kind: "request" }, changed(Goal, ["statement", "status"]), changed(Skill, ["name", "status", "needed_by"]), changed(People, ["people"]), changed(TrainingPlan, ["name", "status"]), changed(TrainingRecord, ["title", "verb"])],
  requires: { meetings: [E7_1_1] },
});
