// products 2.3.3 "Prepare for production/service delivery". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e2_3_3 } from "../../pcf/p2-3-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E2_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e2_3_3, {
  title: "Prepare for production/service delivery",
  activities: {
    "2.3.3.1": activity({
      title: "Design and obtain necessary capabilities/materials and equipment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.3.2": activity({
      title: "Identify requirements for changes to manufacturing/delivery processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.3.3": activity({
      title: "Request engineering/process change",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "2.3.3.4": activity({
      title: "Install and validate production/service delivery process",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "2.3.3.4.1": task.hole("Monitor initial production runs", "not written yet"),
      },
    }),
    "2.3.3.5": activity({
      title: "Validate launch procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E2_1_1] },
  writes: [DecisionRecord, Handoff],
});
