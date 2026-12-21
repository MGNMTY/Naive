// customer-service 6.5.1 "Measure customer satisfaction with customer problems, requests, and inquiries handling". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_5_1 } from "../pcf/p6-5-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../engine/program/program.ts";

export const program = process(e6_5_1, {
  title: "Measure customer satisfaction with customer problems, requests, and inquiries handling",
  activities: {
    "6.5.1.1": activity({
      title: "Solicit customer feedback on customer service experience",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.1.2": activity({
      title: "Analyze customer service data and identify improvement opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "6.5.1.3": activity({
      title: "Provide customer feedback to product management on customer service experience",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "weekly" }, { kind: "request" }],
  requires: { meetings: ["customer-service/6.1.1"] },
  writes: ["decisions/*", "operations/handoff/[id]", "support/cases/[id]"],
});
