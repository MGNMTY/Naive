// service-delivery 5.2.2 "Create and manage resource plan". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_2_2 } from "../../pcf/p5-2-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";

export const program = process(e5_2_2, {
  title: "Create and manage resource plan",
  activities: {
    "5.2.2.1": activity({
      title: "Define and manage skills taxonomy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.2.2": activity({
      title: "Create resource plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.2.3": activity({
      title: "Match resource demand with capacity, skills, and capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.2.4": activity({
      title: "Collaborate with suppliers and partners to supplement skills and capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.2.5": activity({
      title: "Identify critical resources and supplier capacity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.2.6": activity({
      title: "Monitor and manage resource capacity and availability",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff, ServiceEngagement],
});
