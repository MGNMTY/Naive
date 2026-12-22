// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1_5, E8_2_5, E8_3_8, E8_4, E8_4_1, E8_4_1_3, E8_4_3_2, E8_5_5, E8_7_6, E8_7_7, E8_7_8 } from "./handles.ts";
import { E13_6_4, E13_8_4 } from "../../capabilities/pcf/handles.ts";
import { E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { E5_3_2, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, GoalTemplate, Governance, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DataCapabilityComputation = owed("data-capability", "computation", "a computation with no module yet");
const DataLifecycleConformanceComputation = owed("data-lifecycle-conformance", "computation", "a computation with no module yet");
const DataObjectivesAndGovernanceDecision = owed("data-objectives-and-governance", "decision", "a decision kind with no module yet", "data objectives and governance");
const DataCapability = owed("data-capability", "record-type", "a derived record type with no module yet");
const SystemOfRecord = owed("system-of-record", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const GoalNeedsMissingData = owed("goal-needs-missing-data", "trigger", "an event with no module yet", "a goal needs data the business does not hold");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");

// APQC PCF 8.0, element 20766, name: "Define business information and analytics strategy"
// APQC PCF 8.0, element 20766, definition: "Create an organization-wide strategy for the IT function by combining skills, technologies, applications, and processes in order to attain organizations objectives. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Set the strategy for using data to reach the business's goals"
// Ours, printed from the slots below, definition: "Set the strategy for using data to reach the business's goals, so that the separate choices about using data to reach the business's goals pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by data capability, which activity 8.4.1.3 computes. The approach chosen is stated by the data objectives and governance decision. What it chooses not to do is stated by the data objectives and governance decision. Why it should work is stated by the requirement record and the system of record. Whether it works is seen from data capability, which activity 8.4.1.3 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or a goal needs data the business does not hold. It reads the goal, requirement, system of record and connection records. It is held to the decision rights record. The IT agent performs it. It records the data objectives and governance decision. It computes data capability."
export const e8_4_1: Element = {
  id: "8.4.1", level: 3, parent: E8_4,
  pcf_id: 20766,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: DataObjectivesAndGovernanceDecision, words: "using data to reach the business's goals" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ computed: DataCapabilityComputation, from: E8_4_1_3 }, TEMPLATE_DRAFT),
    approach: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Requirement }, { record: SystemOfRecord }], TEMPLATE_DRAFT),
    progress: proposed({ computed: DataCapabilityComputation, from: E8_4_1_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DataObjectivesAndGovernanceDecision, type: "stored", place: "inside" },
    { record: DataCapability, type: "computed", place: "inside", by: DataCapabilityComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: GoalNeedsMissingData },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("attain organizations objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E7_7_8,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_1_5,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_8_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20767, name: "Establish data, information, and analytic objectives"
// APQC PCF 8.0, element 20767, definition: "Implementing strategies for securing and ensuring the privacy of data flows throughout the organization. Create protocols and guidelines for individual IT components. Outline analytic objectives in order to avoid misuse of information."
// Ours, printed from the slots below, name: "Set each goal for what the business wants to learn from its data"
// Ours, printed from the slots below, definition: "Set each goal for what the business wants to learn from its data, so that everyone working on what the business wants to learn from its data can tell what is meant to become true, and whether it has. What is true once it is met is stated by the data objectives and governance decision. The figure that shows it is stated by data capability, which activity 8.4.1.3 computes. The date it is meant for is stated by the goal record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the intake of a new business is finished or a goal needs data the business does not hold. It reads the goal, requirement and data capability records. It is held to the decision rights record. The founder performs it. It records the data objectives and governance decision."
export const e8_4_1_1: Element = {
  id: "8.4.1.1", level: 4, parent: E8_4_1,
  pcf_id: 20767,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Goal, words: "what the business wants to learn from its data" }, {
    true_when: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    measure: proposed({ computed: DataCapabilityComputation, from: E8_4_1_3 }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DataObjectivesAndGovernanceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: DataCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("avoid misuse of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20768, name: "Establish data, information, and analytic governance"
// APQC PCF 8.0, element 20768, definition: "Creating a set of guidelines that ensure effective and efficient use of IT. Define data, information, and analytic governance to reach the organization's goal."
// Ours, printed from the slots below, name: "Set up the governance of what data the business holds and who may move it"
// Ours, printed from the slots below, definition: "Set up the governance of what data the business holds and who may move it, so that decisions about what data the business holds and who may move it are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the data objectives and governance decision. Who holds each decision is stated by the decision rights record. Each decision is held to the policy record. Whether the rules are kept is seen from data lifecycle conformance, which activity 8.4.3.2 computes. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when the intake of a new business is finished or a goal needs data the business does not hold. It reads the system of record and data capability records. It is held to the decision rights record. The founder performs it. It records the data objectives and governance decision."
export const e8_4_1_2: Element = {
  id: "8.4.1.2", level: 4, parent: E8_4_1,
  pcf_id: 20768,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: DataObjectivesAndGovernanceDecision, words: "what data the business holds and who may move it" }, {
    decisions: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    watching: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DataObjectivesAndGovernanceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SystemOfRecord, place: "inside" },
    { record: DataCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20769, name: "Access IT data/analytic capabilities"
// APQC PCF 8.0, element 20769, definition: "Determining the request for data accessibility and analysis. Review the details based on internal data security policies and permit data access only if internal policies and data access parameters are met."
// Ours, printed from the slots below, name: "Measure the capability for answering questions from data"
// Ours, printed from the slots below, definition: "Measure the capability for answering questions from data, so that the business can do what answering questions from data asks of it when it is needed. What it lets the business do is stated by data capability, which activity 8.4.1.3 computes. How well it can do it today is stated by data capability, which activity 8.4.1.3 computes. How well it needs to is stated by the requirement record and the goal record. It rests on the system of record and the connection record. What the shortfall costs is stated by nothing, because no record says what a question left without data costs the business. Who answers for it is stated by the system of record. It starts when the intake of a new business is finished or a goal needs data the business does not hold. It reads the system of record and connection records. It is held to the decision rights record. The IT agent performs it. It computes data capability."
export const e8_4_1_3: Element = {
  id: "8.4.1.3", level: 4, parent: E8_4_1,
  pcf_id: 20769,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: SystemOfRecord, words: "answering questions from data" }, {
    does: proposed({ computed: DataCapabilityComputation, from: E8_4_1_3 }, TEMPLATE_DRAFT),
    level: proposed({ computed: DataCapabilityComputation, from: E8_4_1_3 }, TEMPLATE_DRAFT),
    needed: proposed([{ record: Requirement }, { record: Goal }], TEMPLATE_DRAFT),
    rests_on: proposed([{ record: SystemOfRecord }, { record: Connection }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what a question left without data costs the business" }, TEMPLATE_DRAFT),
    owner: proposed({ record: SystemOfRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DataCapability, type: "computed", place: "inside", by: DataCapabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SystemOfRecord, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
