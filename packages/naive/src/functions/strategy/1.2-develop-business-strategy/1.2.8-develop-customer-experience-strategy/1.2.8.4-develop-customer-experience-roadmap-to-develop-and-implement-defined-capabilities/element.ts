import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_8 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 19974, name: "Develop customer experience roadmap to develop and implement defined capabilities"
// APQC PCF 8.0, element 19974, definition: "Defining a standard guideline to create and execute the capacities of registering customer experiences in a timely manner. Create a common understanding of what behaviors are required to implement the strategy. Define what talent/skills your organization needs to reach customer experience goals."
// Ours, printed from the slots below, name: "Make the plan for building what the planned experience needs"
// Ours, printed from the slots below, definition: "Make the plan for building what the planned experience needs, so that those who work on building what the planned experience needs reach one result by a date, and each knows their part. The result it is meant to reach is stated by the customer experience strategy record. The work that gets there is stated by the customer experience strategy record and the product capability record. Who does each part is stated by the product capability record. By when each part is done is stated by the customer experience strategy record. The money and hours it may use are stated by nothing, because the roadmap gives no money or hours until its items become strategic projects. What it takes for granted is stated by nothing, because no record says what the roadmap takes for granted. Whether it is on course is seen from the strategic initiative record. It is approved only by the decision rights record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy and product capability records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_4: Element = {
  id: "1.2.8.4", level: 4, parent: E1_2_8,
  pcf_id: 19974,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: CustomerExperienceStrategy, words: "building what the planned experience needs" }, {
    result: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    work: proposed([{ record: CustomerExperienceStrategy }, { record: ProductCapability }], TEMPLATE_DRAFT),
    who: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    dates: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the roadmap gives no money or hours until its items become strategic projects" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the roadmap takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reach customer experience goals", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
