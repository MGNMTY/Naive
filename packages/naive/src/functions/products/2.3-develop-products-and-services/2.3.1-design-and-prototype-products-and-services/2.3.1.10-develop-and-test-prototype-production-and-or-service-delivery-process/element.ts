import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1, E2_3_1_10 } from "../../../handles.ts";
import { DeliveryProcessTrialRequest, ProductsAgent } from "../../../../shared/owed.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 10098, name: "Develop and test prototype production and/or service delivery process"
// APQC PCF 8.0, element 10098, definition: "Creating the new manufacturing/delivery processes for the new products/services, and testing them to ensure proper functioning. Create the production/delivery process for the prototypes that have been built for the new products/services. Conduct trial-runs to test these processes and their integration with the organization's other processes."
// Ours, printed from the slots below, name: "Develop and test the process for making and delivering a product on trial"
// Ours, printed from the slots below, definition: "Develop and test the process for making and delivering a product on trial, so that making and delivering a product on trial comes out the same way each time, whoever does the work. What starts it is stated by the project record. What it takes in is stated by the project record and the product capability record. The steps are stated by the process record. The rules it is held to are stated by the requirement record. What comes out is stated by a delivery process trial request that activity 2.3.1.10 raises. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when the product capability record is written or the project record is written. It reads the product capability and project records. It is held to the requirement and decision rights records. The products agent performs it. It raises a delivery process trial request."
export const e2_3_1_10: Element = {
  id: "2.3.1.10", level: 4, parent: E2_3_1,
  pcf_id: 10098,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop and test", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "making and delivering a product on trial" }, {
    start: proposed({ record: Project }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Project }, { record: ProductCapability }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    result: proposed({ request: DeliveryProcessTrialRequest, raised_by: E2_3_1_10 }, TEMPLATE_DRAFT),
    watched: proposed({ record: Process }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryProcessTrialRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure proper functioning", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
