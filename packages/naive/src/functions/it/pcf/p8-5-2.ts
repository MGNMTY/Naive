// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_5, E8_5_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, InformationTemplate, PlanTemplate, TechnologyTemplate } from "../../metamodel/head-nouns.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SolutionLifecycleDecision = owed("solution-lifecycle", "decision", "a decision kind with no module yet", "solution lifecycle");
const TechnologyAssessment = owed("technology-assessment", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const EndOfLifeNoticeArrived = owed("end-of-life-notice-arrived", "trigger", "an event with no module yet", "a notice of end of life arrives");
const SolutionAdopted = owed("solution-adopted", "trigger", "an event with no module yet", "a solution is adopted");

// APQC PCF 8.0, element 20793, name: "Manage service/solution lifecycle planning"
// APQC PCF 8.0, element 20793, definition: "Executing life-cycle planning for IT services and solutions. Develop new requirements and feature-function enhancements. Create and design a life cycle plan that addresses the current and future state of IT services and solutions."
// Ours, printed from the slots below, name: "Keep the plan for each software solution from adoption to retirement"
// Ours, printed from the slots below, definition: "Keep the plan for each software solution from adoption to retirement, so that those who work on each software solution from adoption to retirement reach one result by a date, and each knows their part. The result it is meant to reach is stated by the solution lifecycle decision. The work that gets there is stated by the solution lifecycle decision. Who does each part is stated by the configuration item record. By when each part is done is stated by the solution lifecycle decision. The money and hours it may use are stated by the spend register record. What it takes for granted is stated by nothing, because no record says what the plan for a software solution takes for granted. Whether it is on course is seen from the connection record. It is approved only by the decision rights record. It starts when a solution is adopted or a notice of end of life arrives. It reads the product, product capability, connection and spend register records. It is held to the decision rights record. The IT agent performs it. It writes the connection record. It records the solution lifecycle decision."
export const e8_5_2: Element = {
  id: "8.5.2", level: 3, parent: E8_5,
  pcf_id: 20793,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: SolutionLifecycleDecision, words: "each software solution from adoption to retirement" }, {
    result: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    work: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    who: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    dates: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for a software solution takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Connection }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SolutionLifecycleDecision, type: "stored", place: "inside" },
    { record: Connection, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SolutionAdopted },
    { kind: "event", ref: EndOfLifeNoticeArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20794, name: "Monitor and track emerging technology capabilities"
// APQC PCF 8.0, element 20794, definition: "Perform a systematic investigation to new and future technology capabilities for future upgrades."
// Ours, printed from the slots below, name: "Watch each technology open to company software"
// Ours, printed from the slots below, definition: "Watch each technology open to company software, so that company software keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the product capability record. How the product meets that need today is stated by the product record. How fast it changes is stated by the technology assessment record. What could replace it is stated by the technology assessment record. It starts when a solution is adopted or a notice of end of life arrives. It reads the product capability and connection records. It is held to the decision rights record. The IT agent performs it. It records the solution lifecycle decision."
export const e8_5_2_1: Element = {
  id: "8.5.2.1", level: 4, parent: E8_5_2,
  pcf_id: 20794,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.34), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TechnologyTemplate, { of: ProductCapability, words: "company software" }, {
    need: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    today: proposed({ record: Product }, TEMPLATE_DRAFT),
    pace: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
    replacement: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionLifecycleDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20795, name: "Identify IT services/solutions"
// APQC PCF 8.0, element 20795, definition: "Identifying processes and supporting procedures that are performed by an organization to design, plan, deliver, operate, and control information technology services/solutions offered to customers."
// Ours, printed from the slots below, name: "Gather the information about each software solution in use"
// Ours, printed from the slots below, definition: "Gather the information about each software solution in use, so that anyone who may see it can rely on what is on record about each software solution in use. What it says is stated by the product record and the connection record. Where it comes from is stated by the configuration item record. What it is used for is stated by the solution lifecycle decision. That it is right is shown by nothing, because no check compares this list with the software people really use. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a solution is adopted or a notice of end of life arrives. It reads the product, product capability and connection records. It is held to the decision rights record. The IT agent performs it. It records the solution lifecycle decision."
export const e8_5_2_2: Element = {
  id: "8.5.2.2", level: 4, parent: E8_5_2,
  pcf_id: 20795,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.37), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Connection, words: "each software solution in use" }, {
    holds: proposed([{ record: Product }, { record: Connection }], TEMPLATE_DRAFT),
    source: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    used_for: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no check compares this list with the software people really use" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionLifecycleDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20796, name: "Determine IT service/solution approach"
// APQC PCF 8.0, element 20796, definition: "Determining an approach to create a base for delivering IT service/solution aligned with overall business needs while maintaining a tight control on delivery and costs."
// Ours, printed from the slots below, name: "Make the decision about how each software solution is provided and run"
// Ours, printed from the slots below, definition: "Make the decision about how each software solution is provided and run, so that the choice about how each software solution is provided and run is made once, by the one who may make it, for reasons that can be read later. The question is stated by the solution lifecycle decision. What could be chosen is stated by the solution lifecycle decision. The options are judged by the product record and the product capability record. What is known about each option is stated by the connection record and the spend register record. Who may decide is stated by the decision rights record. What follows from it is stated by the connection record. It starts when a solution is adopted or a notice of end of life arrives. It reads the product, product capability, connection and spend register records. It is held to the decision rights record. The founder performs it. It records the solution lifecycle decision."
export const e8_5_2_3: Element = {
  id: "8.5.2.3", level: 4, parent: E8_5_2,
  pcf_id: 20796,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: SolutionLifecycleDecision, words: "how each software solution is provided and run" }, {
    question: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Connection }, { record: SpendRegister }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionLifecycleDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create a base for delivering IT service / solution aligned with overall business needs while maintaining a tight control on delivery and costs", DEFINITION_CUE, 0.94),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20797, name: "Define IT solution lifecycle"
// APQC PCF 8.0, element 20797, definition: "Defining solutions to satisfy business needs. IT solution lifecycle provides a means to address the full life cycle of an information technology solution and addresses the current and future state of IT services and solutions."
// Ours, printed from the slots below, name: "Make the decision about how long each software solution stays in use"
// Ours, printed from the slots below, definition: "Make the decision about how long each software solution stays in use, so that the choice about how long each software solution stays in use is made once, by the one who may make it, for reasons that can be read later. The question is stated by the solution lifecycle decision. What could be chosen is stated by the solution lifecycle decision. The options are judged by the product record. What is known about each option is stated by the connection record and the spend register record. Who may decide is stated by the decision rights record. What follows from it is stated by the connection record. It starts when a solution is adopted or a notice of end of life arrives. It reads the product, connection and spend register records. It is held to the decision rights record. The IT agent performs it. It records the solution lifecycle decision."
export const e8_5_2_4: Element = {
  id: "8.5.2.4", level: 4, parent: E8_5_2,
  pcf_id: 20797,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: SolutionLifecycleDecision, words: "how long each software solution stays in use" }, {
    question: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Product }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Connection }, { record: SpendRegister }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionLifecycleDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to satisfy business needs", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20798, name: "Develop IT service/solution \"sunset\" plans"
// APQC PCF 8.0, element 20798, definition: "Developing plans to retire IT service/solution resources when the service/solution is no longer feasible."
// Ours, printed from the slots below, name: "Draw up the plan for retiring software the business no longer needs"
// Ours, printed from the slots below, definition: "Draw up the plan for retiring software the business no longer needs, so that those who work on retiring software the business no longer needs reach one result by a date, and each knows their part. The result it is meant to reach is stated by the solution lifecycle decision. The work that gets there is stated by the connection record. Who does each part is stated by the configuration item record. By when each part is done is stated by the solution lifecycle decision. The money and hours it may use are stated by the spend register record. What it takes for granted is stated by nothing, because no record says what a retirement takes for granted. Whether it is on course is seen from the connection record. It is approved only by the decision rights record. It starts when a solution is adopted or a notice of end of life arrives. It reads the connection, spend register and solution lifecycle records. It is held to the decision rights record. The founder performs it. It writes the connection record. It records the solution lifecycle decision."
export const e8_5_2_5: Element = {
  id: "8.5.2.5", level: 4, parent: E8_5_2,
  pcf_id: 20798,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: SolutionLifecycleDecision, words: "retiring software the business no longer needs" }, {
    result: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: Connection }, TEMPLATE_DRAFT),
    who: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    dates: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what a retirement takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Connection }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Connection, type: "stored", place: "inside" },
    { record: SolutionLifecycleDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: SolutionLifecycleDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
