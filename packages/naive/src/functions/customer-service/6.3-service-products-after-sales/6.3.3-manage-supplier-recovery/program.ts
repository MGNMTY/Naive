// customer-service 6.3.3 "Manage supplier recovery". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_3_3 } from "../../pcf/p6-3-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E6_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e6_3_3, {
  title: "Manage supplier recovery",
  activities: {
    "6.3.3.1": activity({
      title: "Create supplier recovery claims",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.3.3.2": activity({
      title: "Negotiate recoveries with suppliers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, Handoff],
});
