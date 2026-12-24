// marketing-and-sales 3.3.4 "Develop and manage promotional activities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_4 } from "../../pcf/p3-3-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";

export const program = process(e3_3_4, {
  title: "Develop and manage promotional activities",
  activities: {
    "3.3.4.1": activity({
      title: "Define promotional concepts and objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.4.2": activity({
      title: "Develop marketing messages",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.4.3": activity({
      title: "Define target audience",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.4.4": activity({
      title: "Plan and test promotional activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.4.5": activity({
      title: "Execute promotional activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.4.6": activity({
      title: "Evaluate promotional performance metrics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.4.7": activity({
      title: "Refine promotional performance metrics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.4.8": activity({
      title: "Incorporate learning into future/planned consumer promotions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "daily", during: "campaign" }, { kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, MarketingMessage, Opportunity],
});
