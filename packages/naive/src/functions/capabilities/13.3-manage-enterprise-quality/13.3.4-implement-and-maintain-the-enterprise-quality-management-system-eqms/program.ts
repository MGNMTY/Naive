// capabilities 13.3.4 "Implement and maintain the enterprise quality management system (EQMS)". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e13_3_4 } from "../../pcf/p13-3-4.ts";
import { CODE_STEPS } from "../../../../engine/element-code/capabilities.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E13_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Process } from "../../../../records/types/process.record.ts";

export const program = process(e13_3_4, {
  title: "Implement and maintain the enterprise quality management system (EQMS)",
  activities: {
    "13.3.4.1": activity({
      title: "Define the quality strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.4.2": activity({
      title: "Plan and deploy the EQMS scope, targets, and goals",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "capabilities/13-3-4-implement-and-maintain-the-enterprise-quality", "plan-and-deploy-eqms-scope", "test"))],
      tasks: {},
    }),
    "13.3.4.3": activity({
      title: "Identify core EQMS processes, controls, and metrics",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.4.4": activity({
      title: "Develop and document EQMS policies, procedures, standards, and measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.4.5": activity({
      title: "Assess the EQMS performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.3.4.6": activity({
      title: "Create environment and capability for EQMS improvement(s)",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.3.4.6.1": task.hole("Reward quality excellence", "not written yet"),
        "13.3.4.6.2": task.hole("Create and maintain quality partnerships", "not written yet"),
        "13.3.4.6.3": task.hole("Maintain talent capabilities and competencies", "not written yet"),
        "13.3.4.6.4": task.hole("Incorporate EQMS messaging into communication channels", "not written yet"),
        "13.3.4.6.5": task.hole("Assure independent EQMS management access to appropriate authority in the organization", "not written yet"),
        "13.3.4.6.6": task.hole("Transfer proven EQMS methods", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E13_1_1] },
  writes: [Process, DecisionRecord, Handoff],
});
