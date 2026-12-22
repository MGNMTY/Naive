// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1, E8_1_2_2, E8_1_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, DesignTemplate, GoalTemplate, IdeaTemplate, InformationTemplate, PlanTemplate, RequirementTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItLandscapeComputation = owed("it-landscape", "computation", "a computation with no module yet");
const ItBusinessCaseDecision = owed("it-business-case", "decision", "a decision kind with no module yet", "IT business case");
const TransformationRoadmapDocument = owed("transformation-roadmap", "document-kind", "a document kind with no module yet", "transformation roadmap");
const ItLandscape = owed("it-landscape", "record-type", "a derived record type with no module yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const OpportunityRaised = owed("opportunity-raised", "trigger", "an event with no module yet", "an opportunity is raised");
const RequirementRaised = owed("requirement-raised", "trigger", "an event with no module yet", "a requirement is raised");

// APQC PCF 8.0, element 20623, name: "Provide IT transformation guidance"
// APQC PCF 8.0, element 20623, definition: "Understanding the necessity of IT transformation for the business. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Collect and analyze customer requirements. Identify opportunities and prioritize outcomes. Develop and support business case for transformation. Develop transformation plan and roadmap."
// Ours, printed from the slots below, name: "Guide the decision about which changes to IT to pay for"
// Ours, printed from the slots below, definition: "Guide the decision about which changes to IT to pay for, so that the choice about which changes to IT to pay for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT business case decision. What could be chosen is stated by the IT business case decision. The options are judged by the goal record and the requirement record. What is known about each option is stated by it landscape, which activity 8.1.2.2 computes, the spend register record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the IT business case decision and the transformation roadmap record. It starts when a requirement is raised or an opportunity is raised. It reads the requirement, service request, it landscape, budget, spend register, goal and project records. It is held to the decision rights record. The IT agent performs it. It records the IT business case decision. It compiles transformation roadmap."
export const e8_1_4: Element = {
  id: "8.1.4", level: 3, parent: E8_1,
  pcf_id: 20623,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.62), content: proposed("guide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ItBusinessCaseDecision, words: "which changes to IT to pay for" }, {
    question: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: Requirement }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ItLandscapeComputation, from: E8_1_2_2 }, { record: SpendRegister }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ItBusinessCaseDecision }, { record: TransformationRoadmapDocument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItBusinessCaseDecision, type: "stored", place: "inside" },
    { record: TransformationRoadmapDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Project, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RequirementRaised },
    { kind: "event", ref: OpportunityRaised },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20624, name: "Develop IT transformation plans"
