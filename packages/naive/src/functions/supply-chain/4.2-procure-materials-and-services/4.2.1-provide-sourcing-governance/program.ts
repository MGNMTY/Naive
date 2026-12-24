// supply-chain 4.2.1 "Provide sourcing governance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_2_1 } from "../../pcf/p4-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

export const program = process(e4_2_1, {
  title: "Provide sourcing governance",
  activities: {
    "4.2.1.1": activity({
      title: "Develop procurement plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.1.2": activity({
      title: "Clarify purchasing requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.1.3": activity({
      title: "Establish materials management contingency plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.1.4": activity({
      title: "Match needs to supply capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.1.5": activity({
      title: "Analyze organization’s spend profile",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.1.6": activity({
      title: "Seek opportunities to improve efficiency and value",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.2.1.7": activity({
      title: "Collaborate with suppliers to align with long term business goals",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord, Supplier],
});
