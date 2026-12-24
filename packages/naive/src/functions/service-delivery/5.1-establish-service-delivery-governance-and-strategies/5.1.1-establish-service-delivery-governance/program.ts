// service-delivery 5.1.1 "Establish service delivery governance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_1_1 } from "../../pcf/p5-1-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";

export const program = process(e5_1_1, {
  title: "Establish service delivery governance",
  activities: {
    "5.1.1.1": activity({
      title: "Set up and maintain service delivery governance and management system",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "5.1.1.1.N1": task.hole("Learn the venture's services and engagements", "intake carried from service-delivery/intake; tasks not written yet"),
      },
    }),
    "5.1.1.2": activity({
      title: "Manage service delivery performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.1.1.3": activity({
      title: "Manage service delivery development and direction",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.1.1.4": activity({
      title: "Solicit feedback from customer on service delivery satisfaction",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  writes: [DecisionRecord, Handoff, ServiceEngagement, ServiceOffer],
});
