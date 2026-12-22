// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1, E1_4, E1_4_1, E1_4_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BusinessModelTemplate, DecisionTemplate, InformationTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { ValidationSolution } from "../../../records/types/validation-solution.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BusinessModelGovernanceDecision = owed("business-model-governance", "decision", "a decision kind with no module yet", "business model governance");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ValuePropositionAccepted = owed("value-proposition-accepted", "trigger", "an event with no module yet", "the value proposition is accepted");

// APQC PCF 8.0, element 20945, name: "Develop business models"
// APQC PCF 8.0, element 20945, definition: "Creating an economic model that describes the goals of an organization, and the business processes needed to achieve those goals. This involves information gathering, securing necessary approvals and authorizations, integrating with preexisting models, including the general business concept [10002] and business strategy [10015], and formally accepting the model as the basis for organization's day- to-day operations."
// Ours, printed from the slots below, name: "Build and adopt the business model of the business"
// Ours, printed from the slots below, definition: "Build and adopt the business model of the business, so that the business can be seen to earn more than it costs before it is built out. Who pays, and who uses, is stated by the stakeholder profile record and the validation pricing record. What they get is stated by the value proposition record. How it reaches them is stated by the business model record. How it earns is stated by the business model record and the validation pricing record. What it takes to run is stated by the business model record and the budget record. What must be true for it to work is stated by the bet record and the validation solution record. It starts when the value proposition is accepted. It reads the value proposition, stakeholder profile, constraints, product, budget, money summary, competitor, validation pricing and validation solution records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_1: Element = {
  id: "1.4.1", level: 3, parent: E1_4,
  pcf_id: 20945,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("build and adopt", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessModelTemplate, { of: BusinessModel, words: "the business" }, {
    customers: proposed([{ record: StakeholderProfile }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    value: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    reaches: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    earns: proposed([{ record: BusinessModel }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    takes: proposed([{ record: BusinessModel }, { record: Budget }], TEMPLATE_DRAFT),
    must_be_true: proposed([{ record: Bet }, { record: ValidationSolution }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1 }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ValuePropositionAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_4_2,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 20946, name: "Assemble business model information"
// APQC PCF 8.0, element 20946, definition: "Collecting all relevant materials needed to develop the business model, so that it can adequately model its processes."
// Ours, printed from the slots below, name: "Gather the information about how the business earns and spends"
// Ours, printed from the slots below, definition: "Gather the information about how the business earns and spends, so that anyone who may see it can rely on what is on record about how the business earns and spends. What it says is stated by the business model record. Where it comes from is stated by the value proposition record, the stakeholder profile record, the product record, the validation pricing record, the validation solution record, the competitor record, the budget record and the money summary record. What it is used for is stated by the business model record. That it is right is shown by the validation pricing record and the validation solution record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long what was gathered is kept. It starts when the value proposition is accepted. It reads the value proposition, stakeholder profile, constraints, product, budget, money summary, competitor, validation pricing and validation solution records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_1_1: Element = {
  id: "1.4.1.1", level: 4, parent: E1_4_1,
  pcf_id: 20946,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: BusinessModel, words: "how the business earns and spends" }, {
    holds: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    source: proposed([{ record: ValueProposition }, { record: StakeholderProfile }, { record: Product }, { record: ValidationPricing }, { record: ValidationSolution }, { record: Competitor }, { record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    used_for: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    correct: proposed([{ record: ValidationPricing }, { record: ValidationSolution }], TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long what was gathered is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20947, name: "Secure appropriate approvals"
// APQC PCF 8.0, element 20947, definition: "Obtaining required permissions, licenses and authorizations that legitimize the business, help to mitigate associated risks and safeguard the operations."
// Ours, printed from the slots below, name: "Get the decision about approving the business model"
// Ours, printed from the slots below, definition: "Get the decision about approving the business model, so that the choice about approving the business model is made once, by the one who may make it, for reasons that can be read later. The question is stated by the business model record. What could be chosen is stated by the business model record. The options are judged by the business model governance decision. What is known about each option is stated by the business model record. Who may decide is stated by the decision rights record and the business model governance decision. What follows from it is stated by the business model record. It starts when the value proposition is accepted. It reads the business model record. It is held to the business model governance record. The founder performs it. It writes the business model record."
export const e1_4_1_2: Element = {
  id: "1.4.1.2", level: 4, parent: E1_4_1,
  pcf_id: 20947,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("get", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: BusinessModel, words: "approving the business model" }, {
    question: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    options: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    criteria: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
    evidence: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { decision: BusinessModelGovernanceDecision }], TEMPLATE_DRAFT),
    consequences: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20948, name: "Identify integration points with existing models"
// APQC PCF 8.0, element 20948, definition: "Ensuring coherence with pre-existing models to avoid contradictions between models. Make sure that all models represent the same long-term vision."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between the business model and the plans other functions keep"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between the business model and the plans other functions keep, so that whether the fit between the business model and the plans other functions keep is good enough is known from evidence, and something is done about it. What is looked at is stated by the business model record. It is held against the product record and the budget record. The evidence is stated by the product record and the budget record. What was found is stated by the business model record. Who judges is stated by the role record. What is done about it is stated by the business model record. It starts when the value proposition is accepted. It reads the business model, product and budget records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_1_3: Element = {
  id: "1.4.1.3", level: 4, parent: E1_4_1,
  pcf_id: 20948,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: BusinessModel, words: "the fit between the business model and the plans other functions keep" }, {
    of: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    against: proposed([{ record: Product }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Product }, { record: Budget }], TEMPLATE_DRAFT),
    found: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessModel, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20949, name: "Adopt the business model"
// APQC PCF 8.0, element 20949, definition: "Consenting to a particular business model and formally accepting it to serve as the set of guiding principles in operating the company."
// Ours, printed from the slots below, name: "Put into use the business model of the business"
// Ours, printed from the slots below, definition: "Put into use the business model of the business, so that the business can be seen to earn more than it costs before it is built out. Who pays, and who uses, is stated by the stakeholder profile record. What they get is stated by the value proposition record. How it reaches them is stated by the business model record. How it earns is stated by the business model record. What it takes to run is stated by the business model record. What must be true for it to work is stated by the bet record. It starts when the value proposition is accepted. It reads the business model record. It is held to the business model governance record. The founder performs it. It writes the business model record."
export const e1_4_1_4: Element = {
  id: "1.4.1.4", level: 4, parent: E1_4_1,
  pcf_id: 20949,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("put into use", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessModelTemplate, { of: BusinessModel, words: "the business" }, {
    customers: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    value: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    reaches: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    earns: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    takes: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    must_be_true: proposed({ record: Bet }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to serve as the set of guiding principles in operating the company", DEFINITION_CUE, 0.81, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
