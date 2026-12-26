// human-capital 7.3.1 "Manage employee onboarding". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_3_1 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { E7_1_1, E7_3_1_3 } from "../../handles.ts";
import { planInForce, trainingFinished } from "../../good-enough.ts";
import { helps, needs, writesOneRecord } from "../../writes-one-record.ts";

export const program = process(e7_3_1, {
  title: "Manage employee onboarding",
  activities: {
    "7.3.1.1": activity({
      title: "Develop employee onboarding program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.1.2": activity({
      title: "Implement employee onboarding program",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.1.3": writesOneRecord<Meeting>(E7_3_1_3, {
      title: "Monitor and update employee onboarding program", writes: Meeting, named: "check-in-",
      from: [needs(People), needs(TrainingRecord, trainingFinished), helps(TrainingPlan, planInForce)],
      settled: (g) => {
        const [training] = g.of(TrainingRecord);
        return {
          id: `check-in-${training?.id}`, title: "How the start went", goal: "Hear from somebody new what helped in their first weeks and what was missing",
          outcome_expected: ["What to keep and what to change for the next person who starts"], called_by: "human-capital-agent",
          attendees: training ? [{ id: training.value.person, kind: "person" }] : [], status: "planned",
        };
      },
      renews: ["attendees"],
      worded: { fields: ["agenda"], told: "Write the agenda of a short talk with somebody new who finished a training. The meeting is named `check-in-` and then the id of that training: use that one training and the person it names, and leave the other trainings out. In `agenda`, write three to five items, each with an `id` of lower-case words joined by hyphens, a `title` that is one open question to that person, and the `status` \"pending\". Ask what in that training helped in the work of their role, what was missing in their first weeks, and what they would change for the next person who starts. Name the training and the role as the records do. Where a training plan is shown, ask about what it set out to teach and whether that came in time. Ask nothing about health, family or any other private matter, and nothing that grades the person. Write no answer, and put no other field on an item." },
      open: (m) => m.status === "planned",
    }),
  },
  triggers: [{ kind: "request" }, changed(People, ["people"]), changed(TrainingRecord, ["title", "verb", "person"]), changed(TrainingPlan, ["name", "status"])],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord, People],
});
