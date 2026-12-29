import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1 } from "../../../handles.ts";
import { ProductsAgent } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 10090, name: "Conduct in-house product/service testing and evaluate feasibility"
// APQC PCF 8.0, element 10090, definition: "Carrying out an in-house appraisal of the prototypes in order to validate design and feasibility. Test the product/service prototypes to confirm their compliance with design and usability standards. Corroborate the viability of the design, and validate the feasibility of their production. Identify any areas for improvement."
// Ours, printed from the slots below, name: "Carry out the assessment of a working model before any customer sees it"
// Ours, printed from the slots below, definition: "Carry out the assessment of a working model before any customer sees it, so that whether a working model before any customer sees it is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record and the product capability record. It is held against the requirement record. The evidence is stated by the project record. What was found is stated by the bug record and the project record. Who judges is stated by the decision rights record. What is done about it is stated by the bug record and the project record. It starts when the product capability record is written. It reads the product capability, requirement and project records. It is held to the requirement record. The products agent performs it. It writes the bug and project records."
export const e2_3_1_12: Element = {
  id: "2.3.1.12", level: 4, parent: E2_3_1,
  pcf_id: 10090,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "a working model before any customer sees it" }, {
    of: proposed([{ record: Project }, { record: ProductCapability }], TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Project }, TEMPLATE_DRAFT),
    found: proposed([{ record: Bug }, { record: Project }], TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed([{ record: Bug }, { record: Project }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Bug, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to confirm their compliance with design and usability standards", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
