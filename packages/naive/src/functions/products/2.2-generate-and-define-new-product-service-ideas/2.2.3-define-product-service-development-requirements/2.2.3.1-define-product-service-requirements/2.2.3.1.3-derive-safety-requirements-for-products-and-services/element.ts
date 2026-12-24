import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_2_3_1 } from "../../../../handles.ts";
import { ProductsAgent, TermEngineControl } from "../../../../../shared/owed.ts";
import { Constraints } from "../../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { ProductCapability } from "../../../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 16809, name: "Derive safety requirements for products and services"
// APQC PCF 8.0, element 16809, definition: "Developing safety requirements in line with environmental safety, occupational health and safety, and community health and safety guidelines."
// Ours, printed from the slots below, name: "Derive each requirement of a product that is safe for people and for nature"
// Ours, printed from the slots below, definition: "Derive each requirement of a product that is safe for people and for nature, so that whoever makes a product that is safe for people and for nature, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the obligation record and the constraints record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability, obligation and constraints records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_3: Element = {
  id: "2.2.3.1.3", level: 5, parent: E2_2_3_1,
  pcf_id: 16809,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that is safe for people and for nature" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: Constraints }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Obligation, source: E2_2_3_1 },
    { ref: TermEngineControl, source: E2_2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
