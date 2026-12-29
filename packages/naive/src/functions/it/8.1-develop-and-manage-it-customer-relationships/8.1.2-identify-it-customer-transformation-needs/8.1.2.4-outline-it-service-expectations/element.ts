import { E8_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItVisionDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20616, name: "Outline IT service expectations"
// APQC PCF 8.0, element 20616, definition: "Defining a roadmap to meet organizational expectations from information technology services while considering how it will affect the business."
// Ours, printed from the slots below, name: "Outline the plan for the IT services the vision calls for"
// Ours, printed from the slots below, definition: "Outline the plan for the IT services the vision calls for, so that those who work on the IT services the vision calls for reach one result by a date, and each knows their part. The result it is meant to reach is stated by the IT vision decision. The work that gets there is stated by the service record. Who does each part is stated by the service record. By when each part is done is stated by nothing, because the service record has no date for when a planned service is to start. The money and hours it may use are stated by nothing, because the service record holds no money for a planned service. What it takes for granted is stated by the goal record and the requirement record. Whether it is on course is seen from the service record. It is approved only by the decision rights record. It starts when the IT vision decision is taken, the goal record is written or the requirement record is written. It reads the IT vision, goal, product and requirement records. It is held to the venture phase and decision rights records. The IT agent performs it. It writes the service record."
export const e8_1_2_4: Element = {
  id: "8.1.2.4", level: 4, parent: E8_1_2,
  pcf_id: 20616,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("outline", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Service, words: "the IT services the vision calls for" }, {
    result: proposed({ decision: ItVisionDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: Service }, TEMPLATE_DRAFT),
    who: proposed({ record: Service }, TEMPLATE_DRAFT),
    dates: proposed({ none: "the service record has no date for when a planned service is to start" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the service record holds no money for a planned service" }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Goal }, { record: Requirement }], TEMPLATE_DRAFT),
    progress: proposed({ record: Service }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItVisionDecision, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet organizational expectations from information technology services while considering how it will affect the business", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
