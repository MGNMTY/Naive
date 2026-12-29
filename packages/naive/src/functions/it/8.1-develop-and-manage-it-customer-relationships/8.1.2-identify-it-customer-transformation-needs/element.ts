import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4_1, E13_4_2 } from "../../../capabilities/handles.ts";
import { E8_1, E8_1_2_2, E8_1_3, E8_2_2, E8_2_7, E8_5_1, E8_6_2, E8_7_1 } from "../../handles.ts";
import { E3_2_1 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { NeedTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_1, E2_3_1 } from "../../../products/handles.ts";
import { E5_1_2, E5_3_1 } from "../../../service-delivery/handles.ts";
import { GoalChanged, ItAgent, ItLandscape, ItLandscapeComputation, ItVisionDecision, ProductChanged, VenturePhaseControl, VenturePhaseMoved } from "../../../shared/owed.ts";
import { E1_3_1, E1_3_3 } from "../../../strategy/handles.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { ItCustomerNeed } from "../../../../records/types/it-customer-need.record.ts";
import { Vision } from "../../../../records/types/vision.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20612, name: "Identify IT customer transformation needs"
// APQC PCF 8.0, element 20612, definition: "Identifying changing needs of staff dependent on information technology based on continuous improvement to deliver results according to organizational goals. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Identify each need of the business for IT as it grows"
// Ours, printed from the slots below, definition: "Identify each need of the business for IT as it grows, so that the business can tell which needs of the business for IT as it grows are worth meeting, and when one has been met. Who has it is stated by the goal record and the product record. What is lacking is stated by the requirement record. Whether it is needed or wanted is stated by nothing, because no record says whether the business must have a new system or only wants it. How often it is felt, and what it costs, is stated by nothing, because no record counts how often a missing system is felt or what the lack of it costs. How it is met today is stated by it landscape, which activity 8.1.2.2 computes. That it is real is shown by the goal record and the requirement record. What would count as met is stated by the requirement record. It starts when a goal changes, a product changes or the venture phase moves. It reads the goal, product, requirement, product capability, connection, configuration item, spend register and vision records. It is held to the venture phase and decision rights records. The IT agent performs it. It writes the service, it customer need, requirement, goal and request records. It records the IT vision decision. It computes it landscape."
export const e8_1_2: Element = {
  id: "8.1.2", level: 3, parent: E8_1,
  pcf_id: 20612,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: ItVisionDecision, words: "the business for IT as it grows" }, {
    who: proposed([{ record: Goal }, { record: Product }], TEMPLATE_DRAFT),
    lack: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record says whether the business must have a new system or only wants it" }, TEMPLATE_DRAFT),
    weight: proposed({ none: "no record counts how often a missing system is felt or what the lack of it costs" }, TEMPLATE_DRAFT),
    met_today: proposed({ computed: ItLandscapeComputation, from: E8_1_2_2 }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Goal }, { record: Requirement }], TEMPLATE_DRAFT),
    met_when: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItVisionDecision, type: "stored", place: "inside" },
    { record: ItLandscape, type: "computed", place: "inside", by: ItLandscapeComputation },
    { record: Service, type: "stored", place: "inside" },
    { record: ItCustomerNeed, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: Goal, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Vision, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: VenturePhaseControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: ProductChanged },
    { kind: "event", ref: VenturePhaseMoved },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("continuous improvement to deliver results according to organizational goals", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: proposed([{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E8_1_3,"kind":"input"},{"to":E8_2_2,"kind":"input"},{"to":E8_2_7,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E8_7_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_2,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_2_1,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
