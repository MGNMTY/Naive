// marketing-and-sales 3.3.9 "Manage product marketing material". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_9 } from "../../pcf/p3-3-9.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";

export const program = process(e3_3_9, {
  title: "Manage product marketing material",
  activities: {
    "3.3.9.1": activity({
      title: "Manage product images",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.9.2": activity({
      title: "Manage product copy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, MarketingMessage, Handoff],
});
