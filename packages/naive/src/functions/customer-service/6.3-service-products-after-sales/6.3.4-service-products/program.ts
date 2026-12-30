// customer-service 6.3.4 "Service products". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_3_4 } from "./element.ts";
import { activity, changed, process, reaches, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { raises } from "../../activity-tasks.ts";
import { doneWhen, opensOn, requestLost } from "../open-work.ts";
import { workToSchedule } from "./6.3.4.2-identify-and-schedule-resources-to-meet-service-requirements/schedule-the-work.ts";

const toSchedule = { says: "a case asks for service that is still to do", needs: [SupportCase], due: workToSchedule, lost: { type: Request, gone: requestLost("6.3.4.2", workToSchedule) } };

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
      entry: opensOn(toSchedule),
      exit: doneWhen("each piece of open service work has its schedule asked for", Request, [SupportCase], workToSchedule),
      tasks: raises("6.3.4.2", { title: "Ask for the schedule of the work", reads: [SupportCase], mayRead: [TeamPlan], due: workToSchedule, gone: toSchedule.lost.gone }),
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
  triggers: [
    { kind: "request" },
    reaches(SupportCase, "created", { reason: ["service"] }),
    changed(SupportCase, ["reason", "summary", "due", "order", "status"]),
    changed(TeamPlan, ["roles"]),
  ],
});
