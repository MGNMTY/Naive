import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_2 } from "../../../handles.ts";
import { PreRegistrationBeforeResultsControl, ProductsAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 10096, name: "Finalize technical requirements"
// APQC PCF 8.0, element 10096, definition: "Reassessing the technical requirements in light of the final product/service attributes. Revisit the technical assessment to revalidate the organization's capacity for progressing with new product/service projects, in light of the revised product/service characteristics."
// Ours, printed from the slots below, name: "Finalize each requirement of a product that has been through its customer tests"
// Ours, printed from the slots below, definition: "Finalize each requirement of a product that has been through its customer tests, so that whoever makes a product that has been through its customer tests, and whoever checks it, mean the same thing by done. What must hold is stated by the product capability record and the requirement record. Where it comes from is stated by the validation feedback record and the requirement record. What must meet it is stated by the product capability record. By when it must hold is stated by the version scope record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability has a working prototype. It reads the product capability, requirement and validation feedback records. It is held to the pre-registration rule record. The products agent performs it. It writes the product capability record."
export const e2_3_2_4: Element = {
  id: "2.3.2.4", level: 4, parent: E2_3_2,
  pcf_id: 10096,
  verb: { generic: proposed("modify", TEMPLATE_DRAFT), content: proposed("finalize", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that has been through its customer tests" }, {
    must_hold: proposed([{ record: ProductCapability }, { record: Requirement }], TEMPLATE_DRAFT),
    asked_by: proposed([{ record: ValidationFeedback }, { record: Requirement }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PreRegistrationBeforeResultsControl, source: E2_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to revalidate the organization 's capacity for progressing with new product / service projects", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
