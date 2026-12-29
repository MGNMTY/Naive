import { E8_1_7_1, E8_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItDeliveryModelDecision, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20870, name: "Create and maintain IT service delivery model"
// APQC PCF 8.0, element 20870, definition: "Design and maintaining an IT service delivery model that defines the processes and procedures needed to deliver the IT services and solutions."
// Ours, printed from the slots below, name: "Create and maintain the design of the operation that delivers IT services"
// Ours, printed from the slots below, definition: "Create and maintain the design of the operation that delivers IT services, so that whoever makes the operation that delivers IT services knows what to make, and it does what it is for once made. What it must do is stated by the service record. Its parts, and how they fit, are stated by the IT delivery model decision. How it behaves in use is stated by the IT delivery model decision. What it must stay within is stated by the budget record. Why this was chosen is stated by the IT delivery model decision. That it works is shown by it service performance, which activity 8.1.7.1 computes. It is approved only by the decision rights record. It starts when the intake of a new business is finished or the service catalog changes. It reads the service, product, budget, team plan and decision rights records. It is held to the decision rights record. The founder performs it. It writes the request record. It records the IT delivery model decision."
export const e8_7_1_3: Element = {
  id: "8.7.1.3", level: 4, parent: E8_7_1,
  pcf_id: 20870,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("create and maintain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: Service, words: "the operation that delivers IT services" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    made_of: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    behaves: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    limits: proposed({ record: Budget }, TEMPLATE_DRAFT),
    why: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItDeliveryModelDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: DecisionRights, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver the IT services and solutions", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
