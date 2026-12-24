// it 8.3.3 "Control IT risk, compliance, and security". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_3 } from "../../pcf/p8-3-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_3_3, {
  title: "Control IT risk, compliance, and security",
  activities: {
    "8.3.3.1": activity({
      title: "Evaluate enterprise regulatory and compliance obligations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.2": activity({
      title: "Analyze IT security threat impact",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.3": activity({
      title: "Create and maintain IT compliance requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.4": activity({
      title: "Create and maintain IT security policies, standards, and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.5": activity({
      title: "Develop and deploy risk management training",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.6": activity({
      title: "Establish risk reporting capabilities and responsibilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.7": activity({
      title: "Establish communication standards",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.8": activity({
      title: "Conduct IT risk and threat assessments",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.9": activity({
      title: "Monitor and manage IT activity risk",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.3.10": activity({
      title: "Identify, supervise and monitor IT risk mitigation measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
