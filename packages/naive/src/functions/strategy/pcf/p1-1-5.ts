// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, objectOf, proposed, type Element, type Subject } from "../../metamodel/element.ts";
import { E1_1, E1_1_5, E1_1_5_1, E1_1_5_2, E1_1_5_3 } from "./handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, VIEW_DRAFT, VIEW_AND_PROGRAM, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../metamodel/sources.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { CorporateTransaction } from "../../../records/types/corporate-transaction.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Exit } from "../../../records/types/exit.record.ts";
import { FounderAgreement } from "../../../records/types/founder-agreement.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { DecisionTemplate } from "../../metamodel/head-nouns.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { fromParent } from "./p1-1.ts";

// The things this process names that have no module of their own yet: each is owed, with its kind and the reason.
const Restructuring = owed("restructuring", "decision", "a decision kind with no module yet");
const CarryOutDeal = owed("carry-out-deal", "request", "a request kind with no module yet");
const OfferArrived = owed("offer-arrived", "trigger", "an event with no module yet", "an offer to buy, merge or sell arrives");
const RestructuringReviewDue = owed("restructuring-review-due", "trigger", "a schedule with no module yet", "the review a goal set falls due");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");

/**
 * The one decision this process makes, about the part of it an element works on. Each deal looked at is a corporate
 * transaction record: 1.1.5.1 writes what would change hands, and 1.1.5.2 writes what diligence found. The question is
 * the restructuring decision's own, because no field of a deal states one. The goals say what the business means to reach
 * and the constraints what it must not do. The decision rights name who decides the class ownership-or-control, and a deal
 * that goes ahead is carried out by request.
 */
const decisionAbout = (words: Subject["words"]) => proposed(objectOf(DecisionTemplate, { of: BUSINESS, words }, {
  question: { decision: Restructuring },
  options: { record: CorporateTransaction, writer: E1_1_5_1 },
  criteria: [{ record: Goal }, { record: Constraints }],
  evidence: { record: CorporateTransaction, writer: E1_1_5_2 },
  decider: { record: DecisionRights },
  consequences: { request: CarryOutDeal, raised_by: E1_1_5_3 },
}), TEMPLATE_DRAFT);

