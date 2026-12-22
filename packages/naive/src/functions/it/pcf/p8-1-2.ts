// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1, E8_1_2, E8_1_2_2, E8_1_3, E8_2_1_6, E8_2_2, E8_2_7, E8_5_1, E8_6_2, E8_7_1 } from "./handles.ts";
import { E13_4_1, E13_4_2 } from "../../capabilities/pcf/handles.ts";
import { E3_2_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_1, E2_3_1 } from "../../products/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_1, E1_3_3 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { InformationTemplate, NeedTemplate, PlanTemplate, RequirementTemplate, VisionTemplate } from "../../metamodel/head-nouns.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItAlignmentComputation = owed("it-alignment", "computation", "a computation with no module yet");
const ItLandscapeComputation = owed("it-landscape", "computation", "a computation with no module yet");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const ItBusinessCaseDecision = owed("it-business-case", "decision", "a decision kind with no module yet", "IT business case");
const ItVisionDecision = owed("it-vision", "decision", "a decision kind with no module yet", "IT vision");
const ItLandscape = owed("it-landscape", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const ProductChanged = owed("product-changed", "trigger", "an event with no module yet", "a product changes");
const VenturePhaseMoved = owed("venture-phase-moved", "trigger", "an event with no module yet", "the venture phase moves");

// APQC PCF 8.0, element 20612, name: "Identify IT customer transformation needs"
// APQC PCF 8.0, element 20612, definition: "Identifying changing needs of staff dependent on information technology based on continuous improvement to deliver results according to organizational goals. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Identify each need of the business for IT as it grows"
// Ours, printed from the slots below, definition: "Identify each need of the business for IT as it grows, so that the business can tell which needs of the business for IT as it grows are worth meeting, and when one has been met. Who has it is stated by the goal record and the product record. What is lacking is stated by the requirement record. Whether it is needed or wanted is stated by nothing, because no record says whether the business must have a new system or only wants it. How often it is felt, and what it costs, is stated by nothing, because no record counts how often a missing system is felt or what the lack of it costs. How it is met today is stated by it landscape, which activity 8.1.2.2 computes. That it is real is shown by the goal record and the requirement record. What would count as met is stated by the requirement record. It starts when a goal changes, a product changes or the venture phase moves. It reads the goal, product, requirement, product capability, connection, configuration item and spend register records. It is held to the venture phase and decision rights records. The IT agent performs it. It writes the service record. It records the IT vision decision. It computes it landscape."
export const e8_1_2: Element = {
  id: "8.1.2", level: 3, parent: E8_1,
  pcf_id: 20612,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: ItVisionDecision, words: "the business for IT as it grows" }, {
    who: proposed([{ record: Goal }, { record: Product }], TEMPLATE_DRAFT),
    lack: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record says whether the business must have a new system or only wants it" }, TEMPLATE_DRAFT),
    weight: proposed({ none: "no record counts how often a missing system is felt or what the lack of it costs" }, TEMPLATE_DRAFT),
    met_today: proposed({ computed: ItLandscapeComputation, from: E8_1_2_2 }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Goal }, { record: Requirement }], TEMPLATE_DRAFT),
    met_when: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItVisionDecision, type: "stored", place: "inside" },
    { record: ItLandscape, type: "computed", place: "inside", by: ItLandscapeComputation },
    { record: Service, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: VenturePhaseControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: ProductChanged },
    { kind: "event", ref: VenturePhaseMoved },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("continuous improvement to deliver results according to organizational goals", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: proposed([{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E8_1_3,"kind":"input"},{"to":E8_2_2,"kind":"input"},{"to":E8_2_7,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E8_7_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_2,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_2_1,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 20613, name: "Understand business requirements for IT capabilities"
// APQC PCF 8.0, element 20613, definition: "Understanding business requirements for the existing IT environment as well as future IT needs."
// Ours, printed from the slots below, name: "Understand each requirement of the systems the business's goals and products call for"
// Ours, printed from the slots below, definition: "Understand each requirement of the systems the business's goals and products call for, so that whoever makes the systems the business's goals and products call for, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record, the product record and the product capability record. What must meet it is stated by the requirement record. By when it must hold is stated by the requirement record and the goal record. That it holds is shown by the requirement record. It is changed or dropped only by the requirement record. It starts when a goal changes, a product changes or the venture phase moves. It reads the goal, product, requirement and product capability records. It is held to the venture phase and decision rights records. The IT agent performs it. It records the IT vision decision."
export const e8_1_2_1: Element = {
  id: "8.1.2.1", level: 4, parent: E8_1_2,
  pcf_id: 20613,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.35), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Requirement, words: "the systems the business's goals and products call for" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    due: proposed([{ record: Requirement }, { record: Goal }], TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItVisionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20614, name: "Understand IT landscape"
// APQC PCF 8.0, element 20614, definition: "Understanding the complete logical structure and working of the organization's IT landscape. Assess the configuration of hardware and software (IT Assets) across the organization that supports overall business operations."
// Ours, printed from the slots below, name: "Bring together the information about the systems the business runs today"
// Ours, printed from the slots below, definition: "Bring together the information about the systems the business runs today, so that anyone who may see it can rely on what is on record about the systems the business runs today. What it says is stated by it landscape, which activity 8.1.2.2 computes. Where it comes from is stated by the connection record and the configuration item record. What it is used for is stated by the IT vision decision and the IT business case decision. That it is right is shown by the connection record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because the list is worked out again on each read and is not kept. It starts when a goal changes, a product changes or the venture phase moves. It reads the connection and configuration item records. It is held to the venture phase and decision rights records. The IT agent performs it. It computes it landscape."
export const e8_1_2_2: Element = {
  id: "8.1.2.2", level: 4, parent: E8_1_2,
  pcf_id: 20614,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("bring together", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ConfigurationItem, words: "the systems the business runs today" }, {
    holds: proposed({ computed: ItLandscapeComputation, from: E8_1_2_2 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    used_for: proposed([{ decision: ItVisionDecision }, { decision: ItBusinessCaseDecision }], TEMPLATE_DRAFT),
    correct: proposed({ record: Connection }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "the list is worked out again on each read and is not kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItLandscape, type: "computed", place: "inside", by: ItLandscapeComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20615, name: "Develop IT visioning"
// APQC PCF 8.0, element 20615, definition: "Developing goals to define IT vision. Define and document ideas, direction, and activities which enable information technology to reach these goals."
// Ours, printed from the slots below, name: "Set the vision of IT in the business"
// Ours, printed from the slots below, definition: "Set the vision of IT in the business, so that anyone who chooses for IT in the business can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the IT vision decision. The date it is meant for is stated by the IT vision decision. Why this end was chosen is stated by the goal record, the requirement record and the IT vision decision. How it is seen to come closer is it alignment, which activity 8.2.1.6 computes. It is settled, and changed, only by the decision rights record. It starts when the it landscape record is written. It reads the goal, requirement and it landscape records. It is held to the venture phase and decision rights records. The founder performs it. It records the IT vision decision."
export const e8_1_2_3: Element = {
  id: "8.1.2.3", level: 4, parent: E8_1_2,
  pcf_id: 20615,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(VisionTemplate, { of: ItVisionDecision, words: "IT in the business" }, {
    end_state: proposed({ decision: ItVisionDecision }, TEMPLATE_DRAFT),
    horizon: proposed({ decision: ItVisionDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Goal }, { record: Requirement }, { decision: ItVisionDecision }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItVisionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: VenturePhaseControl, source: E8_1_2 },
    { ref: DecisionRights, source: E8_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to define IT vision", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20616, name: "Outline IT service expectations"
// APQC PCF 8.0, element 20616, definition: "Defining a roadmap to meet organizational expectations from information technology services while considering how it will affect the business."
// Ours, printed from the slots below, name: "Outline the plan for the IT services the vision calls for"
// Ours, printed from the slots below, definition: "Outline the plan for the IT services the vision calls for, so that those who work on the IT services the vision calls for reach one result by a date, and each knows their part. The result it is meant to reach is stated by the IT vision decision. The work that gets there is stated by the service record. Who does each part is stated by the service record. By when each part is done is stated by nothing, because the service record has no date for when a planned service is to start. The money and hours it may use are stated by nothing, because the service record holds no money for a planned service. What it takes for granted is stated by the goal record and the requirement record. Whether it is on course is seen from the service record. It is approved only by the decision rights record. It starts when the IT vision decision is taken. It reads the IT vision, goal, product and requirement records. It is held to the venture phase and decision rights records. The IT agent performs it. It writes the service record."
export const e8_1_2_4: Element = {
  id: "8.1.2.4", level: 4, parent: E8_1_2,
  pcf_id: 20616,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("outline", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Service, words: "the IT services the vision calls for" }, {
    result: proposed({ decision: ItVisionDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: Service }, TEMPLATE_DRAFT),
    who: proposed({ record: Service }, TEMPLATE_DRAFT),
    dates: proposed({ none: "the service record has no date for when a planned service is to start" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the service record holds no money for a planned service" }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Goal }, { record: Requirement }], TEMPLATE_DRAFT),
    progress: proposed({ record: Service }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItVisionDecision, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet organizational expectations from information technology services while considering how it will affect the business", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
