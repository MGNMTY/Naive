import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1 } from "../../../handles.ts";
import { ProductsAgent, WorkItem } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 10088, name: "Build prototypes/proof of concepts"
// APQC PCF 8.0, element 10088, definition: "Building prototypes for shortlisted product/service concepts. Develop prototypes for those product/service concepts that have been identified for further development. Provide proof-of-concepts, and test any processes involved. Build prototypes in line with the design specifications already outlined. Enlist the solutioning and/or design staff."
// Ours, printed from the slots below, name: "Run the project for building a first working model of a product"
// Ours, printed from the slots below, definition: "Run the project for building a first working model of a product, so that building a first working model of a product is finished once, on time, for what was agreed. What it makes is stated by the work item record. What is in it and out of it is stated by the product capability record and the requirement record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the work item record and the budget record. Who works on it is stated by the work item record. What could stop it is stated by the product capability record. The result is accepted only by the decision rights record. It starts when the product capability record is written. It reads the work item, product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the work item record."
export const e2_3_1_9: Element = {
  id: "2.3.1.9", level: 4, parent: E2_3_1,
  pcf_id: 10088,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkItem, words: "building a first working model of a product" }, {
    result: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    scope: proposed([{ record: ProductCapability }, { record: Requirement }], TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed([{ record: WorkItem }, { record: Budget }], TEMPLATE_DRAFT),
    people: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    risks: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkItem, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
