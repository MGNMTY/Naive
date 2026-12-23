// customer-service 6.3.4 "Service products". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_3_4 } from "../../pcf/p6-3-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E6_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

export const program = process(e6_3_4, {
  title: "Service products",
  activities: {
    "6.3.4.1": activity({
      title: "Confirm specific service requirements for individual customer",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "6.3.4.1.1": task.hole("Process customer request", "not written yet"),
        "6.3.4.1.2": task.hole("Create customer profile", "not written yet"),
        "6.3.4.1.3": task.hole("Generate service order", "not written yet"),
      },
    }),
    "6.3.4.2": activity({
      title: "Identify and schedule resources to meet service requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "6.3.4.2.1": task.hole("Create resourcing plan and schedule", "not written yet"),
        "6.3.4.2.2": task.hole("Create service order fulfillment schedule", "not written yet"),
      },
    }),
    "6.3.4.3": activity({
      title: "Provide service to specific customers",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "6.3.4.3.1": task.hole("Organize daily service order fulfillment schedule", "not written yet"),
        "6.3.4.3.2": task.hole("Execute product repair", "not written yet"),
        "6.3.4.3.3": task.hole("Manage service order fulfillment", "not written yet"),
      },
    }),
    "6.3.4.4": activity({
      title: "Ensure quality of service",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "6.3.4.4.1": task.hole("Identify completed service orders for feedback", "not written yet"),
        "6.3.4.4.2": task.hole("Identify incomplete service orders and service failures", "not written yet"),
        "6.3.4.4.3": task.hole("Solicit customer feedback on services delivered", "not written yet"),
        "6.3.4.4.4": task.hole("Process customer feedback on services delivered", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, SupportCase],
});
