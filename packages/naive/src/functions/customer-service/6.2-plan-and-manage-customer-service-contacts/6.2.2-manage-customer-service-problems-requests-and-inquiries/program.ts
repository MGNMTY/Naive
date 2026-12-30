// customer-service 6.2.2 "Manage customer service problems, requests, and inquiries". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_2_2 } from "./element.ts";
import { activity, changed, has, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { raises } from "../../activity-tasks.ts";
import { eachStands, whenDue } from "../when-due.ts";
import { takeOn, triage, triaged } from "./6.2.2.2-analyze-problems-requests-and-inquiries/case-triage.ts";
import { opportunityUnwanted, opportunityWanted } from "./6.2.2.6-deliver-opportunity-to-sales-team/opportunity-wanted.ts";

export const program = process(e6_2_2, {
  title: "Manage customer service problems, requests, and inquiries",
  activities: {
    "6.2.2.1": activity({
      title: "Receive customer problems, requests, and inquiries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.2.2": activity({
      title: "Analyze problems, requests, and inquiries",
      entry: has("support/cases"),
      exit: triaged("6.2.2.2.N1"),
      tasks: {
        "6.2.2.2.N1": triage,
        "6.2.2.2.N2": takeOn("6.2.2.2.N1"),
      },
    }),
    "6.2.2.3": activity({
      title: "Resolve customer problems, requests, and inquiries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.2.4": activity({
      title: "Respond to customer problems, requests, and inquiries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.2.5": activity({
      title: "Identify and capture upsell/cross-sell opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.2.2.6": activity({
      title: "Deliver opportunity to sales team",
      entry: whenDue("a customer stated a need on a case and said whether they want to hear more", [SupportCase], opportunityWanted, { by: "6.2.2.6", gone: opportunityUnwanted }),
      exit: eachStands("an opportunity is asked for each such case", Request, [SupportCase], opportunityWanted),
      tasks: raises("6.2.2.6", { title: "Ask Marketing and Sales for the opportunity", reads: [SupportCase], due: opportunityWanted, gone: opportunityUnwanted }),
    }),
  },
  triggers: [{ kind: "record-state", type: SupportCase, state: "created" }, { kind: "request" }, changed(SupportCase, ["sales_opening", "customer"])],
  writes: [SupportCase],
});
