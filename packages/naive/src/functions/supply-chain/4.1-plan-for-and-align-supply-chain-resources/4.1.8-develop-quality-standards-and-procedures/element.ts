import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_2_4 } from "../../../assets/handles.ts";
import { E13_1_4, E13_6_5 } from "../../../capabilities/handles.ts";
import { E8_5_5, E8_6_5, E8_7_3, E8_7_6 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate, RequirementTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { FunctionSwitchControl, NonconformanceTrend, NonconformanceTrendComputation, QualitySpecificationDocument, SendSpecificationRequest, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4, E4_1, E4_3_1, E4_3_2, E4_3_3, E4_3_3_5 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Inspection } from "../../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../../records/types/lot.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { QualityStandard } from "../../../../records/types/quality-standard.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const ProductApproved = owed("product-approved", "trigger", "an event with no module yet", "a product is approved");
const BillOfMaterialsApproved = owed("bill-of-materials-approved", "trigger", "an event with no module yet", "a bill of materials is approved");
const NonconformanceTrendCrossedLine = owed("nonconformance-trend-crossed-line", "trigger", "an event with no module yet", "a non-conformance trend crosses a line");
const QualitySupportCasesCrossedLine = owed("quality-support-cases-crossed-line", "trigger", "an event with no module yet", "quality support cases cross a line");

// APQC PCF 8.0, element 10368, name: "Develop quality standards and procedures"
// APQC PCF 8.0, element 10368, definition: "Developing standards and procedures for maintaining the quality of products/services. Establish desired quality targets. Create standardized procedures for the quality. Ensure quality specifications are effectively communicated."
// Ours, printed from the slots below, name: "Develop each requirement of a product that is good enough to sell"
// Ours, printed from the slots below, definition: "Develop each requirement of a product that is good enough to sell, so that whoever makes a product that is good enough to sell, and whoever checks it, mean the same thing by done. What must hold is stated by the quality standard record. Where it comes from is stated by the product record, the obligation record and the support case record. What must meet it is stated by the product record and the inventory item record. By when it must hold is stated by nothing, because the standard must hold from the day it is accepted, with no later date. That it holds is shown by the inspection record. It is changed or dropped only by the decision rights record. Its other object is the process for checking that a product is good enough to sell, so that checking that a product is good enough to sell comes out the same way each time, whoever does the work. What starts it is stated by the lot record and the shipment record. What it takes in is stated by the lot record and the inventory item record. The steps are stated by the quality standard record. The rules it is held to are stated by the obligation record and the quality standard record. What comes out is stated by the inspection record. Whether it goes right is seen from nonconformance trend, which activity 4.3.3.5 computes. Who answers for it is stated by nothing, because no record names who answers for testing. It starts when a product is approved, a bill of materials is approved, a non-conformance trend crosses a line or quality support cases cross a line. It reads the product, bill of materials, inventory item, support case, obligation and nonconformance trend records. It is held to the function switch and obligation records. The supply chain agent performs it. It writes the quality standard record. It raises a request to send specification. It compiles quality specification."
export const e4_1_8: Element = {
  id: "4.1.8", level: 3, parent: E4_1,
  pcf_id: 10368,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Product, words: "a product that is good enough to sell" }, {
    must_hold: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Product }, { record: Obligation }, { record: SupportCase }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Product }, { record: InventoryItem }], TEMPLATE_DRAFT),
    due: proposed({ none: "the standard must hold from the day it is accepted, with no later date" }, TEMPLATE_DRAFT),
    check: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Inspection, words: "checking that a product is good enough to sell" }, {
      start: proposed([{ record: Lot }, { record: Shipment }], TEMPLATE_DRAFT),
      uses: proposed([{ record: Lot }, { record: InventoryItem }], TEMPLATE_DRAFT),
      steps: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
      rules: proposed([{ record: Obligation }, { record: QualityStandard }], TEMPLATE_DRAFT),
      result: proposed({ record: Inspection }, TEMPLATE_DRAFT),
      watched: proposed({ computed: NonconformanceTrendComputation, from: E4_3_3_5 }, TEMPLATE_DRAFT),
      owner: proposed({ none: "no record names who answers for testing" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityStandard, type: "stored", place: "inside" },
    { record: QualitySpecificationDocument, type: "compiled", place: "inside" },
    { record: SendSpecificationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: NonconformanceTrend, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: Obligation, source: E4 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProductApproved },
    { kind: "event", ref: BillOfMaterialsApproved },
    { kind: "event", ref: NonconformanceTrendCrossedLine },
    { kind: "event", ref: QualitySupportCasesCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E4_3_1,"kind":"control"},{"to":E4_3_3,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E13_6_5,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};
