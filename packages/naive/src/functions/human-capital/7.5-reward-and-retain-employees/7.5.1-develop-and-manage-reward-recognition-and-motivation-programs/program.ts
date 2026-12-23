// human-capital 7.5.1 "Develop and manage reward, recognition, and motivation programs". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_5_1 } from "../../pcf/p7-5-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e7_5_1, {
  title: "Develop and manage reward, recognition, and motivation programs",
  activities: {
    "7.5.1.1": activity({
      title: "Develop salary/compensation structure and plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.1.2": activity({
      title: "Develop benefits and rewards plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.1.3": activity({
      title: "Perform competitive analysis of benefits and rewards",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.1.4": activity({
      title: "Identify compensation requirements based on financial, benefits, and HR policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.1.5": activity({
      title: "Administer compensation and rewards to employees",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.1.6": activity({
      title: "Reward and motivate employees",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.1.7": activity({
      title: "Review engagement and retention indicators",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.1.8": activity({
      title: "Review compensation plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.5.1.9": activity({
      title: "Review benefits and rewards plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});
