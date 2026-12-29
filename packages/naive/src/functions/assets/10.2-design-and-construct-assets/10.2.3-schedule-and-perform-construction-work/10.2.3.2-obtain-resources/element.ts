import { E10_2_3, E10_2_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, ObtainResourcesRequest } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 19231, name: "Obtain resources"
// APQC PCF 8.0, element 19231, definition: "Gathering resources needed to complete all construction work. Verify that all resources have the proper training and skills to perform the work."
// Ours, printed from the slots below, name: "Obtain the resources for a build that has its dates"
// Ours, printed from the slots below, definition: "Obtain the resources for a build that has its dates, so that the work of a build that has its dates is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the construction plan record. What is there is stated by the purchase order record. When it is needed is stated by the construction plan record. Where it comes from is stated by the supplier record and a request to obtain resources that activity 10.2.3.2 raises. What it costs is stated by the purchase order record. What happens when there is not enough is stated by nothing, because no record says what gives way when an order comes late. It starts when the construction plan record is written. It reads the construction plan, supplier and purchase order records. It is held to the decision rights record. The assets agent performs it. It raises a request to obtain resources."
export const e10_2_3_2: Element = {
  id: "10.2.3.2", level: 4, parent: E10_2_3,
  pcf_id: 19231,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: PurchaseOrder, words: "a build that has its dates" }, {
    what: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    have: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    when: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    from: proposed([{ record: Supplier }, { request: ObtainResourcesRequest, raised_by: E10_2_3_2 }], TEMPLATE_DRAFT),
    cost: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when an order comes late" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ObtainResourcesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
