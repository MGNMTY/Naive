// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2, E1_2_1 } from "./handles.ts";
import { E13_6_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { BusinessConcept, CommunicationTemplate, MissionTemplate } from "../../metamodel/head-nouns.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { Venture } from "../../../records/types/venture.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const VentureGoal = owed("venture-goal", "record-type", "the function views name it; its schema is not built");
const CommunicateMissionRequest = owed("communicate-mission", "request", "a request kind with no module yet", "communicate mission");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const StrategyDocumentOpened = owed("strategy-document-opened", "trigger", "an event with no module yet", "the founder opens the business strategy document");
const VisionAccepted = owed("vision-accepted", "trigger", "an event with no module yet", "the vision is accepted");

// APQC PCF 8.0, element 10037, name: "Develop overall mission statement"
// APQC PCF 8.0, element 10037, definition: "Establishing an overarching, compact statement that concisely underscores the mission of the organization. Define and communicate a clear and succinct mission statement, which encapsulates how the organization aims to proceed in order to Establish a strategic vision [10020]. Solicit critical inputs from senior management and strategy executives, and collaborate with marketing or personnel from allied functions."
// Ours, printed from the slots below, name: "Develop and share the mission of the business"
// Ours, printed from the slots below, definition: "Develop and share the mission of the business, so that anyone in the business can tell what is their work and what is not. Whom it serves is stated by the mission record. What it does for them is stated by the mission record. Why that matters is stated by the mission record. What it rules out is stated by the values record. It is settled, and changed, only by the decision rights record. It starts when the vision is accepted or the founder opens the business strategy document. It reads the venture goal, vision, validation problem, stakeholder profile, constraints and product records. It is held to the decision rights record. The strategy agent performs it. It writes the mission and values records. It raises a request to communicate mission."
export const e1_2_1: Element = {
  id: "1.2.1", level: 3, parent: E1_2,
  pcf_id: 10037,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop and share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MissionTemplate, { of: Venture, words: "the business" }, {
    for: proposed({ record: Mission }, TEMPLATE_DRAFT),
    does: proposed({ record: Mission }, TEMPLATE_DRAFT),
    why: proposed({ record: Mission }, TEMPLATE_DRAFT),
    not: proposed({ record: Values }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Mission, type: "stored", place: "inside" },
    { record: Values, type: "stored", place: "inside" },
    { record: CommunicateMissionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: VentureGoal, place: "inside" },
    { record: Vision, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: VisionAccepted },
    { kind: "event", ref: StrategyDocumentOpened },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_6,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10044, name: "Define current business"
// APQC PCF 8.0, element 10044, definition: "Defining the status quo relating to the de facto core of what the business is. Reflect over the fundamental essence of what the business accomplishes and the manner in which it operates. Look beyond the obvious solution capabilities to delineate capacities that form the basis of the business engine. Involve senior executives and management personnel and possibly professional services providers."
// Ours, printed from the slots below, name: "Describe the business concept of today's business"
// Ours, printed from the slots below, definition: "Describe the business concept of today's business, so that every later choice can be held against what today's business is, and what it is not. Which customers it serves is stated by the stakeholder profile record. The need it meets is stated by the validation problem record. How it meets the need is stated by the product record. How it earns is stated by the product record. What it will not do is stated by nothing, because the draft tells what the business does, and the values say later what it will not do. It is settled by nothing, because the draft is only a start for the mission, and the mission is what a person settles. It starts when the vision is accepted or the founder opens the business strategy document. It reads the product, stakeholder profile and validation problem records. It is held to the decision rights record. The strategy agent performs it. It writes the mission record."
export const e1_2_1_1: Element = {
  id: "1.2.1.1", level: 4, parent: E1_2_1,
  pcf_id: 10044,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.64), content: proposed("describe", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessConcept, { of: Venture, words: "today's business" }, {
    customers: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    means: proposed({ record: Product }, TEMPLATE_DRAFT),
    earning: proposed({ record: Product }, TEMPLATE_DRAFT),
    limits: proposed({ none: "the draft tells what the business does, and the values say later what it will not do" }, TEMPLATE_DRAFT),
    settled_by: proposed({ none: "the draft is only a start for the mission, and the mission is what a person settles" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Mission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to delineate capacities that form the basis of the business engine", DEFINITION_CUE, 0.74, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10045, name: "Formulate mission"
// APQC PCF 8.0, element 10045, definition: "Outlining actionable objectives that effectively set a course to fulfill the organization's vision. In this fundamental activity, articulate certain goals or targets in broad but practicable terms to reach long-term objectives."
// Ours, printed from the slots below, name: "Write down the mission of the business"
// Ours, printed from the slots below, definition: "Write down the mission of the business, so that anyone in the business can tell what is their work and what is not. Whom it serves is stated by the mission record and the stakeholder profile record. What it does for them is stated by the mission record. Why that matters is stated by the mission record and the validation problem record. What it rules out is stated by the constraints record. It is settled, and changed, only by the decision rights record. It starts when the vision is accepted or the founder opens the business strategy document. It reads the venture goal, vision, validation problem, stakeholder profile and constraints records. It is held to the decision rights record. The strategy agent performs it. It writes the mission record."
export const e1_2_1_2: Element = {
  id: "1.2.1.2", level: 4, parent: E1_2_1,
  pcf_id: 10045,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MissionTemplate, { of: Venture, words: "the business" }, {
    for: proposed([{ record: Mission }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    does: proposed({ record: Mission }, TEMPLATE_DRAFT),
    why: proposed([{ record: Mission }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    not: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Mission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VentureGoal, place: "inside" },
    { record: Vision, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill the organization 's vision", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10046, name: "Communicate mission"
// APQC PCF 8.0, element 10046, definition: "Developing and executing a communication strategy to convey the mission statement. Create a universal communication strategy and appropriate delivery channels, with the objective of leveraging the latter to execute the former. Convey the inherent message of the mission to all stakeholders, including employees, customers, and the public. Ensure collaboration between senior strategy personnel and the communications/marketing team."
// Ours, printed from the slots below, name: "Ask for the communication about the mission"
// Ours, printed from the slots below, definition: "Ask for the communication about the mission, so that the people the mission matters to know what they need to know, in time to use it. Whom it is for is stated by the stakeholder profile record. What it says is stated by the mission record. In whose name it is sent is stated by nothing, because no record says in whose name the mission is sent. Where and when it reaches them is stated by the publication policy record. What it changed is seen from nothing, because nothing measures whether people know the mission once they were told. It goes out only once approved by the publication policy record. It starts when the mission record is written. It reads the mission record. It is held to the decision rights record. The strategy agent performs it. It raises a request to communicate mission."
export const e1_2_1_3: Element = {
  id: "1.2.1.3", level: 4, parent: E1_2_1,
  pcf_id: 10046,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Mission, words: "the mission" }, {
    audience: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    message: proposed({ record: Mission }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name the mission is sent" }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ none: "nothing measures whether people know the mission once they were told" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CommunicateMissionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Mission, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
