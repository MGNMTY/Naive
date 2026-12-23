import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_2_3_1 } from "../../../../handles.ts";
import { ProductsAgent, TermEngineControl } from "../../../../../shared/owed.ts";
import { Connection } from "../../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 16808, name: "Derive interoperability requirements for products and services"
// APQC PCF 8.0, element 16808, definition: "Determining the ability of products and services to work together, exchange and use information in a multi-vendor, multi-network, and multi-service environment."
// Ours, printed from the slots below, name: "Derive each requirement of a product that works with other systems"
// Ours, printed from the slots below, definition: "Derive each requirement of a product that works with other systems, so that whoever makes a product that works with other systems, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the connection record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability and connection records. It is held to the term engine (EE-095) for classification terms record. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_2: Element = {
  id: "2.2.3.1.2", level: 5, parent: E2_2_3_1,
  pcf_id: 16808,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that works with other systems" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
