// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3, E1_3_2, E1_3_3 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CandidateInitiativeAdded = owed("candidate-initiative-added", "trigger", "an event with no module yet", "a candidate initiative is added");

// APQC PCF 8.0, element 10058, name: "Evaluate strategic initiatives"
// APQC PCF 8.0, element 10058, definition: "Examining projects of strategic significance that lie outside the purview of the organization's routine operations. Closely analyze strategic initiatives for their applicability and feasibility, given the organization's vision."
// Ours, printed from the slots below, name: "Carry out the assessment of each proposed strategic project"
// Ours, printed from the slots below, definition: "Carry out the assessment of each proposed strategic project, so that whether each proposed strategic project is good enough is known from evidence, and something is done about it. What is looked at is stated by the strategic initiative record. It is held against the goal record and the stakeholder profile record. The evidence is stated by the money summary record, the budget record and the validation pricing record. What was found is stated by the strategic initiative record. Who judges is stated by the role record. What is done about it is stated by the strategic initiative record. It starts when a candidate initiative is added. It reads the stakeholder profile, money summary, budget and validation pricing records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_2: Element = {
  id: "1.3.2", level: 3, parent: E1_3,
  pcf_id: 10058,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: StrategicInitiative, words: "each proposed strategic project" }, {
    of: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: MoneySummary }, { record: Budget }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    found: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Budget, place: "inside" },
    { record: ValidationPricing, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: CandidateInitiativeAdded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 19978, name: "Determine business value for each strategic priority"
// APQC PCF 8.0, element 19978, definition: "Establishing a standard measure of value to determine the business worth for each of the Identify strategic priorities [19975]. List the effectiveness and utility for every important strategic element based on the benefit it adds to the business."
// Ours, printed from the slots below, name: "Carry out the assessment of what a proposed project is worth to the business"
// Ours, printed from the slots below, definition: "Carry out the assessment of what a proposed project is worth to the business, so that whether what a proposed project is worth to the business is good enough is known from evidence, and something is done about it. What is looked at is stated by the strategic initiative record. It is held against the goal record. The evidence is stated by the money summary record and the budget record. What was found is stated by the strategic initiative record. Who judges is stated by the role record. What is done about it is stated by the strategic initiative record. It starts when a candidate initiative is added. It reads the strategic initiative, money summary and budget records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_2_1: Element = {
  id: "1.3.2.1", level: 4, parent: E1_3_2,
  pcf_id: 19978,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: StrategicInitiative, words: "what a proposed project is worth to the business" }, {
    of: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MoneySummary }, { record: Budget }], TEMPLATE_DRAFT),
    found: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to determine the business worth for each of the Identify strategic priorities", DEFINITION_CUE, 0.87, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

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
