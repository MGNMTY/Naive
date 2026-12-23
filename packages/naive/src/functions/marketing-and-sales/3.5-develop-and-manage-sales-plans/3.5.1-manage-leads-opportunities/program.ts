// marketing-and-sales 3.5.1 "Manage leads/opportunities". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_1 } from "../../pcf/p3-5-1.ts";
import { CODE_STEPS } from "../../../../engine/element-code/marketing-and-sales.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Icp } from "../../../../records/types/icp.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";

export const program = process(e3_5_1, {
  title: "Manage leads/opportunities",
  activities: {
    "3.5.1.1": activity({
      title: "Identify potential customers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.2": activity({
      title: "Identify/receive leads/opportunities",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(codeStep(CODE_STEPS, "marketing-and-sales/intake", "ask-pipeline", "test"))],
      tasks: {},
    }),
    "3.5.1.3": activity({
      title: "Validate and qualify leads/opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.4": activity({
      title: "Match opportunities to business strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.5": activity({
      title: "Develop opportunity win plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.6": activity({
      title: "Manage opportunity pipeline",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.7": activity({
      title: "Determine sales resource allocation",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.1.8": activity({
      title: "Manage customer sales calls",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.5.1.8.1": task.hole("Perform sales calls", "not written yet"),
        "3.5.1.8.2": task.hole("Perform pre-sales activities", "not written yet"),
        "3.5.1.8.3": task.hole("Manage customer meetings/workshops", "not written yet"),
        "3.5.1.8.4": task.hole("Close the sale", "not written yet"),
        "3.5.1.8.5": task.hole("Record outcome of sales process", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "schedule", every: "weekly" }, { kind: "request" }],
  requires: { meetings: [E3_1_1], records: [Icp] },
  writes: [Customer, DecisionRecord, Handoff, Opportunity],
});
