// marketing-and-sales 3.4.2 "Develop sales partner/alliance relationships". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_4_2 } from "../../pcf/p3-4-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";

export const program = process(e3_4_2, {
  title: "Develop sales partner/alliance relationships",
  activities: {
    "3.4.2.1": activity({
      title: "Identify alliance opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.2": activity({
      title: "Design alliance programs and methods for selecting and managing relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.3": activity({
      title: "Select alliances",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.4": activity({
      title: "Develop customer trade strategy and customer objectives/targets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.5": activity({
      title: "Define trade programs and funding options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.6": activity({
      title: "Conduct planning activities for major trade customers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.7": activity({
      title: "Develop partner and alliance management strategies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.8": activity({
      title: "Establish partner and alliance management goals",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.9": activity({
      title: "Establish partner and alliance agreements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.10": activity({
      title: "Develop promotional and category management calendars (trade marketing calendars)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.11": activity({
      title: "Create strategic and tactical sales plans by customer",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.12": activity({
      title: "Communicate planning information to customer teams",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, Opportunity],
});
