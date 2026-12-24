// risk-and-compliance 11.1.2 "Oversee and coordinate enterprise risk management activities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e11_1_2 } from "./element.ts";
import { coordinateFunctionRiskRule } from "./11.1.2.7-coordinate-business-unit-and-functional-risk-management-activities/risk-to-coordinate.ts";
import { followTheRiskProcessTestRule } from "./11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/risk-outside-the-register.ts";
import { followTheRiskProcessRule } from "./11.1.2.8-ensure-that-each-business-unit-function-follows-the-enterprise-risk-management-process/risk-process-followed.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E11_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

export const program = process(e11_1_2, {
  title: "Oversee and coordinate enterprise risk management activities",
  activities: {
    "11.1.2.1": activity({
      title: "Identify enterprise level risks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.2.2": activity({
      title: "Assess risks to determine which to mitigate",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.2.3": activity({
      title: "Develop risk mitigation and management strategy and integrate with existing performance management processes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.2.4": activity({
      title: "Verify business unit and functional risk mitigation plans are implemented",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.2.5": activity({
      title: "Ensure risks and risk mitigation actions are monitored",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.2.6": activity({
      title: "Report on enterprise risk activities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "11.1.2.7": activity({
      title: "Coordinate business unit and functional risk management activities",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(coordinateFunctionRiskRule)],
      tasks: {},
    }),
    "11.1.2.8": activity({
      title: "Ensure that each business unit/function follows the enterprise risk management process",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(followTheRiskProcessTestRule)],
      tasks: {
        "11.1.2.8.N1": task.code.rule("follow the risk process", followTheRiskProcessRule),
      },
    }),
    "11.1.2.9": activity({
      title: "Ensure that each business unit/function follows the enterprise risk reporting process",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "quarterly" }, { kind: "request" }],
  requires: { meetings: [E11_1_1] },
  writes: [DecisionRecord, Risk, Handoff],
});
