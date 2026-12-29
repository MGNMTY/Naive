import { E7_1_1, E7_1_1_9, E7_5_1_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PositioningTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EmployerBrandRequest, EngagementAndRetentionIndicatorsComputation, HumanCapitalAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";
import { EmployerPromise } from "../../../../../records/types/employer-promise.record.ts";

// APQC PCF 8.0, element 20606, name: "Manage employer branding"
// APQC PCF 8.0, element 20606, definition: "Creating, maintaining and communicating company's reputation and values to keep current employees and attract potential hires."
// Ours, printed from the slots below, name: "Manage the positioning of the business as a place to work"
// Ours, printed from the slots below, definition: "Manage the positioning of the business as a place to work, so that the customers the business as a place to work is for know why to choose it over the alternatives. Which customers it speaks to is stated by the stakeholder profile record. The need it speaks to is stated by the stakeholder profile record. What it promises them is stated by the values record and an employer brand request that activity 7.1.1.9 raises. What they would choose otherwise is stated by nothing, because no record says where else the people it wants could work. Why they should believe it is stated by engagement and retention indicators, which activity 7.5.1.7 computes. How it is recognized is stated by the marketing brand record. It starts when the team plan record is written. It reads the marketing brand, values and team plan records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It writes the employer promise record. It raises an employer brand request."
export const e7_1_1_9: Element = {
  id: "7.1.1.9", level: 4, parent: E7_1_1,
  pcf_id: 20606,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PositioningTemplate, { of: MarketingBrand, words: "the business as a place to work" }, {
    for: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    need: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    promise: proposed([{ record: Values }, { request: EmployerBrandRequest, raised_by: E7_1_1_9 }], TEMPLATE_DRAFT),
    instead_of: proposed({ none: "no record says where else the people it wants could work" }, TEMPLATE_DRAFT),
    proof: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    look: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: EmployerBrandRequest, type: "stored", place: "inside" },
    { record: EmployerPromise, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingBrand, place: "inside" },
    { record: Values, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to keep current employees and attract potential hires", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
