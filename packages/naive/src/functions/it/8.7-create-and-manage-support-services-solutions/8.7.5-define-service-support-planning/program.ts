// it 8.7.5 "Define service support planning". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_5 } from "./element.ts";
import { supportLearningRule } from "./8.7.5.4-maintain-service-support-learning/any-case-since-last-run.ts";
import { externalProvidersRule } from "./8.7.5.8-coordinate-with-external-support-providers/pays-or-depends-on-a-provider.ts";
import { activity, asWhen, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { answers, learning, measures, passingUp, rosterAndDoor, supportRoles } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";

export const program = process(e8_7_5, {
  title: "Define service support planning",
  behind: true,
  activities: {
    "8.7.5.1": activity({
      title: "Understand IT support demand patterns",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.5.2": asSpecified(...supportRoles),
    "8.7.5.3": asSpecified(...answers),
    "8.7.5.4": asSpecified(...learning),
    "8.7.5.5": activity({
      title: "Communicate service support needs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.5.6": asSpecified(...passingUp),
    "8.7.5.7": asSpecified(...rosterAndDoor),
    "8.7.5.8": activity({
      title: "Coordinate with external support providers",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(externalProvidersRule)],
      tasks: {},
    }),
    "8.7.5.9": activity({
      title: "Triage IT service delivery incidents",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.5.10": asSpecified(...measures),
  },
  // 8.7.5.4 is due once a skill is short, as agreed on 2026-12-26, and no longer only after a support case. Its old rule waits here.
  unplaced: [supportLearningRule],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff, KnowledgeArticle, Metric, Request, Service, ShiftSchedule, TrainingPlan],
});
