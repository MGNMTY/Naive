// it 8.5.1 "Develop service/solution and integration strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_5_1 } from "../../pcf/p8-5-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_5_1, {
  title: "Develop service/solution and integration strategy",
  activities: {
    "8.5.1.1": activity({
      title: "Determine IT service/solution development",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.1.2": activity({
      title: "Define IT service/solution development processes/standards",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.1.3": activity({
      title: "Identify, deploy, and support development methodologies and tools",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.1.4": activity({
      title: "Establish service component criteria",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.1.5": activity({
      title: "Understand and select reusable service components",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.1.6": activity({
      title: "Maintain service component portfolio",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.1.7": activity({
      title: "Establish development standards exception governance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff],
});
