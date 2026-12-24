import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_1 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 16905, name: "Define reverse logistics strategy"
// APQC PCF 8.0, element 16905, definition: "Establish a strategy that includes rules and regulations for the physical handling, information processing, and disposition of product and packaging returned by the buyer to the seller or an intermediary. Include return approval, transportation coordination, advance communication, product tracking, receipt, disposition of the return, and processing warranty claims in the strategy."
// Ours, printed from the slots below, name: "Settle the strategy for goods that customers send back"
// Ours, printed from the slots below, definition: "Settle the strategy for goods that customers send back, so that the separate choices about goods that customers send back pull the same way. The goal it serves is stated by the support policy record. What stands in the way is stated by the return authorisation record. The approach chosen is stated by the procurement plan record. What it chooses not to do is stated by the procurement plan record. Why it should work is stated by the return authorisation record. Whether it works is seen from the return authorisation record and the shipment record. It is settled, and changed, only by the decision rights record. It starts when logistics and warehousing switches on, the support policy changes or transport cost crosses a line. It reads the procurement plan and support policy records. It is held to the decision rights record. The supply chain agent performs it. It writes the procurement plan record."
export const e4_4_1_7: Element = {
  id: "4.4.1.7", level: 4, parent: E4_4_1,
  pcf_id: 16905,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: ReturnAuthorisation, words: "goods that customers send back" }, {
    end: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    approach: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    progress: proposed([{ record: ReturnAuthorisation }, { record: Shipment }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcurementPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
