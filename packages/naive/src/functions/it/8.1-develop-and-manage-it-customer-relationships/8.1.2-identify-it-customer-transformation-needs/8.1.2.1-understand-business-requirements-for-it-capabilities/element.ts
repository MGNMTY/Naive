import { E8_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItVisionDecision } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { ItCustomerNeed } from "../../../../../records/types/it-customer-need.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20613, name: "Understand business requirements for IT capabilities"
// APQC PCF 8.0, element 20613, definition: "Understanding business requirements for the existing IT environment as well as future IT needs."
// Ours, printed from the slots below, name: "Understand each requirement of the systems the business's goals and products call for"
// Ours, printed from the slots below, definition: "Understand each requirement of the systems the business's goals and products call for, so that whoever makes the systems the business's goals and products call for, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record, the product record and the product capability record. What must meet it is stated by the requirement record. By when it must hold is stated by the requirement record and the goal record. That it holds is shown by the requirement record. It is changed or dropped only by the requirement record. It starts when a goal changes, a product changes or the venture phase moves. It reads the goal, product, requirement, product capability and service records. It is held to the venture phase and decision rights records. The IT agent performs it. It writes the it customer need, requirement and request records. It records the IT vision decision."
export const e8_1_2_1: Element = {
  id: "8.1.2.1", level: 4, parent: E8_1_2,
  pcf_id: 20613,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.35), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Requirement, words: "the systems the business's goals and products call for" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    due: proposed([{ record: Requirement }, { record: Goal }], TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItVisionDecision, type: "stored", place: "inside" },
    { record: ItCustomerNeed, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
