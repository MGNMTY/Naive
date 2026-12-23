// it 8.3.6 "Conduct and analyze IT compliance assessments". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_6 } from "../../pcf/p8-3-6.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_3_6, {
  title: "Conduct and analyze IT compliance assessments",
  activities: {
    "8.3.6.1": activity({
      title: "Conduct projects to enhance IT compliance and remediate risk",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.6.2": activity({
      title: "Conduct IT compliance control auditing of internal and external services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.6.3": activity({
      title: "Perform IT compliance reporting",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.6.4": activity({
      title: "Identify and escalate IT compliance issues and remediation requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.6.5": activity({
      title: "Support external audits and reports",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
