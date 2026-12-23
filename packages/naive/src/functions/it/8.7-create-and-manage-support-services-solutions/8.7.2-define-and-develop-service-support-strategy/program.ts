// it 8.7.2 "Define and develop service support strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_7_2 } from "../../pcf/p8-7-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_7_2, {
  title: "Define and develop service support strategy",
  activities: {
    "8.7.2.1": activity({
      title: "Assess business objectives and IT service support delivery",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.2.2": activity({
      title: "Define IT service support portfolio",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.2.3": activity({
      title: "Create and maintain IT support model",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.2.4": activity({
      title: "Develop IT support service sourcing strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.2.5": activity({
      title: "Establish support service framework",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.7.2.6": activity({
      title: "Provide service support tools and technology",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
