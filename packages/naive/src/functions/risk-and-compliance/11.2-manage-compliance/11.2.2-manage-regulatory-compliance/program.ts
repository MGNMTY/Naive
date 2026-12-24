// risk-and-compliance 11.2.2 "Manage regulatory compliance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_2_2 } from "../../pcf/p11-2-2.ts";
import { CODE_STEPS } from "../../../../engine/element-code/risk-and-compliance.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E11_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";

export const program = process(e11_2_2, {
  title: "Manage regulatory compliance",
  activities: {
    "11.2.2.1": activity({
      title: "Develop regulatory compliance procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.2": activity({
      title: "Identify applicable regulatory requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.3": activity({
      title: "Monitor the regulatory environment for changing or emerging regulations",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.4": activity({
      title: "Assess current compliance position and identify weaknesses or shortfalls therein",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.5": activity({
      title: "Implement missing or stronger regulatory compliance controls and policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.6": activity({
      title: "Monitor and test regulatory compliance position and existing controls",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.7": activity({
      title: "Compile and communicate compliance scorecard(s)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.2.2.8": activity({
      title: "Compile and communicate internal and regulatory compliance reports",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "risk-and-compliance/11-2-2-manage-regulatory-compliance", "compliance-reports", "test"))],
      tasks: {},
    }),
    "11.2.2.9": activity({
      title: "Maintain relationships with regulators as appropriate",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "weekly" }, { kind: "request" }],
  requires: { meetings: [E11_1_1] },
  writes: [DecisionRecord, Obligation, Handoff],
});
