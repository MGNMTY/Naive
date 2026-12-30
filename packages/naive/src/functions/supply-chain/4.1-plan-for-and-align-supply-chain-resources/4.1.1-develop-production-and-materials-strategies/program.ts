// supply-chain 4.1.1 "Develop production and materials strategies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_1_1 } from "./element.ts";
import { create } from "../../../../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { defineStandardOperatingProceduresRule } from "./4.1.1.8-define-standard-operating-procedures/define-standard-operating-procedures.ts";
import { raises } from "../../raise.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e4_1_1, {
  title: "Develop production and materials strategies",
  activities: {
    "4.1.1.1": activity({
      title: "Define manufacturing goals",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "4.1.1.1.N1": task.hole("Learn the venture's suppliers and orders", "intake carried from supply-chain/intake; tasks not written yet"),
      },
    }),
    "4.1.1.2": activity({
      title: "Define labor and materials policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.1.3": activity({
      title: "Define outsourcing policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.1.4": activity({
      title: "Define capital expense policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.1.5": activity({
      title: "Define capacities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.1.6": activity({
      title: "Define production network and supply constraints",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.1.7": activity({
      title: "Define production process",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.1.1.8": activity({
      title: "Define standard operating procedures",
      ...raises("4.1.1.8", "Ask for a written procedure for each product", create(Request, "id", { ids: ["wants-process--product--"] }), [BillOfMaterials], defineStandardOperatingProceduresRule),
    }),
    "4.1.1.9": activity({
      title: "Define production workplace layout and infrastructure",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "once" }, { kind: "request" }],
});