// APQC PCF 8.0, element 16792, name: "Conduct organization restructuring opportunities"
// APQC PCF 8.0, element 16792, definition: "Examining the scope and contingencies for restructuring based on market situation and internal realities. Map the market forces over which any and all probabilities can be probed for utility and viability. Once the restructuring options have been analyzed and the due-diligence performed, execute the deal. Consider seeking professional services for assistance in formalizing these opportunities."
// Ours, printed from the slots below, name: "Make the decision about restructuring the business"
// Ours, printed from the slots below, definition: "Make the decision about restructuring the business, so that the choice about restructuring the business is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It starts when an offer to buy, merge or sell arrives or the review a goal set falls due. It reads the goal, constraints, ownership, exit, money summary and competitor records. It is held to the founder agreement and decision rights records. The strategy agent performs it. It writes the corporate transaction and request records. It records the restructuring decision."
export const e1_1_5: Element = {
  id: "1.1.5", level: 3, parent: E1_1,
  pcf_id: 16792,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.64), content: proposed("make", TEMPLATE_DRAFT) },
  object: decisionAbout("restructuring the business"),
  outputs: proposed([
    { record: Restructuring, type: "stored", place: "inside" },
    { record: CorporateTransaction, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Exit, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FounderAgreement, source: BUSINESS }, { ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: fromParent.StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: OfferArrived }, { kind: "schedule", ref: RestructuringReviewDue }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to decide whether to change the shape of the business, and to pursue one way or none", VIEW_DRAFT),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16793, name: "Identify restructuring opportunities"
// APQC PCF 8.0, element 16793, definition: "Identifying opportunities for restructuring the organization, through an analysis of internal viability and external contingency. Conduct a broad-based survey of the market landscape, taking the large-scale trends and movements into account, to determine the necessity and possibility of restructuring the organization. Review the organization's internal capacities, the readiness of its process frameworks, the robustness of its financials, the capableness of its systems, the resourcefulness of its personnel, etc. for assimilating an extensive overhaul."
// Ours, printed from the slots below, name: "Identify the decision about each way to restructure the business"
// Ours, printed from the slots below, definition: "Identify the decision about each way to restructure the business, so that the choice about each way to restructure the business is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It reads the goal, constraints, ownership, exit, money summary, competitor and corporate transaction records. It writes the corporate transaction record."
export const e1_1_5_1: Element = {
  id: "1.1.5.1", level: 4, parent: E1_1_5,
  pcf_id: 16793,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: decisionAbout("each way to restructure the business"),
  outputs: proposed([{ record: CorporateTransaction, type: "stored", place: "inside" }], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Exit, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: CorporateTransaction, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine the necessity and possibility of restructuring the organization", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16794, name: "Perform due-diligence"
// APQC PCF 8.0, element 16794, definition: "Auditing the status quo of the probabilities, before formalizing any restructuring of the organization with another entity. Systematically investigate all entities discerned to be of interest in Identify restructuring opportunities [16793], to verify all tangible and substantial facts. Consider engaging specialist professional services including legal, accounting, and consulting help."
// Ours, printed from the slots below, name: "Investigate the decision about each candidate deal"
// Ours, printed from the slots below, definition: "Investigate the decision about each candidate deal, so that the choice about each candidate deal is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It reads the corporate transaction, goal, constraints, ownership, exit, money summary and competitor records. It writes the corporate transaction record."
export const e1_1_5_2: Element = {
  id: "1.1.5.2", level: 4, parent: E1_1_5,
  pcf_id: 16794,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("investigate", TEMPLATE_DRAFT) },
  object: decisionAbout("each candidate deal"),
  outputs: proposed([{ record: CorporateTransaction, type: "stored", place: "inside" }], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: CorporateTransaction, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Exit, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to verify all tangible and substantial facts", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16795, name: "Analyze deal options"
// APQC PCF 8.0, element 16795, definition: "Examining various options shortlisted for assimilating new entities into the organization or dissociating from it. Undertake a piecemeal and comprehensive consideration of each option identified for acquisition, merger, de-merger, and divestment. Consider intangible and non-material aspects of the entities involved and synergic aspects. Consider the assistance of specialist professional services."
// Ours, printed from the slots below, name: "Analyze the decision about the deal to pursue"
// Ours, printed from the slots below, definition: "Analyze the decision about the deal to pursue, so that the choice about the deal to pursue is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It reads the corporate transaction and request records. It writes the corporate transaction and request records. It records the restructuring decision."
export const e1_1_5_3: Element = {
  id: "1.1.5.3", level: 4, parent: E1_1_5,
  pcf_id: 16795,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: decisionAbout("the deal to pursue"),
  outputs: proposed([
    { record: Restructuring, type: "stored", place: "inside" },
    { record: CorporateTransaction, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([{ record: CorporateTransaction, place: "inside" }, { record: Request, place: "inside" }], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to settle whether one of the deals goes ahead, or none", VIEW_DRAFT),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16796, name: "Evaluate acquisition options"
// APQC PCF 8.0, element 16796, definition: "Appraising entities identified as being suitable for acquisition, taking into account the restructuring opportunities in the internal and external context. Verify the appropriateness and viability of the short-listed options. Ensure these entities pertain to the state-of-affairs in the market, as well as fit with the resources and capabilities of the organization."
// Ours, printed from the slots below, name: "Evaluate the decision about acquiring another business"
// Ours, printed from the slots below, definition: "Evaluate the decision about acquiring another business, so that the choice about acquiring another business is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It reads the corporate transaction record. The strategy agent performs it."
export const e1_1_5_3_1: Element = {
  id: "1.1.5.3.1", level: 5, parent: E1_1_5_3,
  pcf_id: 16796,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: decisionAbout("acquiring another business"),
  outputs: hole("no record type holds the answer a judge gives, so it is kept in the run, and the person task of activity 1.1.5.3 reads it to choose the deal it offers"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: CorporateTransaction, place: "inside" }], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, PROGRAM_SLOTS),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to verify the appropriateness and viability of the short-listed options", DEFINITION_CUE),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16797, name: "Evaluate merger options"
// APQC PCF 8.0, element 16797, definition: "Appraising entities identified as being suitable for a merger, taking stock of the restructuring opportunities within the firm and the market. Verify the appropriateness and viability of such options. Assess these entities to ensure their pertinence to the contextual state-of-affairs in the market, as well as a fit with the resources and capabilities of the organization itself. (This process can be carried out, in its entirety, by qualified in-house personnel or may be designated to specialist professional services providers.)"
// Ours, printed from the slots below, name: "Evaluate the decision about merging with another business"
// Ours, printed from the slots below, definition: "Evaluate the decision about merging with another business, so that the choice about merging with another business is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It reads the corporate transaction record. The strategy agent performs it."
export const e1_1_5_3_2: Element = {
  id: "1.1.5.3.2", level: 5, parent: E1_1_5_3,
  pcf_id: 16797,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: decisionAbout("merging with another business"),
  outputs: hole("no record type holds the answer a judge gives, so it is kept in the run, and the person task of activity 1.1.5.3 reads it to choose the deal it offers"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: CorporateTransaction, place: "inside" }], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, PROGRAM_SLOTS),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure their pertinence to the contextual state - of - affairs in the market", DEFINITION_CUE, 0.77),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16798, name: "Evaluate de-merger options"
// APQC PCF 8.0, element 16798, definition: "Evaluating departments and subsidiaries within the organization, and/or previously merged entities, to assess the appropriateness of a de-merger, taking account of the fit between these entities as well as any relevant externalities. Examine the pertinence and soundness of a formalized dissociation."
// Ours, printed from the slots below, name: "Evaluate the decision about splitting off a part of the business"
// Ours, printed from the slots below, definition: "Evaluate the decision about splitting off a part of the business, so that the choice about splitting off a part of the business is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It reads the corporate transaction record. The strategy agent performs it."
export const e1_1_5_3_3: Element = {
  id: "1.1.5.3.3", level: 5, parent: E1_1_5_3,
  pcf_id: 16798,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: decisionAbout("splitting off a part of the business"),
  outputs: hole("no record type holds the answer a judge gives, so it is kept in the run, and the person task of activity 1.1.5.3 reads it to choose the deal it offers"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: CorporateTransaction, place: "inside" }], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, PROGRAM_SLOTS),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess the appropriateness of a de - merger , taking account of the fit between these entities as well as any relevant externalities", DEFINITION_CUE, 0.95),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16799, name: "Evaluate divesture options"
// APQC PCF 8.0, element 16799, definition: "Evaluating departments and/or subsidiaries within the organization to assess the appropriateness of a divestment, taking account of all market externalities. Examine any internal entities that have been identified to be suitable for dismemberment from the organization. Ensure the pertinence and soundness of such a move."
// Ours, printed from the slots below, name: "Evaluate the decision about selling a part of the business"
// Ours, printed from the slots below, definition: "Evaluate the decision about selling a part of the business, so that the choice about selling a part of the business is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It reads the corporate transaction record. The strategy agent performs it."
export const e1_1_5_3_4: Element = {
  id: "1.1.5.3.4", level: 5, parent: E1_1_5_3,
  pcf_id: 16799,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: decisionAbout("selling a part of the business"),
  outputs: hole("no record type holds the answer a judge gives, so it is kept in the run, and the person task of activity 1.1.5.3 reads it to choose the deal it offers"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: CorporateTransaction, place: "inside" }], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, PROGRAM_SLOTS),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess the appropriateness of a divestment", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
