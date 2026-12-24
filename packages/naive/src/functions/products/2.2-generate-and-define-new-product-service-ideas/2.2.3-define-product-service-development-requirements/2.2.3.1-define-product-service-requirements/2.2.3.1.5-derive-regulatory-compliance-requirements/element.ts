import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_2_3_1 } from "../../../../handles.ts";
import { ProductsAgent, TermEngineControl } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { IndustryAnatomy } from "../../../../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { ProductCapability } from "../../../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 16811, name: "Derive regulatory compliance requirements"
// APQC PCF 8.0, element 16811, definition: "Meeting regulatory requirements set forth by such directives as RoHS, WEEE, ELV, and REACH."
// Ours, printed from the slots below, name: "Derive each requirement of a product that obeys the law wherever it is sold"
// Ours, printed from the slots below, definition: "Derive each requirement of a product that obeys the law wherever it is sold, so that whoever makes a product that obeys the law wherever it is sold, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the obligation record and the industry anatomy record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability, obligation and industry anatomy records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_5: Element = {
  id: "2.2.3.1.5", level: 5, parent: E2_2_3_1,
  pcf_id: 16811,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that obeys the law wherever it is sold" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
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
    { record: IndustryAnatomy, place: "inside" },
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
