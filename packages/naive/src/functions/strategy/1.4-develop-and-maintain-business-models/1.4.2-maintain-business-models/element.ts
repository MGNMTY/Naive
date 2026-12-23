import { E3_5_8 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { BusinessModelTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BusinessModelGovernanceDecision, FeedbackArrived, StakeholderProfile, StrategyAgent } from "../../../shared/owed.ts";
import { E1, E1_4 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { BusinessModel } from "../../../../records/types/business-model.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { ValidationFeedback } from "../../../../records/types/validation-feedback.record.ts";
import { ValueProposition } from "../../../../records/types/value-proposition.record.ts";

const BusinessModelReviewDue = owed("business-model-review-due", "trigger", "a schedule with no module yet", "the business model review set by its maintenance parameters falls due");

// APQC PCF 8.0, element 20950, name: "Maintain business models"
// APQC PCF 8.0, element 20950, definition: "Revising and updating business models to reflect the changes in the marketed services, product inventory, market behavior, available resources or accrued expenses. Determine how and when to modify the accepted business model in response to incoming feedback."
// Ours, printed from the slots below, name: "Keep up to date the business model of the business"
// Ours, printed from the slots below, definition: "Keep up to date the business model of the business, so that the business can be seen to earn more than it costs before it is built out. Who pays, and who uses, is stated by the stakeholder profile record. What they get is stated by the value proposition record. How it reaches them is stated by the business model record. How it earns is stated by the business model record and the money summary record. What it takes to run is stated by the business model record and the money summary record. What must be true for it to work is stated by the bet record and the validation feedback record. It starts when feedback arrives or the business model review set by its maintenance parameters falls due. It reads the business model, validation feedback and money summary records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_2: Element = {
  id: "1.4.2", level: 3, parent: E1_4,
  pcf_id: 20950,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("keep up to date", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessModelTemplate, { of: BusinessModel, words: "the business" }, {
    customers: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    value: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    reaches: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    earns: proposed([{ record: BusinessModel }, { record: MoneySummary }], TEMPLATE_DRAFT),
    takes: proposed([{ record: BusinessModel }, { record: MoneySummary }], TEMPLATE_DRAFT),
    must_be_true: proposed([{ record: Bet }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: BusinessModel, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1 }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FeedbackArrived },
    { kind: "schedule", ref: BusinessModelReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reflect the changes in the marketed services", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: proposed([{"to":E3_5_8,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
