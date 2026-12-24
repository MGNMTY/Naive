import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, LotNumberingDecision, LotTrace, LotTraceComputation } from "../../../../shared/owed.ts";
import { E4_3_4, E4_3_4_2 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Recall } from "../../../../../records/types/recall.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 10377, name: "Determine lot use"
// APQC PCF 8.0, element 10377, definition: "Identifying the use of production lots. Define where, how, and when to use a specific production lot."
// Ours, printed from the slots below, name: "Make the decision about where, how and when each lot may be used"
// Ours, printed from the slots below, definition: "Make the decision about where, how and when each lot may be used, so that the choice about where, how and when each lot may be used is made once, by the one who may make it, for reasons that can be read later. The question is stated by the lot record. What could be chosen is stated by the lot record. The options are judged by the obligation record and the recall record. What is known about each option is stated by the inspection record, the production order record and the purchase order record. Who may decide is stated by the decision rights record. What follows from it is stated by the lot record and lot trace, which activity 4.3.4.2 computes. It starts when the lot numbering decision is taken. It reads the lot, lot numbering, production order, purchase order, shipment, inspection and recall records. It is held to the obligation record. The founder performs it. It writes the lot record. It computes lot trace."
export const e4_3_4_2: Element = {
  id: "4.3.4.2", level: 4, parent: E4_3_4,
  pcf_id: 10377,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Lot, words: "where, how and when each lot may be used" }, {
    question: proposed({ record: Lot }, TEMPLATE_DRAFT),
    options: proposed({ record: Lot }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Obligation }, { record: Recall }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Inspection }, { record: ProductionOrder }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Lot }, { computed: LotTraceComputation, from: E4_3_4_2 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Lot, type: "stored", place: "inside" },
    { record: LotTrace, type: "computed", place: "inside", by: LotTraceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Lot, place: "inside" },
    { record: LotNumberingDecision, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: Inspection, place: "inside" },
    { record: Recall, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
