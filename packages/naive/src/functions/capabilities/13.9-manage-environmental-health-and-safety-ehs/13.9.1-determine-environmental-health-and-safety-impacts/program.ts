// capabilities 13.9.1 "Determine environmental health and safety impacts". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_9_1 } from "../../pcf/p13-9-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_9_1, {
  title: "Determine environmental health and safety impacts",
  activities: {
    "13.9.1.1": activity({
      title: "Evaluate environmental impact of products, services, and operations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.9.1.2": activity({
      title: "Conduct health and safety and environmental audits",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
