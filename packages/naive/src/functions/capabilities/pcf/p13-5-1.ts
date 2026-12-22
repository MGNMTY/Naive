// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_4_3, E13_4_3_4, E13_5, E13_5_1, E13_5_1_3, E13_5_1_6, E13_5_1_7, E13_5_2_1, E13_5_3, E13_6_4, E13_6_5, E13_6_6, E13_6_7, E13_8_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { BudgetTemplate, Governance, MetricTemplate, NeedTemplate, PlanTemplate, ProcessTemplate, RequirementTemplate, RoleTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { Team } from "../../../records/types/team.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChangeAdoptionComputation = owed("change-adoption", "computation", "a computation with no module yet");
const KmAssessmentComputation = owed("km-assessment", "computation", "a computation with no module yet");
const KmApproachesDecision = owed("km-approaches", "decision", "a decision kind with no module yet", "KM approaches");
const KmStrategyDecision = owed("km-strategy", "decision", "a decision kind with no module yet", "KM strategy");
const EmployeeCommunication = owed("employee-communication", "record-type", "the function views name it; its schema is not built");
const KmFundingRequest = owed("km-funding", "request", "a request kind with no module yet", "KM funding");
const KmItNeedsRequest = owed("km-it-needs", "request", "a request kind with no module yet", "KM IT needs");
const KmTrainingRequest = owed("km-training", "request", "a request kind with no module yet", "KM training");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const KmAssessmentGapFound = owed("km-assessment-gap-found", "trigger", "an event with no module yet", "the KM assessment shows a gap");

