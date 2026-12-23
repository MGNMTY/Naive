// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1_6, E8_1_7_1, E8_2_5, E8_2_6_1, E8_5_5, E8_7, E8_7_1, E8_7_3, E8_7_6, E8_7_7, E8_7_8 } from "./handles.ts";
import { E13_1_4 } from "../../capabilities/pcf/handles.ts";
import { E6_2_1 } from "../../customer-service/pcf/handles.ts";
import { E5_3_2, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, DesignTemplate, InvestmentPortfolio, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItPortfolioValueComputation = owed("it-portfolio-value", "computation", "a computation with no module yet");
const ItServicePerformanceComputation = owed("it-service-performance", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const ItDeliveryModelDecision = owed("it-delivery-model", "decision", "a decision kind with no module yet", "IT delivery model");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const SupplierRequest = owed("supplier", "request", "a request kind with no module yet", "supplier");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const ServiceCatalogChanged = owed("service-catalog-changed", "trigger", "an event with no module yet", "the service catalog changes");

// APQC PCF 8.0, element 20867, name: "Define and establish service delivery strategy"
// APQC PCF 8.0, element 20867, definition: "Defining and establishing strategy for delivering IT services and solutions to the users. Design an IT service delivery model that defines the processes and procedures needed to deliver the IT services and solutions."
// Ours, printed from the slots below, name: "Define the strategy for delivering IT services"
// Ours, printed from the slots below, definition: "Define the strategy for delivering IT services, so that the separate choices about delivering IT services pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the budget record and it service performance, which activity 8.1.7.1 computes. The approach chosen is stated by the IT delivery model decision. What it chooses not to do is stated by the IT delivery model decision. Why it should work is stated by the service record, the product record and the spend register record. Whether it works is seen from it service performance, which activity 8.1.7.1 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or the service catalog changes. It reads the goal, product, service, spend register, budget and supplier records. It is held to the decision rights record. The IT agent performs it. It records the IT delivery model decision. It raises a supplier request."
export const e8_7_1: Element = {
  id: "8.7.1", level: 3, parent: E8_7,
  pcf_id: 20867,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Service, words: "delivering IT services" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { computed: ItServicePerformanceComputation, from: E8_1_7_1 }], TEMPLATE_DRAFT),
    approach: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Service }, { record: Product }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItDeliveryModelDecision, type: "stored", place: "inside" },
    { record: SupplierRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Supplier, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ServiceCatalogChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver the IT services and solutions", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E13_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20868, name: "Assess business objectives and IT service delivery"
// APQC PCF 8.0, element 20868, definition: "Assessing the goals and objectives of IT service delivery and how it contributes to the overall business objectives. Align with the business objectives of the organization."
// Ours, printed from the slots below, name: "Make the assessment of the fit between IT services and the business's goals"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between IT services and the business's goals, so that whether the fit between IT services and the business's goals is good enough is known from evidence, and something is done about it. What is looked at is stated by the service record and the product record. It is held against the goal record. The evidence is stated by it service performance, which activity 8.1.7.1 computes. What was found is stated by the IT delivery model decision. Who judges is stated by the team plan record. What is done about it is stated by the IT delivery model decision. It starts when the intake of a new business is finished or the service catalog changes. It reads the goal, product and service records. It is held to the decision rights record. The IT agent performs it. It records the IT delivery model decision."
export const e8_7_1_1: Element = {
  id: "8.7.1.1", level: 4, parent: E8_7_1,
  pcf_id: 20868,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Service, words: "the fit between IT services and the business's goals" }, {
    of: proposed([{ record: Service }, { record: Product }], TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    found: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItDeliveryModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20869, name: "Define IT service delivery portfolio"
// APQC PCF 8.0, element 20869, definition: "Creating and establishing a repository of IT service delivery offerings."
// Ours, printed from the slots below, name: "Define the portfolio of IT services the business delivers"
// Ours, printed from the slots below, definition: "Define the portfolio of IT services the business delivers, so that money and time go to the IT services the business delivers that serve the business best, and stop going to the rest. What is in it is stated by the service record. Each is judged by the goal record and it portfolio value, which activity 8.2.6.1 computes. How much each one gets is stated by the budget record and the spend register record. How the whole is balanced is stated by the IT delivery model decision. What leaves it, and why, is stated by the service record. Who decides is stated by the decision rights record. It starts when the intake of a new business is finished or the service catalog changes. It reads the service record. It is held to the decision rights record. The IT agent performs it. It records the IT delivery model decision."
export const e8_7_1_2: Element = {
  id: "8.7.1.2", level: 4, parent: E8_7_1,
  pcf_id: 20869,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Service, words: "IT services the business delivers" }, {
    members: proposed({ record: Service }, TEMPLATE_DRAFT),
    judged_by: proposed([{ record: Goal }, { computed: ItPortfolioValueComputation, from: E8_2_6_1 }], TEMPLATE_DRAFT),
    share: proposed([{ record: Budget }, { record: SpendRegister }], TEMPLATE_DRAFT),
    balance: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    dropped: proposed({ record: Service }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItDeliveryModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Service, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20870, name: "Create and maintain IT service delivery model"
// APQC PCF 8.0, element 20870, definition: "Design and maintaining an IT service delivery model that defines the processes and procedures needed to deliver the IT services and solutions."
// Ours, printed from the slots below, name: "Create and maintain the design of the operation that delivers IT services"
// Ours, printed from the slots below, definition: "Create and maintain the design of the operation that delivers IT services, so that whoever makes the operation that delivers IT services knows what to make, and it does what it is for once made. What it must do is stated by the service record. Its parts, and how they fit, are stated by the IT delivery model decision. How it behaves in use is stated by the IT delivery model decision. What it must stay within is stated by the budget record. Why this was chosen is stated by the IT delivery model decision. That it works is shown by it service performance, which activity 8.1.7.1 computes. It is approved only by the decision rights record. It starts when the intake of a new business is finished or the service catalog changes. It reads the service, product and budget records. It is held to the decision rights record. The founder performs it. It records the IT delivery model decision."
export const e8_7_1_3: Element = {
  id: "8.7.1.3", level: 4, parent: E8_7_1,
  pcf_id: 20870,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("create and maintain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: Service, words: "the operation that delivers IT services" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    made_of: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    behaves: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    limits: proposed({ record: Budget }, TEMPLATE_DRAFT),
    why: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItDeliveryModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver the IT services and solutions", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20871, name: "Determine IT service delivery locations and activities"
// APQC PCF 8.0, element 20871, definition: "Determining locations and types of IT services and solutions which need to be delivered."
// Ours, printed from the slots below, name: "Make the decision about where each IT service is delivered from and what is done there"
// Ours, printed from the slots below, definition: "Make the decision about where each IT service is delivered from and what is done there, so that the choice about where each IT service is delivered from and what is done there is made once, by the one who may make it, for reasons that can be read later. The question is stated by the service record. What could be chosen is stated by the supplier record and the configuration item record. The options are judged by the goal record and the it service level record. What is known about each option is stated by the service record and the product record. Who may decide is stated by the decision rights record. What follows from it is stated by the IT delivery model decision. It starts when the intake of a new business is finished or the service catalog changes. It reads the service and product records. It is held to the decision rights record. The IT agent performs it. It records the IT delivery model decision."
export const e8_7_1_4: Element = {
  id: "8.7.1.4", level: 4, parent: E8_7_1,
  pcf_id: 20871,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Service, words: "where each IT service is delivered from and what is done there" }, {
    question: proposed({ record: Service }, TEMPLATE_DRAFT),
    options: proposed([{ record: Supplier }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: ItServiceLevel }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Service }, { record: Product }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItDeliveryModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20872, name: "Define IT service delivery sourcing strategy"
// APQC PCF 8.0, element 20872, definition: "Defining a strategy for sourcing delivery of IT services and solutions. Examine the pros and cons of various sources that can support the delivery process. Select the most feasible and cost-effective sources."
// Ours, printed from the slots below, name: "Define the strategy for whether the business or an outsider delivers each IT service"
// Ours, printed from the slots below, definition: "Define the strategy for whether the business or an outsider delivers each IT service, so that the separate choices about whether the business or an outsider delivers each IT service pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the budget record and the spend register record. The approach chosen is stated by the IT delivery model decision. What it chooses not to do is stated by the IT delivery model decision. Why it should work is stated by the service record, the supplier record and the spend register record. Whether it works is seen from supplier performance, which activity 4.2.5.2 computes and it service performance, which activity 8.1.7.1 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or the service catalog changes. It reads the service, spend register, budget and supplier records. It is held to the decision rights record. The IT agent performs it. It records the IT delivery model decision. It raises a supplier request."
export const e8_7_1_5: Element = {
  id: "8.7.1.5", level: 4, parent: E8_7_1,
  pcf_id: 20872,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Supplier, words: "whether the business or an outsider delivers each IT service" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { record: SpendRegister }], TEMPLATE_DRAFT),
    approach: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItDeliveryModelDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Service }, { record: Supplier }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: SupplierPerformanceComputation }, { computed: ItServicePerformanceComputation, from: E8_1_7_1 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItDeliveryModelDecision, type: "stored", place: "inside" },
    { record: SupplierRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_7_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
