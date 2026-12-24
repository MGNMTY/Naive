// service-delivery 5.4.2 "Execute service delivery". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_4_2 } from "../../pcf/p5-4-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";

export const program = process(e5_4_2, {
  title: "Execute service delivery",
  activities: {
    "5.4.2.1": activity({
      title: "Analyze environment and customer needs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.2.2": activity({
      title: "Define solution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.2.3": activity({
      title: "Validate solution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.2.4": activity({
      title: "Identify changes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.2.5": activity({
      title: "Obtain approval to proceed",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.2.6": activity({
      title: "Make build/buy solution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.2.7": activity({
      title: "Deploy solution",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "weekly" }, { kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff, ServiceEngagement, ServiceOffer],
});
