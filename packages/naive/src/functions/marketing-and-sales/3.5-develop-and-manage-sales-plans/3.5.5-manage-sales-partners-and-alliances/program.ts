// marketing-and-sales 3.5.5 "Manage sales partners and alliances". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_5 } from "../../pcf/p3-5-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e3_5_5, {
  title: "Manage sales partners and alliances",
  activities: {
    "3.5.5.1": activity({
      title: "Provide sales and product/service training to sales partners/alliances",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.5.5.1.1": task.hole("Provide certification enablement training", "not written yet"),
        "3.5.5.1.2": task.hole("Manage certifications and skills", "not written yet"),
        "3.5.5.1.3": task.hole("Provide support to partners/alliances", "not written yet"),
      },
    }),
    "3.5.5.2": activity({
      title: "Provide marketing materials to sales partners/alliances",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.5.3": activity({
      title: "Evaluate partner/alliance results",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.5.4": activity({
      title: "Manage sales partner/alliance master data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Customer, DecisionRecord],
});