// APQC PCF 8.0, element 20624, definition: "Developing a robust plan to replace or upgrade an organization's information technology systems. Understanding the business need of IT transformation from current to an expected state for the business. Developing a strategic plan for IT operating model, governance, service delivery, and workforce transformation."
// Ours, printed from the slots below, name: "Make the plan for changing IT to meet one need"
// Ours, printed from the slots below, definition: "Make the plan for changing IT to meet one need, so that those who work on changing IT to meet one need reach one result by a date, and each knows their part. The result it is meant to reach is stated by the requirement record and the goal record. The work that gets there is stated by the IT business case decision. Who does each part is stated by the IT business case decision. By when each part is done is stated by the requirement record. The money and hours it may use are stated by the IT business case decision. What it takes for granted is stated by it landscape, which activity 8.1.2.2 computes and the IT business case decision. Whether it is on course is seen from the IT business case decision. It is approved only by the decision rights record. It starts when a requirement is raised or an opportunity is raised. It reads the requirement, it landscape and goal records. It is held to the decision rights record. The IT agent performs it. It records the IT business case decision."
export const e8_1_4_1: Element = {
  id: "8.1.4.1", level: 4, parent: E8_1_4,
  pcf_id: 20624,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ItBusinessCaseDecision, words: "changing IT to meet one need" }, {
    result: proposed([{ record: Requirement }, { record: Goal }], TEMPLATE_DRAFT),
    work: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    who: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    dates: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    cost: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    assumptions: proposed([{ computed: ItLandscapeComputation, from: E8_1_2_2 }, { decision: ItBusinessCaseDecision }], TEMPLATE_DRAFT),
    progress: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItBusinessCaseDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20625, name: "Collect IT customer requirements"
// APQC PCF 8.0, element 20625, definition: "Identifying existing or potential IT gaps between the expected business performance levels and current business outcomes."
// Ours, printed from the slots below, name: "Collect each requirement of a change to IT"
// Ours, printed from the slots below, definition: "Collect each requirement of a change to IT, so that whoever makes a change to IT, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the service request record and the requirement record. What must meet it is stated by the IT business case decision. By when it must hold is stated by the requirement record and the service request record. That it holds is shown by the requirement record. It is changed or dropped only by the requirement record. It starts when a requirement is raised or an opportunity is raised. It reads the requirement and service request records. It is held to the decision rights record. The IT agent performs it. It records the IT business case decision."
export const e8_1_4_2: Element = {
  id: "8.1.4.2", level: 4, parent: E8_1_4,
  pcf_id: 20625,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Requirement, words: "a change to IT" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: ServiceRequest }, { record: Requirement }], TEMPLATE_DRAFT),
    met_by: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    due: proposed([{ record: Requirement }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItBusinessCaseDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20937, name: "Analyze IT customer requirements"
// APQC PCF 8.0, element 20937, definition: "Assessing identified IT gaps to plan for remediation efforts to allow outcomes to meet established performance levels."
// Ours, printed from the slots below, name: "Make the assessment of the fit between today's systems and what people ask of them"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between today's systems and what people ask of them, so that whether the fit between today's systems and what people ask of them is good enough is known from evidence, and something is done about it. What is looked at is stated by it landscape, which activity 8.1.2.2 computes. It is held against the requirement record. The evidence is stated by the configuration item record and the connection record. What was found is stated by the IT business case decision. Who judges is stated by the decision rights record. What is done about it is stated by the IT business case decision. It starts when a requirement is raised or an opportunity is raised. It reads the requirement and it landscape records. It is held to the decision rights record. The IT agent performs it. It records the IT business case decision."
export const e8_1_4_3: Element = {
  id: "8.1.4.3", level: 4, parent: E8_1_4,
  pcf_id: 20937,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.54), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Requirement, words: "the fit between today's systems and what people ask of them" }, {
    of: proposed({ computed: ItLandscapeComputation, from: E8_1_2_2 }, TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItBusinessCaseDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet established performance levels", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20626, name: "Identify and prioritize IT opportunities"
// APQC PCF 8.0, element 20626, definition: "Identifying IT opportunities on the basis of collection and analysis of IT customer requirements, then prioritize the identified IT opportunities on the basis of their importance."
// Ours, printed from the slots below, name: "Find and rank each idea for a better use of IT"
// Ours, printed from the slots below, definition: "Find and rank each idea for a better use of IT, so that a good idea for a better use of IT is not lost, and a weak one is dropped early. The thing itself is stated by the IT business case decision. Who had it is stated by the service request record and the requirement record. The need it would meet is stated by the requirement record. What it could be worth is stated by the goal record and the IT business case decision. The cheapest way to find out is stated by nothing, because no record says what the cheapest trial of an idea would be. Whether it is taken up, kept or dropped is stated by the IT business case decision. It starts when a requirement is raised or an opportunity is raised. It reads the requirement, it landscape and goal records. It is held to the decision rights record. The IT agent performs it. It records the IT business case decision."
export const e8_1_4_4: Element = {
  id: "8.1.4.4", level: 4, parent: E8_1_4,
  pcf_id: 20626,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("find and rank", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: ItBusinessCaseDecision, words: "a better use of IT" }, {
    what: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    from: proposed([{ record: ServiceRequest }, { record: Requirement }], TEMPLATE_DRAFT),
    need: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    worth: proposed([{ record: Goal }, { decision: ItBusinessCaseDecision }], TEMPLATE_DRAFT),
    test: proposed({ none: "no record says what the cheapest trial of an idea would be" }, TEMPLATE_DRAFT),
    fate: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItBusinessCaseDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20627, name: "Facilitate solution design activities"
// APQC PCF 8.0, element 20627, definition: "Providing a plan of action to provide solution to IT customers. The solution design should be based on the collection and analysis of IT customer requirements."
// Ours, printed from the slots below, name: "Work out the design of the answer to an IT need"
// Ours, printed from the slots below, definition: "Work out the design of the answer to an IT need, so that whoever makes the answer to an IT need knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the IT business case decision and it landscape, which activity 8.1.2.2 computes. How it behaves in use is stated by the IT business case decision. What it must stay within is stated by the constraints record and the architecture principle record. Why this was chosen is stated by the IT business case decision. That it works is shown by the requirement record. It is approved only by the decision rights record. It starts when a requirement is raised or an opportunity is raised. It reads the IT business case, requirement and it landscape records. It is held to the decision rights record. The IT agent performs it. It records the IT business case decision."
export const e8_1_4_5: Element = {
  id: "8.1.4.5", level: 4, parent: E8_1_4,
  pcf_id: 20627,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ItBusinessCaseDecision, words: "the answer to an IT need" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ decision: ItBusinessCaseDecision }, { computed: ItLandscapeComputation, from: E8_1_2_2 }], TEMPLATE_DRAFT),
    behaves: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Constraints }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    why: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItBusinessCaseDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItBusinessCaseDecision, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20628, name: "Prioritize IT outcomes"
// APQC PCF 8.0, element 20628, definition: "Prioritizing IT outcomes based on need, effectiveness, and efficiency."
// Ours, printed from the slots below, name: "Rank each goal for a change to IT"
// Ours, printed from the slots below, definition: "Rank each goal for a change to IT, so that everyone working on a change to IT can tell what is meant to become true, and whether it has. What is true once it is met is stated by the IT business case decision. The figure that shows it is stated by the IT business case decision. The date it is meant for is stated by the IT business case decision. Who answers for it is stated by the IT business case decision. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a requirement is raised or an opportunity is raised. It reads the IT business case and goal records. It is held to the decision rights record. The IT agent performs it. It records the IT business case decision."
export const e8_1_4_6: Element = {
  id: "8.1.4.6", level: 4, parent: E8_1_4,
  pcf_id: 20628,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("rank", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Goal, words: "a change to IT" }, {
    true_when: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    measure: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    due: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    owner: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItBusinessCaseDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItBusinessCaseDecision, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20629, name: "Develop business cases"
// APQC PCF 8.0, element 20629, definition: "Create a business case with value proposition indicating current situation, proposed solution, financial analysis, and measurable benefits to the IT customers."
// Ours, printed from the slots below, name: "Draft the decision about a single change to IT weighed against its cost"
// Ours, printed from the slots below, definition: "Draft the decision about a single change to IT weighed against its cost, so that the choice about a single change to IT weighed against its cost is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT business case decision. What could be chosen is stated by the IT business case decision. The options are judged by the goal record. What is known about each option is stated by the requirement record, it landscape, which activity 8.1.2.2 computes, the spend register record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the IT business case decision. It starts when a requirement is raised or an opportunity is raised. It reads the requirement, it landscape, budget, spend register and goal records. It is held to the decision rights record. The IT agent performs it. It records the IT business case decision."
export const e8_1_4_7: Element = {
  id: "8.1.4.7", level: 4, parent: E8_1_4,
  pcf_id: 20629,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draft", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ItBusinessCaseDecision, words: "a single change to IT weighed against its cost" }, {
    question: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Requirement }, { computed: ItLandscapeComputation, from: E8_1_2_2 }, { record: SpendRegister }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItBusinessCaseDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20630, name: "Support business case"
// APQC PCF 8.0, element 20630, definition: "Supporting business case with supporting research, business analysis, and background information on IT transformation."
// Ours, printed from the slots below, name: "Gather the information about a change to IT that waits for a decision"
// Ours, printed from the slots below, definition: "Gather the information about a change to IT that waits for a decision, so that anyone who may see it can rely on what is on record about a change to IT that waits for a decision. What it says is stated by the IT business case decision. Where it comes from is stated by the requirement record, it landscape, which activity 8.1.2.2 computes, the budget record and the spend register record. What it is used for is stated by the IT business case decision. That it is right is shown by nothing, because no record says who checked the facts behind a business case. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because no record says how long the facts behind a decided case are kept. It starts when a requirement is raised or an opportunity is raised. It reads the IT business case, requirement, it landscape, budget and spend register records. It is held to the decision rights record. The IT agent performs it. It records the IT business case decision."
export const e8_1_4_8: Element = {
  id: "8.1.4.8", level: 4, parent: E8_1_4,
  pcf_id: 20630,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ItBusinessCaseDecision, words: "a change to IT that waits for a decision" }, {
    holds: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    source: proposed([{ record: Requirement }, { computed: ItLandscapeComputation, from: E8_1_2_2 }, { record: Budget }, { record: SpendRegister }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says who checked the facts behind a business case" }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long the facts behind a decided case are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItBusinessCaseDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItBusinessCaseDecision, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20631, name: "Develop transformation roadmap"
// APQC PCF 8.0, element 20631, definition: "Creating a blueprint for execution of IT transformation from the existing state to the planned organizational structure based on the value proposition and projected business growth."
// Ours, printed from the slots below, name: "Draw up the schedule for the changes to IT that were approved"
// Ours, printed from the slots below, definition: "Draw up the schedule for the changes to IT that were approved, so that everyone and everything the changes to IT that were approved needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the IT business case decision and the project record. When each item starts and ends is stated by the project record. Who and what each item needs is stated by the project record. What must come before what is stated by the transformation roadmap record. What gives way when two collide is stated by nothing, because no record says which change waits when two need the same people or money. An item is moved only by the decision rights record. It starts when the IT business case decision is taken. It reads the IT business case and project records. It is held to the decision rights record. The IT agent performs it. It compiles transformation roadmap."
export const e8_1_4_9: Element = {
  id: "8.1.4.9", level: 4, parent: E8_1_4,
  pcf_id: 20631,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Project, words: "the changes to IT that were approved" }, {
    items: proposed([{ decision: ItBusinessCaseDecision }, { record: Project }], TEMPLATE_DRAFT),
    times: proposed({ record: Project }, TEMPLATE_DRAFT),
    uses: proposed({ record: Project }, TEMPLATE_DRAFT),
    order: proposed({ record: TransformationRoadmapDocument }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which change waits when two need the same people or money" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TransformationRoadmapDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItBusinessCaseDecision, place: "inside" },
    { record: Project, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
