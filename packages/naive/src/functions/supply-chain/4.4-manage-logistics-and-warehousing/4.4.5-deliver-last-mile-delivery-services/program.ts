// supply-chain 4.4.5 "Deliver last mile delivery services". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_4_5 } from "../../pcf/p4-4-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E4_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e4_4_5, {
  title: "Deliver last mile delivery services",
  activities: {
    "4.4.5.1": activity({
      title: "Confirm specific last mile delivery service requirements for individual customer",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "4.4.5.1.1": task.hole("Process customer request", "not written yet"),
        "4.4.5.1.2": task.hole("Create customer profile", "not written yet"),
        "4.4.5.1.3": task.hole("Generate last mile delivery order", "not written yet"),
      },
    }),
    "4.4.5.2": activity({
      title: "Identify and schedule resources to meet last mile delivery requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "4.4.5.2.1": task.hole("Create resourcing plan and schedule", "not written yet"),
        "4.4.5.2.2": task.hole("Create last mile delivery service order fulfillment schedule", "not written yet"),
      },
    }),
    "4.4.5.3": activity({
      title: "Provide last mile delivery service to specific customers",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "4.4.5.3.1": task.hole("Organize daily last mile delivery order fulfillment schedule", "not written yet"),
        "4.4.5.3.2": task.hole("Execute product delivery", "not written yet"),
        "4.4.5.3.3": task.hole("Manage last mile delivery order fulfillment", "not written yet"),
      },
    }),
    "4.4.5.4": activity({
      title: "Ensure quality of last mile delivery",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "4.4.5.4.1": task.hole("Identify completed last mile delivery orders for feedback", "not written yet"),
        "4.4.5.4.2": task.hole("Identify incomplete last mile delivery orders and last mile delivery service failures", "not written yet"),
        "4.4.5.4.3": task.hole("Solicit customer feedback on last mile services delivered", "not written yet"),
        "4.4.5.4.4": task.hole("Process customer feedback on last mile services delivered", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E4_1_1] },
  writes: [DecisionRecord],
});
