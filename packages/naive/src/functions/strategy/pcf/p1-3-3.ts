// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_3, E1_3_3, E1_3_3_2, E1_3_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, DecisionTemplate } from "../../metamodel/head-nouns.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const InformRequest = owed("inform", "request", "a request kind with no module yet", "inform");
const StartInitiativeRequest = owed("start-initiative", "request", "a request kind with no module yet", "start initiative");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BudgetChanged = owed("budget-changed", "trigger", "an event with no module yet", "the budget changes");
const CandidateInitiativesScored = owed("candidate-initiatives-scored", "trigger", "an event with no module yet", "the candidate initiatives are scored");

// APQC PCF 8.0, element 10059, name: "Select strategic initiatives"
// APQC PCF 8.0, element 10059, definition: "Selecting relevant projects of strategic significance that create opportunities for the organization to realize its long-term objectives, on the basis of their suitability to the organization's constraints and reality. Select from the process Evaluate strategic initiatives [10058], based on their applicability and feasibility for the organization. Enlist senior management, especially strategy personnel."
// Ours, printed from the slots below, name: "Make the decision about which strategic projects to pay for"
// Ours, printed from the slots below, definition: "Make the decision about which strategic projects to pay for, so that the choice about which strategic projects to pay for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the goal record. What could be chosen is stated by the strategic initiative record. The options are judged by the constraints record, the money summary record and the team plan record. What is known about each option is stated by the strategic initiative record. Who may decide is stated by the decision rights record. What follows from it is stated by a request to inform that activity 1.3.3.2 raises and a request to start initiative that process 1.3.5 raises. It starts when the candidate initiatives are scored or the budget changes. It reads the constraints, money summary and team plan records. It is held to the decision rights record. The strategy agent performs it. It writes the strategic initiative record. It raises a request to inform."
export const e1_3_3: Element = {
  id: "1.3.3", level: 3, parent: E1_3,
  pcf_id: 10059,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: StrategicInitiative, words: "which strategic projects to pay for" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    options: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: MoneySummary }, { record: TeamPlan }], TEMPLATE_DRAFT),
    evidence: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ request: InformRequest, raised_by: E1_3_3_2 }, { request: StartInitiativeRequest, raised_by: E1_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StrategicInitiative, type: "stored", place: "inside" },
    { record: InformRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CandidateInitiativesScored },
    { kind: "event", ref: BudgetChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("for the organization to realize its long - term objectives", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19980, name: "Prioritize strategic initiatives"
// APQC PCF 8.0, element 19980, definition: "Listing the most effective procedures in the order of most important to the least. Create measures or filter for determining which of many \"strategic initiatives\" is most important to the least important."
// Ours, printed from the slots below, name: "Prepare the decision about which strategic projects come first"
// Ours, printed from the slots below, definition: "Prepare the decision about which strategic projects come first, so that the choice about which strategic projects come first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the goal record. What could be chosen is stated by the strategic initiative record. The options are judged by the constraints record, the money summary record and the team plan record. What is known about each option is stated by the strategic initiative record. Who may decide is stated by the decision rights record. What follows from it is stated by the strategic initiative record. It starts when the candidate initiatives are scored or the budget changes. It reads the strategic initiative, constraints, money summary and team plan records. It is held to the decision rights record. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_3_1: Element = {
  id: "1.3.3.1", level: 4, parent: E1_3_3,
  pcf_id: 19980,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: StrategicInitiative, words: "which strategic projects come first" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    options: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: MoneySummary }, { record: TeamPlan }], TEMPLATE_DRAFT),
    evidence: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19981, name: "Communicate strategic initiatives to business units and stakeholders"
// APQC PCF 8.0, element 19981, definition: "Establishing procedures for communications within the organization which creates the road map for successful understanding of strategic initiatives for both business units and stakeholders (internal and external)."
// Ours, printed from the slots below, name: "Ask for the communication about the chosen strategic projects"
// Ours, printed from the slots below, definition: "Ask for the communication about the chosen strategic projects, so that the people the chosen strategic projects matters to know what they need to know, in time to use it. Whom it is for is stated by the stakeholder profile record and a request to inform that activity 1.3.3.2 raises. What it says is stated by the strategic initiative record. In whose name it is sent is stated by nothing, because no record says in whose name the choice is told. Where and when it reaches them is stated by the publication policy record. What it changed is seen from nothing, because nothing measures whether people know which projects were chosen. It goes out only once approved by the publication policy record. It starts when the strategic initiative record is written. It reads the strategic initiative record. It is held to the decision rights record. The strategy agent performs it. It raises a request to inform."
export const e1_3_3_2: Element = {
  id: "1.3.3.2", level: 4, parent: E1_3_3,
  pcf_id: 19981,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: StrategicInitiative, words: "the chosen strategic projects" }, {
    audience: proposed([{ record: StakeholderProfile }, { request: InformRequest, raised_by: E1_3_3_2 }], TEMPLATE_DRAFT),
    message: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name the choice is told" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ none: "nothing measures whether people know which projects were chosen" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InformRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: StrategicInitiative, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
