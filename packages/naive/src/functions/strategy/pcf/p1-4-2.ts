// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1, E1_4, E1_4_2 } from "./handles.ts";
import { E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BusinessModelGovernanceDecision } from "../../metamodel/owed-decisions.ts";
import { StrategyAgent } from "../../metamodel/owed-roles.ts";
import { BusinessModelReviewDue, FeedbackArrived } from "../../metamodel/owed-triggers.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";

// APQC PCF 8.0, element 20950, name: "Maintain business models"
// APQC PCF 8.0, element 20950, definition: "Revising and updating business models to reflect the changes in the marketed services, product inventory, market behavior, available resources or accrued expenses. Determine how and when to modify the accepted business model in response to incoming feedback."
export const e1_4_2: Element = {
  id: "1.4.2", level: 3, parent: E1_4,
  pcf_id: 20950,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("to reflect the changes in the marketed services", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: proposed([{"to":E3_5_8,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20951, name: "Establish business model maintenance parameters"
// APQC PCF 8.0, element 20951, definition: "Determining the timeline, procedures and responsibilities for reviewing the business model and for updating it to best serve the organization."
export const e1_4_2_1: Element = {
  id: "1.4.2.1", level: 4, parent: E1_4_2,
  pcf_id: 20951,
  verb: { generic: hole("not derived yet"), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20952, name: "Accept business model feedback parameters"
// APQC PCF 8.0, element 20952, definition: "Deciding the type of responses, reactions, sentiments and insights that are crucial to be taken into consideration with business model maintenance."
export const e1_4_2_2: Element = {
  id: "1.4.2.2", level: 4, parent: E1_4_2,
  pcf_id: 20952,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("accept", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20953, name: "Prioritize and manage incoming feedback"
// APQC PCF 8.0, element 20953, definition: "Evaluating the feedback regarding products, services, processes or resources. Determine which judgments are critical and mandate changes to the current business model to better deliver the desired value"
export const e1_4_2_3: Element = {
  id: "1.4.2.3", level: 4, parent: E1_4_2,
  pcf_id: 20953,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("prioritize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessModel, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20954, name: "Update existing models"
// APQC PCF 8.0, element 20954, definition: "Modifying the business models that are presently in use in response to incoming feedback or changing markets to achieve the enterprise business goals."
export const e1_4_2_4: Element = {
  id: "1.4.2.4", level: 4, parent: E1_4_2,
  pcf_id: 20954,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("update", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessModel, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve the enterprise business goals", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
