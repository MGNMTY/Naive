import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_3_1_8 } from "../../../../handles.ts";
import { ProductsAgent } from "../../../../../shared/owed.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 16822, name: "Review product troubleshooting methodology"
// APQC PCF 8.0, element 16822, definition: "Reviewing the design and approach for troubleshooting the product."
// Ours, printed from the slots below, name: "Carry out the assessment of the way faults in a product are found"
// Ours, printed from the slots below, definition: "Carry out the assessment of the way faults in a product are found, so that whether the way faults in a product are found is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record. It is held against nothing, because no record says how quickly or how surely a fault must be found. The evidence is stated by the bug record. What was found is stated by the project record. Who judges is stated by the decision rights record. What is done about it is stated by the project record. It starts when the product capability record is written. It reads the product capability and bug records. It is held to the requirement record. The products agent performs it. It writes the project record."
export const e2_3_1_8_4: Element = {
  id: "2.3.1.8.4", level: 5, parent: E2_3_1_8,
  pcf_id: 16822,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Bug, words: "the way faults in a product are found" }, {
    of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    against: proposed({ none: "no record says how quickly or how surely a fault must be found" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Bug }, TEMPLATE_DRAFT),
    found: proposed({ record: Project }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
