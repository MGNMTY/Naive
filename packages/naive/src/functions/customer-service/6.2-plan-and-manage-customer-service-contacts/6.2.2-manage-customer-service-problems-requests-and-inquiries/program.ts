// customer-service 6.2.2 "Manage customer service problems, requests, and inquiries". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_2_2 } from "../../pcf/p6-2-2.ts";
import { activity, has, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E6_1_1 } from "../../pcf/handles.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { takeOn, triage, triaged } from "./6.2.2.2-analyze-problems-requests-and-inquiries/case-triage.ts";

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
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "record-state", type: SupportCase, state: "created" }, { kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [SupportCase],
});
