// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_3, E8_3_4, E8_3_4_1, E8_3_4_2, E8_3_4_3 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ContinuityTemplate, NeedTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItContinuityGapsComputation = owed("it-continuity-gaps", "computation", "a computation with no module yet");
const ItContinuityGaps = owed("it-continuity-gaps", "record-type", "a derived record type with no module yet");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const ContinuityPlanRequest = owed("continuity-plan", "request", "a request kind with no module yet", "continuity plan");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ContinuityReviewDue = owed("continuity-review-due", "trigger", "a schedule with no module yet", "the continuity review falls due");
const CriticalServiceChanged = owed("critical-service-changed", "trigger", "an event with no module yet", "a critical service changes");

// APQC PCF 8.0, element 20731, name: "Plan and manage IT continuity"
// APQC PCF 8.0, element 20731, definition: "Planning and managing the organization’s ability to recover from exposure to internal and external threats, with a focus on IT and cybersecurity. Ensure that continuity plans address cyber-specific scenarios, including ransomware attacks and other evolving threats, while maintaining uninterrupted operations of critical IT and OT services."
// Ours, printed from the slots below, name: "Plan the continuity of each IT service the business relies on"
// Ours, printed from the slots below, definition: "Plan the continuity of each IT service the business relies on, so that each IT service the business relies on keeps going, or comes back in time, when something breaks. What must not stop is stated by the service record. What could stop it is stated by the risk record. How long it may stop is stated by the it service level record and the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record names who may say that an IT recovery has begun. That it works is shown by the continuity plan record. It starts when a critical service changes or the continuity review falls due. It reads the service, it service level, configuration item, continuity plan and risk records. The IT agent performs it. It raises a continuity plan request. It computes it continuity gaps."
export const e8_3_4: Element = {
  id: "8.3.4", level: 3, parent: E8_3,
  pcf_id: 20731,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ContinuityTemplate, { of: Service, words: "each IT service the business relies on" }, {
    vital: proposed({ record: Service }, TEMPLATE_DRAFT),
    threats: proposed({ record: Risk }, TEMPLATE_DRAFT),
    time: proposed([{ record: ItServiceLevel }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
    way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record names who may say that an IT recovery has begun" }, TEMPLATE_DRAFT),
    tested: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItContinuityGaps, type: "computed", place: "inside", by: ItContinuityGapsComputation },
    { record: ContinuityPlanRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CriticalServiceChanged },
    { kind: "schedule", ref: ContinuityReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20732, name: "Evaluate IT continuity"
// APQC PCF 8.0, element 20732, definition: "Evaluating IT business needs and IT's ability to recover from internal or external threat exposure."
// Ours, printed from the slots below, name: "Carry out the assessment of the business's ability to bring back each critical IT service"
// Ours, printed from the slots below, definition: "Carry out the assessment of the business's ability to bring back each critical IT service, so that whether the business's ability to bring back each critical IT service is good enough is known from evidence, and something is done about it. What is looked at is stated by the service record and the configuration item record. It is held against the it service level record. The evidence is stated by the configuration item record and the risk record. What was found is stated by it continuity gaps, which activity 8.3.4.1 computes. Who judges is stated by the activity assignments record. What is done about it is stated by a continuity plan request that activity 8.3.4.3 raises. It starts when a critical service changes or the continuity review falls due. It reads the service, it service level, configuration item and risk records. The IT agent performs it. It computes it continuity gaps."
export const e8_3_4_1: Element = {
  id: "8.3.4.1", level: 4, parent: E8_3_4,
  pcf_id: 20732,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Service, words: "the business's ability to bring back each critical IT service" }, {
    of: proposed([{ record: Service }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    against: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: Risk }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItContinuityGapsComputation, from: E8_3_4_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_4_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItContinuityGaps, type: "computed", place: "inside", by: ItContinuityGapsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20733, name: "Identify IT continuity gaps"
// APQC PCF 8.0, element 20733, definition: "Identifying the limitations of the IT organization's ability to remediate disruptions in IT services."
// Ours, printed from the slots below, name: "Find each need of an IT service that no recovery plan covers"
// Ours, printed from the slots below, definition: "Find each need of an IT service that no recovery plan covers, so that the business can tell which needs of an IT service that no recovery plan covers are worth meeting, and when one has been met. Who has it is stated by the service record. What is lacking is stated by it continuity gaps, which activity 8.3.4.2 computes. Whether it is needed or wanted is stated by the configuration item record. How often it is felt, and what it costs, is stated by the configuration item record and the it service level record. How it is met today is stated by the continuity plan record. That it is real is shown by it continuity gaps, which activity 8.3.4.2 computes. What would count as met is stated by the it service level record. It starts when a critical service changes or the continuity review falls due. It reads the service, it service level, configuration item and continuity plan records. The IT agent performs it. It computes it continuity gaps."
export const e8_3_4_2: Element = {
  id: "8.3.4.2", level: 4, parent: E8_3_4,
  pcf_id: 20733,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.69), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(NeedTemplate, { of: Service, words: "an IT service that no recovery plan covers" }, {
    who: proposed({ record: Service }, TEMPLATE_DRAFT),
    lack: proposed({ computed: ItContinuityGapsComputation, from: E8_3_4_2 }, TEMPLATE_DRAFT),
    kind: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    weight: proposed([{ record: ConfigurationItem }, { record: ItServiceLevel }], TEMPLATE_DRAFT),
    met_today: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ItContinuityGapsComputation, from: E8_3_4_2 }, TEMPLATE_DRAFT),
    met_when: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItContinuityGaps, type: "computed", place: "inside", by: ItContinuityGapsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20734, name: "Manage IT business continuity"
// APQC PCF 8.0, element 20734, definition: "Integrating the disciplines of Emergency Response, Crisis Management, Disaster Recovery (technology continuity) and Business Continuity for IT."
// Ours, printed from the slots below, name: "Manage the continuity of the whole business while its IT is down"
// Ours, printed from the slots below, definition: "Manage the continuity of the whole business while its IT is down, so that the whole business while its IT is down keeps going, or comes back in time, when something breaks. What must not stop is stated by the continuity plan record. What could stop it is stated by it continuity gaps, which activity 8.3.4.2 computes. How long it may stop is stated by the continuity plan record. How it is brought back is stated by a continuity plan request that activity 8.3.4.3 raises. It is set in motion by nothing, because no record names who may say that an IT recovery has begun. That it works is shown by the continuity plan record. It starts when the it continuity gaps record is written. It reads the it continuity gaps and continuity plan records. The IT agent performs it. It raises a continuity plan request."
export const e8_3_4_3: Element = {
  id: "8.3.4.3", level: 4, parent: E8_3_4,
  pcf_id: 20734,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.64), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "the whole business while its IT is down" }, {
    vital: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    threats: proposed({ computed: ItContinuityGapsComputation, from: E8_3_4_2 }, TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_4_3 }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record names who may say that an IT recovery has begun" }, TEMPLATE_DRAFT),
    tested: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContinuityPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItContinuityGaps, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
