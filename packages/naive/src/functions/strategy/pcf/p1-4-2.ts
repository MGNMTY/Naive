// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1, E1_4, E1_4_2 } from "./handles.ts";
import { E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { BusinessModelTemplate, ChangeTemplate, ClassificationTemplate, FeedbackTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BusinessModelGovernanceDecision = owed("business-model-governance", "decision", "a decision kind with no module yet", "business model governance");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BusinessModelReviewDue = owed("business-model-review-due", "trigger", "a schedule with no module yet", "the business model review set by its maintenance parameters falls due");
const FeedbackArrived = owed("feedback-arrived", "trigger", "an event with no module yet", "feedback arrives");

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

// APQC PCF 8.0, element 20951, name: "Establish business model maintenance parameters"
// APQC PCF 8.0, element 20951, definition: "Determining the timeline, procedures and responsibilities for reviewing the business model and for updating it to best serve the organization."
// Ours, printed from the slots below, name: "Set the schedule for reviewing the business model"
// Ours, printed from the slots below, definition: "Set the schedule for reviewing the business model, so that everyone and everything reviewing the business model needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the business model record. When each item starts and ends is stated by the business model record. Who and what each item needs is stated by the role record. What must come before what is stated by the business model governance decision. What gives way when two collide is stated by nothing, because no record says what gives way when a review clashes with other work. An item is moved only by the business model governance decision. It starts when feedback arrives or the business model review set by its maintenance parameters falls due. It reads the business model record. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_2_1: Element = {
  id: "1.4.2.1", level: 4, parent: E1_4_2,
  pcf_id: 20951,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: BusinessModel, words: "reviewing the business model" }, {
    items: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    times: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    uses: proposed({ record: Role }, TEMPLATE_DRAFT),
    order: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says what gives way when a review clashes with other work" }, TEMPLATE_DRAFT),
    changed_by: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20952, name: "Accept business model feedback parameters"
// APQC PCF 8.0, element 20952, definition: "Deciding the type of responses, reactions, sentiments and insights that are crucial to be taken into consideration with business model maintenance."
// Ours, printed from the slots below, name: "Settle the classification of feedback on the business model"
// Ours, printed from the slots below, definition: "Settle the classification of feedback on the business model, so that two people put the same feedback on the business model in the same group. The groups are stated by the business model record. Which group is part of which is stated by nothing, because the kinds of feedback stand side by side, and none is part of another. What puts a thing in a group is stated by the business model record. Who relies on it is stated by the business model record. It is changed only by the business model governance decision. It starts when feedback arrives or the business model review set by its maintenance parameters falls due. It reads the business model record. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_2_2: Element = {
  id: "1.4.2.2", level: 4, parent: E1_4_2,
  pcf_id: 20952,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: BusinessModel, words: "feedback on the business model" }, {
    groups: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    order: proposed({ none: "the kinds of feedback stand side by side, and none is part of another" }, TEMPLATE_DRAFT),
    test: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    used_by: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    changed_by: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20953, name: "Prioritize and manage incoming feedback"
// APQC PCF 8.0, element 20953, definition: "Evaluating the feedback regarding products, services, processes or resources. Determine which judgments are critical and mandate changes to the current business model to better deliver the desired value"
// Ours, printed from the slots below, name: "Rank and answer the feedback on the business model"
// Ours, printed from the slots below, definition: "Rank and answer the feedback on the business model, so that what people think of the business model changes what the business does next. Who gave it is stated by the validation feedback record. What it is about is stated by the validation feedback record. What they said is stated by the validation feedback record. What it adds up to is stated by the business model record. What was done with it is stated by the business model record. It starts when feedback arrives or the business model review set by its maintenance parameters falls due. It reads the business model and validation feedback records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_2_3: Element = {
  id: "1.4.2.3", level: 4, parent: E1_4_2,
  pcf_id: 20953,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("rank and answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: ValidationFeedback, words: "the business model" }, {
    from: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    about: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    says: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    means: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    answer: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessModel, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20954, name: "Update existing models"
// APQC PCF 8.0, element 20954, definition: "Modifying the business models that are presently in use in response to incoming feedback or changing markets to achieve the enterprise business goals."
// Ours, printed from the slots below, name: "Make each change to the business model"
// Ours, printed from the slots below, definition: "Make each change to the business model, so that the business model is altered on purpose, and what depended on the old way still works. What is altered is stated by the business model record. Why it is made is stated by the validation feedback record and the money summary record. Whom and what it touches is stated by the product record and the budget record. What could go wrong is stated by nothing, because no record says what a change to the business model could break. How it is undone is stated by nothing, because no record says how a change to the business model is undone. It is approved only by the business model governance decision. That it took hold is shown by the money summary record. It starts when feedback arrives or the business model review set by its maintenance parameters falls due. It reads the business model, validation feedback and money summary records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_2_4: Element = {
  id: "1.4.2.4", level: 4, parent: E1_4_2,
  pcf_id: 20954,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: BusinessModel, words: "the business model" }, {
    from_to: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    reason: proposed([{ record: ValidationFeedback }, { record: MoneySummary }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Product }, { record: Budget }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a change to the business model could break" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a change to the business model is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
    done: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessModel, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve the enterprise business goals", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