// APQC PCF 8.0, element 11095, name: "Develop KM strategy"
// APQC PCF 8.0, element 11095, definition: "Creating a plan for managing the organization's knowledge base. Determine what kind of specialized knowledge the organization possesses, which elements of this collective knowledge can prove beneficial, how to capture and maintain this knowledge, how to grant access to this library of information, and how the organization should proceed."
// Ours, printed from the slots below, name: "Set the strategy for keeping and reusing what the business knows"
// Ours, printed from the slots below, definition: "Set the strategy for keeping and reusing what the business knows, so that the separate choices about keeping and reusing what the business knows pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by km assessment, which activity 13.5.2.1 computes. The approach chosen is stated by the KM strategy decision. What it chooses not to do is stated by the KM strategy decision. Why it should work is stated by the KM strategy decision. Whether it works is seen from the metric reading record. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the goal, strategic initiative and knowledge article records. It is held to the decision rights record. The capabilities agent performs it. It writes the metric record. It records the KM strategy decision. It raises a KM funding request, a KM IT needs request and a KM training request."
export const e13_5_1: Element = {
  id: "13.5.1", level: 3, parent: E13_5,
  pcf_id: 11095,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: KnowledgeArticle, words: "keeping and reusing what the business knows" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    approach: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    progress: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KmStrategyDecision, type: "stored", place: "inside" },
    { record: KmFundingRequest, type: "stored", place: "inside" },
    { record: KmItNeedsRequest, type: "stored", place: "inside" },
    { record: KmTrainingRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: KmAssessmentGapFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_5_3,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_6_5,"kind":"control"},{"to":E13_6_7,"kind":"control"},{"to":E13_4_3,"kind":"control"},{"to":E13_6_6,"kind":"control"},{"to":E13_8_4,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 11100, name: "Develop governance model with roles and accountability"
// APQC PCF 8.0, element 11100, definition: "Developing a structure for the governance of the organization's collective knowledge. Gather, maintain, and make accessible the collective knowledge base. Develop a standard procedure for the conservation and perpetuation of the organization's knowledge. Create policies for the usage and maintenance of this knowledge. Establish specialized roles."
// Ours, printed from the slots below, name: "Set up the governance of what the business knows"
// Ours, printed from the slots below, definition: "Set up the governance of what the business knows, so that decisions about what the business knows are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the KM strategy decision. Who holds each decision is stated by the decision rights record. Each decision is held to the KM strategy decision. Whether the rules are kept is seen from km assessment, which activity 13.5.2.1 computes. A broken rule is answered by nothing, because nothing written says what happens when someone keeps an answer to themselves. The governance itself changes only by the decision rights record. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the goal and knowledge article records. It is held to the decision rights record. The founder performs it. It records the KM strategy decision."
export const e13_5_1_1: Element = {
  id: "13.5.1.1", level: 4, parent: E13_5_1,
  pcf_id: 11100,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: KnowledgeArticle, words: "what the business knows" }, {
    decisions: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    watching: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    remedy: proposed({ none: "nothing written says what happens when someone keeps an answer to themselves" }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11102, name: "Define roles and accountability of core group versus operating units"
// APQC PCF 8.0, element 11102, definition: "Clearly determining the roles and responsibilities of all personnel involved in the management of the organization's corpus of knowledge. Flesh out the roles and responsibilities of the KM core group, as well as the operational staff involved in the upkeep of the knowledge management program."
// Ours, printed from the slots below, name: "Define each role in the core team and the working teams that keep knowledge"
// Ours, printed from the slots below, definition: "Define each role in the core team and the working teams that keep knowledge, so that every part of the core team and the working teams that keep knowledge has one holder who knows it is theirs. What its holder answers for is stated by the KM strategy decision. What its holder may decide is stated by the decision rights record. What its holder must be able to do is stated by nothing, because nothing written says what these people must be able to do. Who holds it is stated by the people record and the team record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no stand-in is named for these roles. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the goal and knowledge article records. It is held to the decision rights record. The founder performs it. It records the KM strategy decision."
export const e13_5_1_2: Element = {
  id: "13.5.1.2", level: 4, parent: E13_5_1,
  pcf_id: 11102,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.37), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: KnowledgeArticle, words: "the core team and the working teams that keep knowledge" }, {
    does: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    may: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    needs: proposed({ none: "nothing written says what these people must be able to do" }, TEMPLATE_DRAFT),
    holder: proposed([{ record: People }, { record: Team }], TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no stand-in is named for these roles" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11103, name: "Develop funding models"
// APQC PCF 8.0, element 11103, definition: "Analyze the organization's current approach to funding. Learn from the funding approaches of peer organizations. Evaluate the revenue potential and costs of those short-list funding models. Select funding models to implement."
// Ours, printed from the slots below, name: "Work out the budget for keeping and reusing what the business knows"
// Ours, printed from the slots below, definition: "Work out the budget for keeping and reusing what the business knows, so that what is spent on keeping and reusing what the business knows is decided before it is spent. What the money is for is stated by the KM strategy decision. How much is stated by a KM funding request that activity 13.5.1.3 raises. The period it covers is stated by the budget record. What has been spent is seen from the spend register record. What follows when it is overspent is stated by the policy record. It is approved, and changed, only by the decision rights record. It starts when the KM strategy decision is taken. It reads the KM strategy record. It is held to the decision rights record. The capabilities agent performs it. It raises a KM funding request."
export const e13_5_1_3: Element = {
  id: "13.5.1.3", level: 4, parent: E13_5_1,
  pcf_id: 11103,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.52), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: KnowledgeArticle, words: "keeping and reusing what the business knows" }, {
    for: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    amount: proposed({ request: KmFundingRequest, raised_by: E13_5_1_3 }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    over: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmFundingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11104, name: "Identify links to key initiatives"
// APQC PCF 8.0, element 11104, definition: "Identifying any links that exist between the strategy for knowledge management and any other functional areas. Determine any correlations that exist between the strategic road map for the knowledge management and any other functional areas. Study each function's/unit's attributes."
// Ours, printed from the slots below, name: "Identify each need of the main initiatives that shared knowledge can meet"
// Ours, printed from the slots below, definition: "Identify each need of the main initiatives that shared knowledge can meet, so that the business can tell which needs of the main initiatives that shared knowledge can meet are worth meeting, and when one has been met. Who has it is stated by the strategic initiative record. What is lacking is stated by the KM strategy decision. Whether it is needed or wanted is stated by nothing, because an initiative does not say which knowledge it must have and which it would only like. How often it is felt, and what it costs, is stated by the strategic initiative record. How it is met today is stated by the knowledge article record. That it is real is shown by the strategic initiative record. What would count as met is stated by the strategic initiative record. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the goal and strategic initiative records. It is held to the decision rights record. The capabilities agent performs it. It records the KM strategy decision."
export const e13_5_1_4: Element = {
  id: "13.5.1.4", level: 4, parent: E13_5_1,
  pcf_id: 11104,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: StrategicInitiative, words: "the main initiatives that shared knowledge can meet" }, {
    who: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    lack: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    kind: proposed({ none: "an initiative does not say which knowledge it must have and which it would only like" }, TEMPLATE_DRAFT),
    weight: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    met_today: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    evidence: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    met_when: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11105, name: "Develop core KM methodologies"
// APQC PCF 8.0, element 11105, definition: "Creating core knowledge management procedures and methodologies. Initiate developing a strategy, planning, execution, and improvement."
// Ours, printed from the slots below, name: "Design the process for catching answers while work is done and using them again"
// Ours, printed from the slots below, definition: "Design the process for catching answers while work is done and using them again, so that catching answers while work is done and using them again comes out the same way each time, whoever does the work. What starts it is stated by the support case record, the project record and the postmortem record. What it takes in is stated by the support case record, the project record and the postmortem record. The steps are stated by the KM strategy decision. The rules it is held to are stated by the KM strategy decision. What comes out is stated by the knowledge article record. Whether it goes right is seen from km assessment, which activity 13.5.2.1 computes. Who answers for it is stated by the knowledge article record. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the knowledge article record. It is held to the decision rights record. The capabilities agent performs it. It records the KM strategy decision."
export const e13_5_1_5: Element = {
  id: "13.5.1.5", level: 4, parent: E13_5_1,
  pcf_id: 11105,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: KnowledgeArticle, words: "catching answers while work is done and using them again" }, {
    start: proposed([{ record: SupportCase }, { record: Project }, { record: Postmortem }], TEMPLATE_DRAFT),
    uses: proposed([{ record: SupportCase }, { record: Project }, { record: Postmortem }], TEMPLATE_DRAFT),
    steps: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    rules: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    result: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    watched: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11106, name: "Assess IT needs and engage IT function"
// APQC PCF 8.0, element 11106, definition: "Determining the IT needs for developing the knowledge management strategy, and collaborating with the IT function to implement the strategy. Assess requirements for technologies such as computer hardware, software, electronics, semiconductors, internet, and telecommunications equipment in order to effectively build and implement the strategy for knowledge management."
// Ours, printed from the slots below, name: "Work out each requirement of the systems that hold what the business knows"
// Ours, printed from the slots below, definition: "Work out each requirement of the systems that hold what the business knows, so that whoever makes the systems that hold what the business knows, and whoever checks it, mean the same thing by done. What must hold is stated by a KM IT needs request that activity 13.5.1.6 raises. Where it comes from is stated by the KM strategy decision. What must meet it is stated by the connection record. By when it must hold is stated by nothing, because the request to IT carries no date. That it holds is shown by nothing, because nothing says how a new system is tested against what was asked for. It is changed or dropped only by the decision rights record. It starts when the KM strategy decision is taken. It reads the KM strategy record. It is held to the decision rights record. The capabilities agent performs it. It raises a KM IT needs request."
export const e13_5_1_6: Element = {
  id: "13.5.1.6", level: 4, parent: E13_5_1,
  pcf_id: 11106,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Connection, words: "the systems that hold what the business knows" }, {
    must_hold: proposed({ request: KmItNeedsRequest, raised_by: E13_5_1_6 }, TEMPLATE_DRAFT),
    asked_by: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "the request to IT carries no date" }, TEMPLATE_DRAFT),
    check: proposed({ none: "nothing says how a new system is tested against what was asked for" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmItNeedsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to implement the strategy", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11107, name: "Develop training and communication plans"
// APQC PCF 8.0, element 11107, definition: "Creating plans for KM training plans and conveying the knowledge management strategy within the organization. Create training programs, sessions, and activities in order to familiarize employees and management with the concept of knowledge management."
// Ours, printed from the slots below, name: "Draw up the plan for teaching people to keep and reuse knowledge"
// Ours, printed from the slots below, definition: "Draw up the plan for teaching people to keep and reuse knowledge, so that those who work on teaching people to keep and reuse knowledge reach one result by a date, and each knows their part. The result it is meant to reach is stated by the KM strategy decision. The work that gets there is stated by a KM training request that activity 13.5.1.7 raises. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because the training plan has no field for what it takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. Its other object is the plan for telling people how the business keeps its knowledge, so that those who work on telling people how the business keeps its knowledge reach one result by a date, and each knows their part. The result it is meant to reach is stated by the KM strategy decision. The work that gets there is stated by a KM training request that activity 13.5.1.7 raises. Who does each part is stated by the employee communication record. By when each part is done is stated by the employee communication record. The money and hours it may use are stated by nothing, because no cost is set apart for telling people. What it takes for granted is stated by nothing, because nothing written says what this plan takes for granted. Whether it is on course is seen from km assessment, which activity 13.5.2.1 computes. It is approved only by the decision rights record. It starts when the KM strategy decision is taken. It reads the KM strategy record. It is held to the decision rights record. The capabilities agent performs it. It raises a KM training request."
export const e13_5_1_7: Element = {
  id: "13.5.1.7", level: 4, parent: E13_5_1,
  pcf_id: 11107,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "teaching people to keep and reuse knowledge" }, {
    result: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    work: proposed({ request: KmTrainingRequest, raised_by: E13_5_1_7 }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "the training plan has no field for what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PlanTemplate, { of: EmployeeCommunication, words: "telling people how the business keeps its knowledge" }, {
      result: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
      work: proposed({ request: KmTrainingRequest, raised_by: E13_5_1_7 }, TEMPLATE_DRAFT),
      who: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
      dates: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
      cost: proposed({ none: "no cost is set apart for telling people" }, TEMPLATE_DRAFT),
      assumptions: proposed({ none: "nothing written says what this plan takes for granted" }, TEMPLATE_DRAFT),
      progress: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("familiarize employees", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11108, name: "Develop change management approaches"
// APQC PCF 8.0, element 11108, definition: "Creating approaches for effectively administering the changes in knowledge management. Design an approach that transforms individuals, teams, and the organization to a desired future state represented by the change."
// Ours, printed from the slots below, name: "Design the process for bringing people over to a new way of keeping knowledge"
// Ours, printed from the slots below, definition: "Design the process for bringing people over to a new way of keeping knowledge, so that bringing people over to a new way of keeping knowledge comes out the same way each time, whoever does the work. What starts it is stated by the KM approaches decision. What it takes in is stated by the change request record and the strategic initiative record. The steps are stated by the KM strategy decision. The rules it is held to are stated by the decision rights record. What comes out is stated by the change request record. Whether it goes right is seen from change adoption, which activity 13.4.3.4 computes. Who answers for it is stated by nothing, because the strategy names no one person who leads people through the change. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the KM strategy and strategic initiative records. It is held to the decision rights record. The capabilities agent performs it. It records the KM strategy decision."
export const e13_5_1_8: Element = {
  id: "13.5.1.8", level: 4, parent: E13_5_1,
  pcf_id: 11108,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("design", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ChangeRequest, words: "bringing people over to a new way of keeping knowledge" }, {
    start: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ChangeRequest }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    steps: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "the strategy names no one person who leads people through the change" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KmStrategyDecision, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11109, name: "Develop strategic measures and indicators"
// APQC PCF 8.0, element 11109, definition: "Establishing measures and indicators for evaluating the performance of the knowledge management function. Define key performance indicators such as the amount of knowledge assets created and number of knowledge projects undertaken."
// Ours, printed from the slots below, name: "Define each metric of keeping and reusing what the business knows"
// Ours, printed from the slots below, definition: "Define each metric of keeping and reusing what the business knows, so that how keeping and reusing what the business knows is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the KM strategy decision is taken. It reads the goal and KM strategy records. It is held to the decision rights record. The capabilities agent performs it. It writes the metric record."
export const e13_5_1_9: Element = {
  id: "13.5.1.9", level: 4, parent: E13_5_1,
  pcf_id: 11109,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: KnowledgeArticle, words: "keeping and reusing what the business knows" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: KmStrategyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
