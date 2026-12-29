import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1 } from "../../../handles.ts";
import { ProductsAgent } from "../../../../shared/owed.ts";
import { Evidence } from "../../../../../records/types/evidence.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 10087, name: "Conduct mandatory and elective external reviews"
// APQC PCF 8.0, element 10087, definition: "Conducting any mandatory and elective appraisals of the product/service design specifications in order to ensure compliance with external standards. Carry out external reviews of specifications created for the development of new product/service designs. Conduct mandatory appraisals such as legal and regulatory, as well as any optional assessments that, for instance, pitch the specifications against industrial benchmarks."
// Ours, printed from the slots below, name: "Arrange the assessment of a design that outsiders must or may check"
// Ours, printed from the slots below, definition: "Arrange the assessment of a design that outsiders must or may check, so that whether a design that outsiders must or may check is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record. It is held against the requirement record and the obligation record. The evidence is stated by the evidence record. What was found is stated by the product capability record. Who judges is stated by nothing, because no record names the outsider who judges a design. What is done about it is stated by the project record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the product capability record."
export const e2_3_1_7: Element = {
  id: "2.3.1.7", level: 4, parent: E2_3_1,
  pcf_id: 10087,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ProductCapability, words: "a design that outsiders must or may check" }, {
    of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    against: proposed([{ record: Requirement }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Evidence }, TEMPLATE_DRAFT),
    found: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names the outsider who judges a design" }, TEMPLATE_DRAFT),
    next: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure compliance with external standards", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
