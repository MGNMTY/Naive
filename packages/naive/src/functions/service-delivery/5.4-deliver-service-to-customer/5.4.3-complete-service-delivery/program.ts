// service-delivery 5.4.3 "Complete service delivery". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_4_3 } from "../../pcf/p5-4-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";

export const program = process(e5_4_3, {
  title: "Complete service delivery",
  activities: {
    "5.4.3.1": activity({
      title: "Conduct service delivery/project review and evaluate success",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.2": activity({
      title: "Complete/finalize financial management activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.3": activity({
      title: "Confirm delivery according to contract terms",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.4": activity({
      title: "Release resources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.5": activity({
      title: "Manage service delivery completion",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.6": activity({
      title: "Harvest knowledge",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.4.3.7": activity({
      title: "Archive records and update systems",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff, ServiceEngagement, ServiceOffer],
});
