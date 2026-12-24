// service-delivery 5.4.1 "Initiate service delivery". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_4_1 } from "../../pcf/p5-4-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";

export const program = process(e5_4_1, {
  title: "Initiate service delivery",
  activities: {
    "5.4.1.1": activity({
      title: "Review contract and agreed terms",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.1.2": activity({
      title: "Understand customer requirements and define refine approach",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.1.3": activity({
      title: "Modify/revise and approve project plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.1.4": activity({
      title: "Review customer business objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.1.5": activity({
      title: "Confirm environmental readiness",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.1.6": activity({
      title: "Identify, select, and assign resources",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "5.4.1.6.1": task.hole("Establish people objectives", "not written yet"),
        "5.4.1.6.2": task.hole("Establish engagement rules", "not written yet"),
      },
    }),
    "5.4.1.7": activity({
      title: "Plan for service delivery",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff, ServiceEngagement],
});
