// risk-and-compliance 11.1.3 "Manage business unit and function risk". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_1_3 } from "../../pcf/p11-1-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E11_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

export const program = process(e11_1_3, {
  title: "Manage business unit and function risk",
  activities: {
    "11.1.3.1": activity({
      title: "Identify risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.3.2": activity({
      title: "Assess risks using enterprise risk framework policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.3.3": activity({
      title: "Develop mitigation plans for risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "11.1.3.3.1": task.hole("Assess adequacy of insurance coverage", "not written yet"),
      },
    }),
    "11.1.3.4": activity({
      title: "Implement mitigation plans for risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.3.5": activity({
      title: "Monitor risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.3.6": activity({
      title: "Analyze risk activities and update plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.3.7": activity({
      title: "Report on risk activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E11_1_1] },
  writes: [DecisionRecord, Obligation, Risk, Handoff],
});
