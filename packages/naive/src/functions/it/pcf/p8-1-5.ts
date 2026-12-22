// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1, E8_1_5, E8_1_5_2, E8_1_5_5, E8_1_7_1 } from "./handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, ChangeTemplate, ForecastTemplate, InformationTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItDemandForecastComputation = owed("it-demand-forecast", "computation", "a computation with no module yet");
const ItServicePerformanceComputation = owed("it-service-performance", "computation", "a computation with no module yet");
const BreachActionDecision = owed("breach-action", "decision", "a decision kind with no module yet", "breach action");
const ItServiceCatalogDocument = owed("it-service-catalog", "document-kind", "a document kind with no module yet", "IT service catalog");
const ItDemandForecast = owed("it-demand-forecast", "record-type", "a derived record type with no module yet");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const ContractRequest = owed("contract", "request", "a request kind with no module yet", "contract");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ItServiceLevelReviewDue = owed("it-service-level-review-due", "trigger", "a schedule with no module yet", "an IT service level review falls due");
const ServiceBecameActive = owed("service-became-active", "trigger", "an event with no module yet", "a service becomes active");

// APQC PCF 8.0, element 20632, name: "Develop and manage IT service levels"
// APQC PCF 8.0, element 20632, definition: "Establishing and maintaining service levels for the provision of IT services and solutions. Design and maintain the IT services and solution catalogue, as well as service level agreements. Evaluate the performance of IT service level agreements. Communicate the results to the management."
// Ours, printed from the slots below, name: "Keep the agreement on how well each IT service runs"
// Ours, printed from the slots below, definition: "Keep the agreement on how well each IT service runs, so that each side knows what it promised about how well each IT service runs, and can hold the other to it. Who is bound is stated by the service record. What each side must do is stated by the it service level record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the it service level record. Whether it is kept is seen from it service performance, which activity 8.1.7.1 computes. What follows when it is not kept is stated by the breach action decision. It starts when a service becomes active or an IT service level review falls due. It reads the service, spend register, service request, incident, obligation, supplier and team plan records. It is held to the decision rights record. The IT agent performs it. It writes the it service level and service records. It raises a contract request. It computes it demand forecast."
export const e8_1_5: Element = {
  id: "8.1.5", level: 3, parent: E8_1,
  pcf_id: 20632,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: ItServiceLevel, words: "how well each IT service runs" }, {
    parties: proposed({ record: Service }, TEMPLATE_DRAFT),
    promises: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    kept: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    broken: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItServiceLevel, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: ItDemandForecast, type: "computed", place: "inside", by: ItDemandForecastComputation },
    { record: ContractRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Incident, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceBecameActive },
    { kind: "schedule", ref: ItServiceLevelReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 20633, name: "Understand IT service requirements"
// APQC PCF 8.0, element 20633, definition: "Understand requirements related to information technology services considering enterprise-level effects and understand potential achievements in the business environment."
// Ours, printed from the slots below, name: "Understand each requirement of an IT service"
// Ours, printed from the slots below, definition: "Understand each requirement of an IT service, so that whoever makes an IT service, and whoever checks it, mean the same thing by done. What must hold is stated by the it service level record. Where it comes from is stated by the service request record, the obligation record and the team plan record. What must meet it is stated by the service record. By when it must hold is stated by the obligation record and the service request record. That it holds is shown by it service performance, which activity 8.1.7.1 computes. It is changed or dropped only by the decision rights record. It starts when a service becomes active or an IT service level review falls due. It reads the service, service request, obligation and team plan records. It is held to the decision rights record. The IT agent performs it. It writes the it service level record."
export const e8_1_5_1: Element = {
  id: "8.1.5.1", level: 4, parent: E8_1_5,
  pcf_id: 20633,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ItServiceLevel, words: "an IT service" }, {
    must_hold: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: ServiceRequest }, { record: Obligation }, { record: TeamPlan }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Service }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    check: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20634, name: "Forecast IT service demand"
