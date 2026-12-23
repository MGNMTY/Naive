// customer-service 6.1.1 "Define customer service requirements across the enterprise". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_1_1 } from "../../pcf/p6-1-1.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { beachheadOrAnyCase, beachheadOrOpenCase } from "./has-anyone-asked.ts";

export const program = process(e6_1_1, {
  title: "Define customer service requirements across the enterprise",
  activities: {
    "6.1.1.N1": activity({
      title: "Learn how the venture supports its customers",
      when: [asWhen(beachheadOrAnyCase)],
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "6.1.1.N1.N1": task.hole("Learn how the venture supports its customers", "intake carried from customer-service/intake; tasks not written yet"),
      },
    }),
  },
  unplaced: [beachheadOrOpenCase],
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
  writes: [DecisionRecord, SupportCase, SupportPolicy],
});
