// marketing-and-sales 3.3.7 "Develop and manage packaging strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_7 } from "../../pcf/p3-3-7.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";

export const program = process(e3_3_7, {
  title: "Develop and manage packaging strategy",
  activities: {
    "3.3.7.1": activity({
      title: "Plan packaging strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.7.2": activity({
      title: "Test packaging options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.7.3": activity({
      title: "Execute packaging strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.7.4": activity({
      title: "Refine packaging",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, MarketingMessage],
});