// APQC PCF 8.0, element 20634, definition: "Forecasting demand for IT services using current business growth, research, and customer feedback. Refine these forecasts, inspect the approach used in creating forecasts, and determine its accuracy."
// Ours, printed from the slots below, name: "Make the forecast of demand for IT services"
// Ours, printed from the slots below, definition: "Make the forecast of demand for IT services, so that the business prepares for the demand for IT services it is likely to see, and learns how far off it was. What is expected is stated by it demand forecast, which activity 8.1.5.2 computes. The period it is for is stated by it demand forecast, which activity 8.1.5.2 computes. It is worked out from the service request record, the service record and the spend register record. What it takes for granted is stated by nothing, because no record says how much growth the forecast counts on. The certainty is stated by nothing, because no record gives a range or a chance for the figure. How far off it turned out is seen from it demand forecast, which activity 8.1.5.2 computes and the service request record. It starts when a service becomes active or an IT service level review falls due. It reads the service, service request and spend register records. It is held to the decision rights record. The IT agent performs it. It computes it demand forecast."
export const e8_1_5_2: Element = {
  id: "8.1.5.2", level: 4, parent: E8_1_5,
  pcf_id: 20634,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: Service, words: "demand for IT services" }, {
    figure: proposed({ computed: ItDemandForecastComputation, from: E8_1_5_2 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: ItDemandForecastComputation, from: E8_1_5_2 }, TEMPLATE_DRAFT),
    basis: proposed([{ record: ServiceRequest }, { record: Service }, { record: SpendRegister }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "no record says how much growth the forecast counts on" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record gives a range or a chance for the figure" }, TEMPLATE_DRAFT),
    error: proposed([{ computed: ItDemandForecastComputation, from: E8_1_5_2 }, { record: ServiceRequest }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItDemandForecast, type: "computed", place: "inside", by: ItDemandForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20635, name: "Maintain IT services catalog"
// APQC PCF 8.0, element 20635, definition: "Maintain information about IT deliverables, prices, contact points, and processes for requesting a service."
// Ours, printed from the slots below, name: "Keep up the information about every IT service on offer"
// Ours, printed from the slots below, definition: "Keep up the information about every IT service on offer, so that anyone who may see it can rely on what is on record about every IT service on offer. What it says is stated by the service record. Where it comes from is stated by the service record and the it service level record. What it is used for is stated by the IT service catalog record. That it is right is shown by nothing, because no record says when a service was last checked against what is really offered. Who may see and change it is stated by the permission record. How long it is kept is stated by the service record. It starts when the it service level record is written. It reads the service and it service level records. It is held to the decision rights record. The IT agent performs it. It writes the service record."
export const e8_1_5_3: Element = {
  id: "8.1.5.3", level: 4, parent: E8_1_5,
  pcf_id: 20635,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Service, words: "every IT service on offer" }, {
    holds: proposed({ record: Service }, TEMPLATE_DRAFT),
    source: proposed([{ record: Service }, { record: ItServiceLevel }], TEMPLATE_DRAFT),
    used_for: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says when a service was last checked against what is really offered" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20636, name: "Define service level agreement"
// APQC PCF 8.0, element 20636, definition: "Designing and maintaining commitment of service by performance evaluation of IT services and communicate the results to the management."
// Ours, printed from the slots below, name: "Draft the agreement on the hours, targets and response of one IT service"
// Ours, printed from the slots below, definition: "Draft the agreement on the hours, targets and response of one IT service, so that each side knows what it promised about the hours, targets and response of one IT service, and can hold the other to it. Who is bound is stated by the service record. What each side must do is stated by the it service level record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the it service level record. Whether it is kept is seen from it service performance, which activity 8.1.7.1 computes. What follows when it is not kept is stated by the breach action decision. It starts when the service record is written or the it demand forecast record is written. It reads the service, obligation and it demand forecast records. It is held to the decision rights record. The IT agent performs it. It writes the it service level record."
export const e8_1_5_4: Element = {
  id: "8.1.5.4", level: 4, parent: E8_1_5,
  pcf_id: 20636,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("draft", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: ItServiceLevel, words: "the hours, targets and response of one IT service" }, {
    parties: proposed({ record: Service }, TEMPLATE_DRAFT),
    promises: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    kept: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    broken: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ItDemandForecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20637, name: "Maintain IT customer contracts"
// APQC PCF 8.0, element 20637, definition: "Maintaining and documenting commitment of service to staff for information technology contracts including providing software or hardware solution through communication channels like phone, email, and on-site services."
// Ours, printed from the slots below, name: "Ask for the agreement on what an outside supplier promises for an IT service"
// Ours, printed from the slots below, definition: "Ask for the agreement on what an outside supplier promises for an IT service, so that each side knows what it promised about what an outside supplier promises for an IT service, and can hold the other to it. Who is bound is stated by the contract record and the supplier record. What each side must do is stated by the contract record and a contract request that activity 8.1.5.5 raises. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the contract record. Whether it is kept is seen from it service performance, which activity 8.1.7.1 computes. What follows when it is not kept is stated by the contract record. It starts when the service record is written or the it service level record is written. It reads the service, it service level, supplier and obligation records. It is held to the decision rights record. The IT agent performs it. It raises a contract request."
export const e8_1_5_5: Element = {
  id: "8.1.5.5", level: 4, parent: E8_1_5,
  pcf_id: 20637,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Contract, words: "what an outside supplier promises for an IT service" }, {
    parties: proposed([{ record: Contract }, { record: Supplier }], TEMPLATE_DRAFT),
    promises: proposed([{ record: Contract }, { request: ContractRequest, raised_by: E8_1_5_5 }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: Contract }, TEMPLATE_DRAFT),
    kept: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    broken: proposed({ record: Contract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContractRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20638, name: "Negotiate and establish service level agreements"
// APQC PCF 8.0, element 20638, definition: "Establish a service level agreement, which is a negotiated agreement designed to create a common understanding about services, priorities, and responsibilities."
// Ours, printed from the slots below, name: "Settle the agreement on one IT service with the people who use it"
// Ours, printed from the slots below, definition: "Settle the agreement on one IT service with the people who use it, so that each side knows what it promised about one IT service with the people who use it, and can hold the other to it. Who is bound is stated by the service record. What each side must do is stated by the it service level record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the it service level record. Whether it is kept is seen from it service performance, which activity 8.1.7.1 computes. What follows when it is not kept is stated by the breach action decision. It starts when the service record is written. It reads the service and it service level records. It is held to the decision rights record. The founder performs it. It writes the it service level record."
export const e8_1_5_6: Element = {
  id: "8.1.5.6", level: 4, parent: E8_1_5,
  pcf_id: 20638,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: ItServiceLevel, words: "one IT service with the people who use it" }, {
    parties: proposed({ record: Service }, TEMPLATE_DRAFT),
    promises: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    kept: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    broken: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_1_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create a common understanding about services , priorities , and responsibilities", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20640, name: "Develop and maintain improvement processes"
// APQC PCF 8.0, element 20640, definition: "Conveying the improvement opportunities for the business and level of IT services. Leverage the results obtained from the performance metrics of the business and IT service levels to identify and recognize any opportunities that would improve or enhance the efficiency of the business and IT service-level structure. Communicate these opportunities to management in order for the improvements to take effect."
// Ours, printed from the slots below, name: "Propose each change to an IT service that could serve people better"
// Ours, printed from the slots below, definition: "Propose each change to an IT service that could serve people better, so that an IT service that could serve people better is altered on purpose, and what depended on the old way still works. What is altered is stated by the it service level record. Why it is made is stated by it service performance, which activity 8.1.7.1 computes, the incident record and the service request record. Whom and what it touches is stated by the service record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by it service performance, which activity 8.1.7.1 computes. It starts when a service becomes active or an IT service level review falls due. It reads the it service level, incident and service request records. It is held to the decision rights record. The IT agent performs it. It writes the it service level record."
export const e8_1_5_7: Element = {
  id: "8.1.5.7", level: 4, parent: E8_1_5,
  pcf_id: 20640,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ItServiceLevel, words: "an IT service that could serve people better" }, {
    from_to: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { record: Incident }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    touches: proposed({ record: Service }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify and recognize any opportunities that would improve or enhance the efficiency of the business and IT service - level structure", DEFINITION_CUE, 0.78),
  arrows: derived(readersOfWhatItWrites),
};
