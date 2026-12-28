// supply-chain 4.1.7 "Review distribution planning policies". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_1_7 } from "./element.ts";
import { reviewDistributionNetworkRule } from "./4.1.7.1-review-distribution-network/review-distribution-network.ts";
import { establishSourcingRelationshipsRule } from "./4.1.7.2-establish-sourcing-relationships/establish-sourcing-relationships.ts";
import { raises } from "../../raise.ts";
import { create, own } from "../../../../engine/program/acts.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";

export const program = process(e4_1_7, {
  title: "Review distribution planning policies",
  activities: {
    "4.1.7.1": activity({
      title: "Review distribution network",
      ...raises("4.1.7.1", "Ask a person about each lane that went wrong", create(DecisionRecord, "id", { ids: ["distribution-network-"] }), [ProcurementPlan, Shipment], reviewDistributionNetworkRule),
    }),
    "4.1.7.2": activity({
      title: "Establish sourcing relationships",
      ...raises("4.1.7.2", "Ask for a new carrier for each lane that changes one", create(Request, "id", { ids: ["wants-supplier--procurement-plan--"] }), [own(DecisionRecord, ["distribution-network-"]), ProcurementPlan], establishSourcingRelationshipsRule),
    }),
    "4.1.7.3": activity({
      title: "Establish dynamic deployment policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }, changed(DecisionRecord, ["answer"])],
});
