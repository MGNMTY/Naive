// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_3, E8_3_2, E8_3_2_4, E8_3_4_2, E8_3_4_3, E8_3_8 } from "./handles.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, PlanTemplate, RiskTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItContinuityGapsComputation = owed("it-continuity-gaps", "computation", "a computation with no module yet");
const RiskTreatmentStatusComputation = owed("risk-treatment-status", "computation", "a computation with no module yet");
const ItResilienceStrategyDecision = owed("it-resilience-strategy", "decision", "a decision kind with no module yet", "IT resilience strategy");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const ContinuityPlanRequest = owed("continuity-plan", "request", "a request kind with no module yet", "continuity plan");
const RiskEntryRequest = owed("risk-entry", "request", "a request kind with no module yet", "risk entry");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const CriticalServiceAdded = owed("critical-service-added", "trigger", "an event with no module yet", "a critical service is added");
const ItRiskToleranceDecided = owed("it-risk-tolerance-decided", "trigger", "an event with no module yet", "the IT risk tolerance is decided");

// APQC PCF 8.0, element 20716, name: "Develop IT resilience strategy"
// APQC PCF 8.0, element 20716, definition: "Developing resilience strategies across IT and cybersecurity functions to proactively avoid risks and disruptions. Identify critical risks, prioritize them based on business needs, and establish mitigation approaches to ensure the organization’s ability to adapt and recover from cyber and IT-related threats."
// Ours, printed from the slots below, name: "Set the strategy for how IT services withstand trouble"
// Ours, printed from the slots below, definition: "Set the strategy for how IT services withstand trouble, so that the separate choices about how IT services withstand trouble pull the same way. The goal it serves is stated by the it service level record. What stands in the way is stated by the risk record. The approach chosen is stated by the IT resilience strategy decision. What it chooses not to do is stated by the IT resilience strategy decision. Why it should work is stated by the configuration item record and the spend register record. Whether it works is seen from it continuity gaps, which activity 8.3.4.2 computes. It is settled, and changed, only by the decision rights record. It starts when the IT risk tolerance is decided or a critical service is added. It reads the risk, service, it service level, configuration item and spend register records. It is held to the decision rights record. The IT agent performs it. It records the IT resilience strategy decision. It raises a risk entry request."
export const e8_3_2: Element = {
  id: "8.3.2", level: 3, parent: E8_3,
  pcf_id: 20716,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: ItResilienceStrategyDecision, words: "how IT services withstand trouble" }, {
    end: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Risk }, TEMPLATE_DRAFT),
    approach: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ConfigurationItem }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ItContinuityGapsComputation, from: E8_3_4_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItResilienceStrategyDecision, type: "stored", place: "inside" },
    { record: RiskEntryRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ItRiskToleranceDecided },
    { kind: "event", ref: CriticalServiceAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the organization ’s ability to adapt", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E8_3_8,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20717, name: "Determine IT delivery resiliency"
// APQC PCF 8.0, element 20717, definition: "Determining resilience strategies to ensure that IT effectively manages it's delivery process to mitigate risk."
// Ours, printed from the slots below, name: "Make the decision about how much disruption each IT service must withstand"
// Ours, printed from the slots below, definition: "Make the decision about how much disruption each IT service must withstand, so that the choice about how much disruption each IT service must withstand is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT resilience strategy decision. What could be chosen is stated by the IT resilience strategy decision. The options are judged by the it service level record. What is known about each option is stated by the service record and the configuration item record. Who may decide is stated by the decision rights record. What follows from it is stated by a continuity plan request that activity 8.3.4.3 raises. It starts when the IT risk tolerance is decided or a critical service is added. It reads the service, it service level and configuration item records. It is held to the decision rights record. The founder performs it. It records the IT resilience strategy decision."
export const e8_3_2_1: Element = {
  id: "8.3.2.1", level: 4, parent: E8_3_2,
  pcf_id: 20717,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Service, words: "how much disruption each IT service must withstand" }, {
    question: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Service }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_4_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItResilienceStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that IT effectively manages it 's delivery process to mitigate risk", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20718, name: "Determine critical IT risks"
// APQC PCF 8.0, element 20718, definition: "Determining risks that could disrupt objectives of IT including physical, security, data, network, and cybersecurity."
// Ours, printed from the slots below, name: "Pick out each risk to the IT services the business cannot do without"
// Ours, printed from the slots below, definition: "Pick out each risk to the IT services the business cannot do without, so that what could harm the IT services the business cannot do without is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record and the configuration item record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and the service record. What is done about it is stated by the IT resilience strategy decision. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the IT risk tolerance is decided or a critical service is added. It reads the risk, service and configuration item records. It is held to the decision rights record. The IT agent performs it. It records the IT resilience strategy decision."
export const e8_3_2_2: Element = {
  id: "8.3.2.2", level: 4, parent: E8_3_2,
  pcf_id: 20718,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.63), content: proposed("pick out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: Service, words: "the IT services the business cannot do without" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { record: Service }], TEMPLATE_DRAFT),
    answer: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItResilienceStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20719, name: "Prioritize IT risks"
// APQC PCF 8.0, element 20719, definition: "Prioritize potential IT risks based on business need to ensure overall IT stability."
// Ours, printed from the slots below, name: "Make the decision about which IT risks to deal with first"
// Ours, printed from the slots below, definition: "Make the decision about which IT risks to deal with first, so that the choice about which IT risks to deal with first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT resilience strategy decision. What could be chosen is stated by the risk record. The options are judged by the service record and the it service level record. What is known about each option is stated by the risk record. Who may decide is stated by the decision rights record. What follows from it is stated by a risk entry request that activity 8.3.2.4 raises. It starts when the IT risk tolerance is decided or a critical service is added. It reads the risk, service and it service level records. It is held to the decision rights record. The IT agent performs it. It records the IT resilience strategy decision."
export const e8_3_2_3: Element = {
  id: "8.3.2.3", level: 4, parent: E8_3_2,
  pcf_id: 20719,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Risk, words: "which IT risks to deal with first" }, {
    question: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: Risk }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Service }, { record: ItServiceLevel }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Risk }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: RiskEntryRequest, raised_by: E8_3_2_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItResilienceStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("business need to ensure overall IT stability", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20720, name: "Establish mitigation approaches for IT risks"
// APQC PCF 8.0, element 20720, definition: "Establishing activities to improve opportunities and lessen threats for IT."
// Ours, printed from the slots below, name: "Draw up the plan for making the most serious IT risks smaller"
// Ours, printed from the slots below, definition: "Draw up the plan for making the most serious IT risks smaller, so that those who work on making the most serious IT risks smaller reach one result by a date, and each knows their part. The result it is meant to reach is stated by the IT resilience strategy decision. The work that gets there is stated by a risk entry request that activity 8.3.2.4 raises. Who does each part is stated by the risk record. By when each part is done is stated by nothing, because a risk says when it is next reviewed, and not when its treatment is done. The money and hours it may use are stated by the spend register record. What it takes for granted is stated by nothing, because a risk names its treatment, and not what that treatment takes for granted. Whether it is on course is seen from risk treatment status, which activity 11.1.2.4 computes. It is approved only by the decision rights record. It starts when the IT resilience strategy decision is taken. It reads the risk, configuration item, spend register and IT resilience strategy records. It is held to the decision rights record. The IT agent performs it. It raises a risk entry request."
export const e8_3_2_4: Element = {
  id: "8.3.2.4", level: 4, parent: E8_3_2,
  pcf_id: 20720,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Risk, words: "making the most serious IT risks smaller" }, {
    result: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    work: proposed({ request: RiskEntryRequest, raised_by: E8_3_2_4 }, TEMPLATE_DRAFT),
    who: proposed({ record: Risk }, TEMPLATE_DRAFT),
    dates: proposed({ none: "a risk says when it is next reviewed, and not when its treatment is done" }, TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "a risk names its treatment, and not what that treatment takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: RiskTreatmentStatusComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskEntryRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ItResilienceStrategyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve opportunities and lessen threats for IT", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
