// marketing-and-sales 3.5.4 "Manage sales orders". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_4 } from "../../pcf/p3-5-4.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";

export const program = process(e3_5_4, {
  title: "Manage sales orders",
  activities: {
    "3.5.4.1": activity({
      title: "Accept and validate sales orders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.4.2": activity({
      title: "Collect and maintain account information",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.5.4.2.1": task.hole("Administer key account details", "not written yet"),
        "3.5.4.2.2": task.hole("Retrieve full customer details", "not written yet"),
        "3.5.4.2.3": task.hole("Modify involved party details", "not written yet"),
        "3.5.4.2.4": task.hole("Record address details", "not written yet"),
        "3.5.4.2.5": task.hole("Record contact details", "not written yet"),
        "3.5.4.2.6": task.hole("Record key customer communication profile details", "not written yet"),
        "3.5.4.2.7": task.hole("Review involved party information", "not written yet"),
        "3.5.4.2.8": task.hole("Terminate involved party information", "not written yet"),
      },
    }),
    "3.5.4.3": activity({
      title: "Determine availability",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.4.4": activity({
      title: "Determine fulfillment process",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.4.5": activity({
      title: "Process back orders and updates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.4.6": activity({
      title: "Handle sales order inquiries including post-order fulfillment transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.4.7": activity({
      title: "Provide product tracking",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Customer, DecisionRecord, Handoff, Opportunity],
});
