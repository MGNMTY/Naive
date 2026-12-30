// supply-chain 4.3.4 "Maintain production records and manage lot traceability". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_3_4 } from "./element.ts";
import { determineLotNumberingSystemRule } from "./4.3.4.1-determine-lot-numbering-system/determine-lot-numbering-system.ts";
import { create } from "../../../../engine/program/acts.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { raises } from "../../raise.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";

export const program = process(e4_3_4, {
  title: "Maintain production records and manage lot traceability",
  activities: {
    "4.3.4.1": activity({
      title: "Determine lot numbering system",
      ...raises("4.3.4.1", "Ask a person how lots are numbered", create(DecisionRecord, "id", { ids: ["lot-numbering"] }), [InventoryItem], determineLotNumberingSystemRule),
    }),
    "4.3.4.2": activity({
      title: "Determine lot use",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
});
