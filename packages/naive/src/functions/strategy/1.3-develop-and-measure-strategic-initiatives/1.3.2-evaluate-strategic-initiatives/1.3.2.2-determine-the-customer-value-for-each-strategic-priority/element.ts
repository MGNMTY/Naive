import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_3_2 } from "../../../handles.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 19979, name: "Determine the customer value for each strategic priority"
// APQC PCF 8.0, element 19979, definition: "Analyzing the value preposition; the value the customer gets from a product/service for each of your Identify strategic priorities [19975]. Customer value is the satisfaction a consumer feels after making a purchase for goods or services relative to what he/she must give up to receive them."
// Ours, printed from the slots below, name: "Carry out the assessment of what a proposed project is worth to customers"
// Ours, printed from the slots below, definition: "Carry out the assessment of what a proposed project is worth to customers, so that whether what a proposed project is worth to customers is good enough is known from evidence, and something is done about it. What is looked at is stated by the strategic initiative record. It is held against the stakeholder profile record. The evidence is stated by the validation pricing record. What was found is stated by the strategic initiative record. Who judges is stated by the role record. What is done about it is stated by the strategic initiative record. It starts when a candidate initiative is added. It reads the strategic initiative, stakeholder profile and validation pricing records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_2_2: Element = {
  id: "1.3.2.2", level: 4, parent: E1_3_2,
  pcf_id: 19979,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: StrategicInitiative, words: "what a proposed project is worth to customers" }, {
    of: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    against: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    found: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationPricing, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
