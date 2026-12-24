// marketing-and-sales 3.3.3 "Develop and manage pricing". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_3 } from "../../pcf/p3-3-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { MarketingMessage } from "../../../../records/types/marketing-message.record.ts";

export const program = process(e3_3_3, {
  title: "Develop and manage pricing",
  activities: {
    "3.3.3.1": activity({
      title: "Understand resource requirements for each product/service and delivery channel/method",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.2": activity({
      title: "Determine corporate incentives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.3": activity({
      title: "Determine pricing based on volume/unit forecast",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.4": activity({
      title: "Execute pricing plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.5": activity({
      title: "Evaluate pricing performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.6": activity({
      title: "Refine pricing as needed",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.7": activity({
      title: "Implement promotional pricing programs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.8": activity({
      title: "Implement other retail pricing programs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.9": activity({
      title: "Communicate and implement price changes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.10": activity({
      title: "Achieve regulatory approval for pricing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.11": activity({
      title: "Conduct competitive pricing review (online, offline etc.)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.12": activity({
      title: "Determine customer segment specific pricing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, MarketingMessage, Handoff],
});
