// risk-and-compliance 11.1.1 "Establish the enterprise risk framework and policies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_1_1 } from "./element.ts";
import { reportEnterpriseRiskRule } from "./11.1.1.5-prepare-and-report-enterprise-risk-to-executive-management-and-board/report-enterprise-risk.ts";
import { reportEnterpriseRiskCheckCitationsRule } from "./owes-a-risk-report.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

export const program = process(e11_1_1, {
  title: "Establish the enterprise risk framework and policies",
  activities: {
    "11.1.1.1": activity({
      title: "Determine risk tolerance for organization",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "11.1.1.1.N1": task.hole("Learn the venture's legal duties and risks", "intake carried from risk-and-compliance/intake; tasks not written yet"),
      },
    }),
    "11.1.1.2": activity({
      title: "Develop and maintain enterprise risk policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.1.3": activity({
      title: "Identify and implement enterprise risk management tools",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.1.4": activity({
      title: "Coordinate the sharing of risk knowledge across the organization",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.1.5": activity({
      title: "Prepare and report enterprise risk to executive management and board",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(reportEnterpriseRiskRule)],
      tasks: {},
    }),
  },
  unplaced: [reportEnterpriseRiskCheckCitationsRule],
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  writes: [DecisionRecord, Obligation, Risk, Handoff],
});
