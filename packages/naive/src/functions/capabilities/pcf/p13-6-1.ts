// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_3_4, E13_4_3, E13_5_3, E13_6, E13_6_1, E13_6_1_3, E13_6_1_5, E13_6_1_8, E13_6_2, E13_6_4, E13_6_4_3, E13_6_4_6, E13_6_5, E13_6_6, E13_6_7, E13_8_4 } from "./handles.ts";
import { E10_2_4, E10_3_3 } from "../../assets/pcf/handles.ts";
import { E12_5_4 } from "../../external-relationships/pcf/handles.ts";
import { E8_6_4 } from "../../it/pcf/handles.ts";
import { E3_3_9 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { BudgetTemplate, GoalTemplate, Governance, InformationTemplate, MetricTemplate, PlanTemplate, ProcessTemplate, RequirementTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../records/types/publications.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContentAuditComputation = owed("content-audit", "computation", "a computation with no module yet");
const ContentIntelligenceComputation = owed("content-intelligence", "computation", "a computation with no module yet");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const ContentStrategyDecision = owed("content-strategy", "decision", "a decision kind with no module yet", "content strategy");
const ContentSystemsOfRecordDecision = owed("content-systems-of-record", "decision", "a decision kind with no module yet", "content systems of record");
const ContentIntelligence = owed("content-intelligence", "record-type", "a derived record type with no module yet");
const EmployeeCommunication = owed("employee-communication", "record-type", "the function views name it; its schema is not built");
const ContentFundingRequest = owed("content-funding", "request", "a request kind with no module yet", "content funding");
const ContentItNeedsRequest = owed("content-it-needs", "request", "a request kind with no module yet", "content IT needs");
const FixNonComplianceRequest = owed("fix-non-compliance", "request", "a request kind with no module yet", "fix non-compliance");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ContentIntelligenceGapFound = owed("content-intelligence-gap-found", "trigger", "an event with no module yet", "content intelligence shows a gap");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");

// APQC PCF 8.0, element 21647, name: "Define content management strategy"
// APQC PCF 8.0, element 21647, definition: "Establishing a foundational plan that guides how an organization manages its content through the content lifecycle. Outlining the strategy for organizing, delivering, and facilitating access to enterprise content."
// Ours, printed from the slots below, name: "Set the strategy for the content the business keeps"
// Ours, printed from the slots below, definition: "Set the strategy for the content the business keeps, so that the separate choices about the content the business keeps pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by content intelligence, which activity 13.6.1.8 computes. The approach chosen is stated by the content strategy decision. What it chooses not to do is stated by the content strategy decision. Why it should work is stated by the support case record and the publications record. Whether it works is seen from the metric reading record. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or content intelligence shows a gap. It reads the knowledge article, publications and support case records. It is held to the publication policy and decision rights records. The capabilities agent performs it. It writes the metric record. It records the content strategy decision. It raises a content funding request and a content IT needs request. It computes content intelligence."
export const e13_6_1: Element = {
  id: "13.6.1", level: 3, parent: E13_6,
  pcf_id: 21647,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: KnowledgeArticle, words: "the content the business keeps" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    approach: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: SupportCase }, { record: Publications }], TEMPLATE_DRAFT),
    progress: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContentStrategyDecision, type: "stored", place: "inside" },
    { record: ContentIntelligence, type: "computed", place: "inside", by: ContentIntelligenceComputation },
    { record: ContentFundingRequest, type: "stored", place: "inside" },
    { record: ContentItNeedsRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ContentIntelligenceGapFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_5,"kind":"control"},{"to":E3_3_9,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_6_6,"kind":"control"},{"to":E13_6_7,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E10_3_3,"kind":"control"},{"to":E13_3_4,"kind":"control"},{"to":E13_4_3,"kind":"control"},{"to":E13_8_4,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E12_5_4,"kind":"control"},{"to":E13_5_3,"kind":"control"},{"to":E13_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 21648, name: "Establish content management objectives"
// APQC PCF 8.0, element 21648, definition: "Establishing objectives for content management that enhance the organization and accessibility of enterprise content. Objectives can include curation, findability, consistency, user-centric design, lifecycle management, governance and roles, quality assurance, and measurement and evaluation."
// Ours, printed from the slots below, name: "Set each goal for the content the business keeps"
// Ours, printed from the slots below, definition: "Set each goal for the content the business keeps, so that everyone working on the content the business keeps can tell what is meant to become true, and whether it has. What is true once it is met is stated by the content strategy decision. The figure that shows it is stated by the metric record. The date it is meant for is stated by nothing, because the content strategy gives no date for each goal. Who answers for it is stated by the content strategy decision. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the intake of a new business is finished or content intelligence shows a gap. It reads the content intelligence and knowledge article records. It is held to the decision rights record. The founder performs it. It records the content strategy decision."
export const e13_6_1_1: Element = {
  id: "13.6.1.1", level: 4, parent: E13_6_1,
  pcf_id: 21648,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: KnowledgeArticle, words: "the content the business keeps" }, {
    true_when: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    measure: proposed({ record: Metric }, TEMPLATE_DRAFT),
    due: proposed({ none: "the content strategy gives no date for each goal" }, TEMPLATE_DRAFT),
    owner: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContentStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContentIntelligence, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_6_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21649, name: "Develop content management governance model"
// APQC PCF 8.0, element 21649, definition: "Establishing a structured framework with roles and responsibilities to oversee and guide content management practices within an organization to ensure content is managed consistently, remains high-quality, meets the needs of users, and enhances the overall content management strategy."
// Ours, printed from the slots below, name: "Set up the governance of the content the business keeps"
// Ours, printed from the slots below, definition: "Set up the governance of the content the business keeps, so that decisions about the content the business keeps are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the content strategy decision, the content systems of record decision and the access and retention decision. Who holds each decision is stated by the decision rights record and the publication policy record. Each decision is held to the publication policy record. Whether the rules are kept is seen from content audit, which activity 13.6.4.3 computes. A broken rule is answered by a request to fix non-compliance that activity 13.6.4.6 raises. The governance itself changes only by the decision rights record. It starts when the intake of a new business is finished or content intelligence shows a gap. It reads the knowledge article and publications records. It is held to the decision rights and publication policy records. The founder performs it. It records the content strategy decision."
export const e13_6_1_2: Element = {
  id: "13.6.1.2", level: 4, parent: E13_6_1,
  pcf_id: 21649,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: KnowledgeArticle, words: "the content the business keeps" }, {
    decisions: proposed([{ decision: ContentStrategyDecision }, { decision: ContentSystemsOfRecordDecision }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    rules: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    watching: proposed({ computed: ContentAuditComputation, from: E13_6_4_3 }, TEMPLATE_DRAFT),
    remedy: proposed({ request: FixNonComplianceRequest, raised_by: E13_6_4_6 }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContentStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E13_6_1 },
    { ref: PublicationPolicy, source: E13_6_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure content is managed consistently", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21650, name: "Develop content management funding models"
// APQC PCF 8.0, element 21650, definition: "Defining funding approaches for content management activities, capabilities, and infrastructure to support sustainable operations, investment prioritization, and alignment with organizational objectives."
// Ours, printed from the slots below, name: "Work out the budget for writing, storing and looking after content"
// Ours, printed from the slots below, definition: "Work out the budget for writing, storing and looking after content, so that what is spent on writing, storing and looking after content is decided before it is spent. What the money is for is stated by the content strategy decision. How much is stated by a content funding request that activity 13.6.1.3 raises. The period it covers is stated by the budget record. What has been spent is seen from the spend register record. What follows when it is overspent is stated by the policy record. It is approved, and changed, only by the decision rights record. It starts when the content strategy decision is taken. It reads the content strategy record. It is held to the publication policy and decision rights records. The capabilities agent performs it. It raises a content funding request."
export const e13_6_1_3: Element = {
  id: "13.6.1.3", level: 4, parent: E13_6_1,
  pcf_id: 21650,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: KnowledgeArticle, words: "writing, storing and looking after content" }, {
    for: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    amount: proposed({ request: ContentFundingRequest, raised_by: E13_6_1_3 }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    over: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContentFundingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ContentStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support sustainable operations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21651, name: "Develop core content management methodologies"
// APQC PCF 8.0, element 21651, definition: "Identifying and implementing content management methodologies to effectively store, deliver, and facilitate access to enterprise content. Core methodologies may include prioritization of critical or high-value content, findability to ensure ease of locating relevant content, content lifecycle management, standardization of content creation, review and access, collaboration, and technology integration."
// Ours, printed from the slots below, name: "Design the process for choosing which content matters most and making it easy to find"
// Ours, printed from the slots below, definition: "Design the process for choosing which content matters most and making it easy to find, so that choosing which content matters most and making it easy to find comes out the same way each time, whoever does the work. What starts it is stated by content intelligence, which activity 13.6.1.8 computes. What it takes in is stated by the knowledge article record. The steps are stated by the content strategy decision. The rules it is held to are stated by the content strategy decision. What comes out is stated by the knowledge article record. Whether it goes right is seen from content intelligence, which activity 13.6.1.8 computes. Who answers for it is stated by the content strategy decision. It starts when the intake of a new business is finished or content intelligence shows a gap. It reads the knowledge article and content intelligence records. It is held to the publication policy and decision rights records. The capabilities agent performs it. It records the content strategy decision."
export const e13_6_1_4: Element = {
  id: "13.6.1.4", level: 4, parent: E13_6_1,
  pcf_id: 21651,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("design", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: KnowledgeArticle, words: "choosing which content matters most and making it easy to find" }, {
    start: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    uses: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    steps: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    rules: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    result: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    owner: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContentStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: ContentIntelligence, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to effectively store , deliver , and facilitate access to enterprise content", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21652, name: "Assess content management IT needs and engage IT function"
// APQC PCF 8.0, element 21652, definition: "Assessing technology requirements for content management and collaborating with the IT function to align systems, integration, security, and support with content management needs. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Work out each requirement of the systems that hold content"
// Ours, printed from the slots below, definition: "Work out each requirement of the systems that hold content, so that whoever makes the systems that hold content, and whoever checks it, mean the same thing by done. What must hold is stated by a content IT needs request that activity 13.6.1.5 raises. Where it comes from is stated by the content strategy decision. What must meet it is stated by the connection record. By when it must hold is stated by nothing, because the request to IT carries no date. That it holds is shown by nothing, because nothing says how a new system is tested against what was asked for. It is changed or dropped only by the decision rights record. It starts when the content strategy decision is taken. It reads the content strategy record. It is held to the publication policy and decision rights records. The capabilities agent performs it. It raises a content IT needs request."
export const e13_6_1_5: Element = {
  id: "13.6.1.5", level: 4, parent: E13_6_1,
  pcf_id: 21652,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Connection, words: "the systems that hold content" }, {
    must_hold: proposed({ request: ContentItNeedsRequest, raised_by: E13_6_1_5 }, TEMPLATE_DRAFT),
    asked_by: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "the request to IT carries no date" }, TEMPLATE_DRAFT),
    check: proposed({ none: "nothing says how a new system is tested against what was asked for" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContentItNeedsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ContentStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21653, name: "Develop content management training and communication plans"
// APQC PCF 8.0, element 21653, definition: "Developing training, change and communication plans to support the organization's content management practices. Define target audiences, required competencies, learning objectives, and delivery methods to ensure consistent understanding and adoption of content standards, tools, and workflows. Create communication strategies to promote awareness of content governance, reinforce expectations, and inform stakeholders of process updates, system changes, and best practices. Coordinate with internal partners to design training materials, schedule learning sessions, and disseminate communications that enable effective and compliant content creation, storage, use, and lifecycle management. Monitor participation, evaluate effectiveness, and continuously improve based on feedback and evolving organizational needs."
// Ours, printed from the slots below, name: "Draw up the plan for teaching people to write and use content by the rules"
// Ours, printed from the slots below, definition: "Draw up the plan for teaching people to write and use content by the rules, so that those who work on teaching people to write and use content by the rules reach one result by a date, and each knows their part. The result it is meant to reach is stated by the content strategy decision. The work that gets there is stated by nothing, because the ask goes to Human Capital and no request carries it yet. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because the training plan has no field for what it takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. Its other object is the plan for telling people when the content rules change, so that those who work on telling people when the content rules change reach one result by a date, and each knows their part. The result it is meant to reach is stated by the content strategy decision. The work that gets there is stated by nothing, because the ask goes to Human Capital and no request carries it yet. Who does each part is stated by the employee communication record. By when each part is done is stated by the employee communication record. The money and hours it may use are stated by nothing, because no cost is set apart for telling people. What it takes for granted is stated by nothing, because nothing written says what this plan takes for granted. Whether it is on course is seen from content intelligence, which activity 13.6.1.8 computes. It is approved only by the decision rights record. It starts when the content strategy decision is taken. It reads the content strategy record. It is held to the publication policy and decision rights records. The capabilities agent performs it."
export const e13_6_1_6: Element = {
  id: "13.6.1.6", level: 4, parent: E13_6_1,
  pcf_id: 21653,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "teaching people to write and use content by the rules" }, {
    result: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    work: proposed({ none: "the ask goes to Human Capital and no request carries it yet" }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "the training plan has no field for what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PlanTemplate, { of: EmployeeCommunication, words: "telling people when the content rules change" }, {
      result: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
      work: proposed({ none: "the ask goes to Human Capital and no request carries it yet" }, TEMPLATE_DRAFT),
      who: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
      dates: proposed({ record: EmployeeCommunication }, TEMPLATE_DRAFT),
      cost: proposed({ none: "no cost is set apart for telling people" }, TEMPLATE_DRAFT),
      assumptions: proposed({ none: "nothing written says what this plan takes for granted" }, TEMPLATE_DRAFT),
      progress: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: hole("the design asks training and communication of Human Capital, and the process lists no request that carries it"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: ContentStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure consistent understanding", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21655, name: "Develop strategic measures and indicators for content management"
// APQC PCF 8.0, element 21655, definition: "Defining and implementing performance measures to assess the effectiveness and strategic value of content management practices. Align indicators with organizational goals, governance requirements, and user needs. Specify data sources, measurement methods, and reporting cadences to provide reliable insight into content quality, accessibility, utilization, and lifecycle compliance. Collaborate with stakeholders to validate metric definitions, integrate measures into dashboards, and set expectations for monitoring and improvement. Periodically review and refine measures in response to changing priorities and requirements."
// Ours, printed from the slots below, name: "Define each metric of the content the business keeps"
// Ours, printed from the slots below, definition: "Define each metric of the content the business keeps, so that how the content the business keeps is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the content strategy decision is taken. It reads the content strategy record. It is held to the publication policy and decision rights records. The capabilities agent performs it. It writes the metric record."
export const e13_6_1_7: Element = {
  id: "13.6.1.7", level: 4, parent: E13_6_1,
  pcf_id: 21655,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: KnowledgeArticle, words: "the content the business keeps" }, {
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
  inputs: proposed([{ record: ContentStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide reliable insight into content quality , accessibility , utilization , and lifecycle compliance", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21711, name: "Manage content intelligence and insights"
// APQC PCF 8.0, element 21711, definition: "Monitor and analyze content ecosystem performance to understand search behavior, user intent, knowledge gaps, content effectiveness, and content lifecycle health. Use content usage patterns and derived insights to identify emerging needs, anticipate gaps, recommend updates or new content, and continuously optimize the relevance, quality, and accessibility of the content ecosystem. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)"
// Ours, printed from the slots below, name: "Gather the information about which content people look for, use and fail to find"
// Ours, printed from the slots below, definition: "Gather the information about which content people look for, use and fail to find, so that anyone who may see it can rely on what is on record about which content people look for, use and fail to find. What it says is stated by content intelligence, which activity 13.6.1.8 computes. Where it comes from is stated by the knowledge article record, the publications record and the support case record. What it is used for is stated by the content strategy decision. That it is right is shown by nothing, because nothing checks these figures a second time. Who may see and change it is stated by nothing, because nothing says who may see these figures. How long it is kept is stated by nothing, because the figures are worked out again on each reading and never stored. It starts when the intake of a new business is finished or content intelligence shows a gap. It reads the knowledge article, publications and support case records. It is held to the publication policy and decision rights records. The capabilities agent performs it. It computes content intelligence."
export const e13_6_1_8: Element = {
  id: "13.6.1.8", level: 4, parent: E13_6_1,
  pcf_id: 21711,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.65), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: KnowledgeArticle, words: "which content people look for, use and fail to find" }, {
    holds: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    source: proposed([{ record: KnowledgeArticle }, { record: Publications }, { record: SupportCase }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks these figures a second time" }, TEMPLATE_DRAFT),
    access: proposed({ none: "nothing says who may see these figures" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "the figures are worked out again on each reading and never stored" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContentIntelligence, type: "computed", place: "inside", by: ContentIntelligenceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to understand search behavior", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
