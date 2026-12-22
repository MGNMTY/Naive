// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_2, E2_2_3, E2_2_3_1, E2_2_3_2, E2_2_3_3 } from "./handles.ts";
import { E13_2_1, E13_2_3, E13_4_1, E13_8_2 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2, E9_4_1 } from "../../finance/pcf/handles.ts";
import { E8_5_1 } from "../../it/pcf/handles.ts";
import { E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E1_3_1, E1_3_3 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { IdeaTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TermEngineControl = owed("term-engine", "control", "a rule the function views name, with no module yet", "term engine (EE-095) for classification terms");
const ConceptSelectionDecision = owed("concept-selection", "decision", "a decision kind with no module yet", "concept selection");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const ConsiderBundleRequest = owed("consider-bundle", "request", "a request kind with no module yet", "consider bundle");
const SupportModelRequest = owed("support-model", "request", "a request kind with no module yet", "support model");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CapabilityScoredAboveLine = owed("capability-scored-above-line", "trigger", "an event with no module yet", "a capability is proposed with a score above the line");
const ObligationChanged = owed("obligation-changed", "trigger", "an event with no module yet", "an obligation changes");
const SupportPolicyChanged = owed("support-policy-changed", "trigger", "an event with no module yet", "the support policy changes");

// APQC PCF 8.0, element 19990, name: "Define product/service development requirements"
// APQC PCF 8.0, element 19990, definition: "Encompassing the identification and capture of new product/service requirements or potential improvements to current products/services. Collaborating with members of the supply chain to ensure the feasibility of what is being defined in the requirements. For example, a product with manufacturing requirements that supply chain cannot currently fulfill requires a corporate decision to either upgrade manufacturing capabilities or abandon the new product. Enterprise-level effects and needs must be considered. Depending on the nature of the final product or service, these requirements are often defined as a set of abilities, such as availability or reliability, that influence product development decisions."
// Ours, printed from the slots below, name: "Define each requirement of a product and the support that comes with it"
// Ours, printed from the slots below, definition: "Define each requirement of a product and the support that comes with it, so that whoever makes a product and the support that comes with it, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record, the obligation record and the validation problem record. What must meet it is stated by the product capability record and the support policy record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the requirement, product capability, goal, stakeholder profile, validation problem, constraints, validation interview, obligation, industry anatomy, support policy, support case, opportunity and connection records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It writes the requirement record. It raises a support model request and a request to consider bundle."
export const e2_2_3: Element = {
  id: "2.2.3", level: 3, parent: E2_2,
  pcf_id: 19990,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product and the support that comes with it" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: Obligation }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: ProductCapability }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Requirement, type: "stored", place: "inside" },
    { record: SupportModelRequest, type: "stored", place: "inside" },
    { record: ConsiderBundleRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Obligation, source: E2 },
    { ref: TermEngineControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityScoredAboveLine },
    { kind: "event", ref: ObligationChanged },
    { kind: "event", ref: SupportPolicyChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the feasibility of what is being defined in the requirements", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: proposed([{"to":E13_2_3,"kind":"input"},{"to":E9_4_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_8_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11331, name: "Define product/service requirements"
// APQC PCF 8.0, element 11331, definition: "Determining requirements related to the creation of the product/service. Explain potential achievements that could be made."
// Ours, printed from the slots below, name: "Define each requirement of a new or improved product"
// Ours, printed from the slots below, definition: "Define each requirement of a new or improved product, so that whoever makes a new or improved product, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record, the obligation record, the constraints record and the validation problem record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the requirement, product capability, goal, obligation, constraints, stakeholder profile, validation problem, validation interview, industry anatomy and connection records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It writes the requirement record."
export const e2_2_3_1: Element = {
  id: "2.2.3.1", level: 4, parent: E2_2_3,
  pcf_id: 11331,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a new or improved product" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: Obligation }, { record: Constraints }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Obligation, source: E2_2_3 },
    { ref: TermEngineControl, source: E2_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19991, name: "Define basic functional requirements"
// APQC PCF 8.0, element 19991, definition: "Determining the operations of functions related to the product/service in the marketing environment."
// Ours, printed from the slots below, name: "Define each requirement of a product that does the job it is bought for"
// Ours, printed from the slots below, definition: "Define each requirement of a product that does the job it is bought for, so that whoever makes a product that does the job it is bought for, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record, the validation problem record and the validation interview record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability, goal, validation problem and validation interview records. It is held to the term engine (EE-095) for classification terms record. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_1: Element = {
  id: "2.2.3.1.1", level: 5, parent: E2_2_3_1,
  pcf_id: 19991,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that does the job it is bought for" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: ValidationProblem }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16808, name: "Derive interoperability requirements for products and services"
// APQC PCF 8.0, element 16808, definition: "Determining the ability of products and services to work together, exchange and use information in a multi-vendor, multi-network, and multi-service environment."
// Ours, printed from the slots below, name: "Derive each requirement of a product that works with other systems"
// Ours, printed from the slots below, definition: "Derive each requirement of a product that works with other systems, so that whoever makes a product that works with other systems, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the connection record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability and connection records. It is held to the term engine (EE-095) for classification terms record. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_2: Element = {
  id: "2.2.3.1.2", level: 5, parent: E2_2_3_1,
  pcf_id: 16808,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that works with other systems" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16809, name: "Derive safety requirements for products and services"
// APQC PCF 8.0, element 16809, definition: "Developing safety requirements in line with environmental safety, occupational health and safety, and community health and safety guidelines."
// Ours, printed from the slots below, name: "Derive each requirement of a product that is safe for people and for nature"
// Ours, printed from the slots below, definition: "Derive each requirement of a product that is safe for people and for nature, so that whoever makes a product that is safe for people and for nature, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the obligation record and the constraints record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability, obligation and constraints records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_3: Element = {
  id: "2.2.3.1.3", level: 5, parent: E2_2_3_1,
  pcf_id: 16809,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that is safe for people and for nature" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: Constraints }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Obligation, source: E2_2_3_1 },
    { ref: TermEngineControl, source: E2_2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16810, name: "Derive security requirements for products and services"
// APQC PCF 8.0, element 16810, definition: "Implementing security requirements through authentication and encryption of CE device data stream. Utilize security measures such as cryptographic protocols and hardware security (smart cards)."
// Ours, printed from the slots below, name: "Derive each requirement of a product that keeps intruders out"
// Ours, printed from the slots below, definition: "Derive each requirement of a product that keeps intruders out, so that whoever makes a product that keeps intruders out, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the obligation record and the connection record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability, obligation and connection records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_4: Element = {
  id: "2.2.3.1.4", level: 5, parent: E2_2_3_1,
  pcf_id: 16810,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.44), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that keeps intruders out" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: Connection }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Obligation, source: E2_2_3_1 },
    { ref: TermEngineControl, source: E2_2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16811, name: "Derive regulatory compliance requirements"
// APQC PCF 8.0, element 16811, definition: "Meeting regulatory requirements set forth by such directives as RoHS, WEEE, ELV, and REACH."
// Ours, printed from the slots below, name: "Derive each requirement of a product that obeys the law wherever it is sold"
// Ours, printed from the slots below, definition: "Derive each requirement of a product that obeys the law wherever it is sold, so that whoever makes a product that obeys the law wherever it is sold, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the obligation record and the industry anatomy record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability, obligation and industry anatomy records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_5: Element = {
  id: "2.2.3.1.5", level: 5, parent: E2_2_3_1,
  pcf_id: 16811,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that obeys the law wherever it is sold" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Obligation, source: E2_2_3_1 },
    { ref: TermEngineControl, source: E2_2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16812, name: "Derive requirements from industry standards"
// APQC PCF 8.0, element 16812, definition: "Complying with consumer electronic industry standards developed by the Consumer Technology Association (CTA)."
// Ours, printed from the slots below, name: "Derive each requirement of a product that meets its industry's own standards"
// Ours, printed from the slots below, definition: "Derive each requirement of a product that meets its industry's own standards, so that whoever makes a product that meets its industry's own standards, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the industry anatomy record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability and industry anatomy records. It is held to the term engine (EE-095) for classification terms record. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_6: Element = {
  id: "2.2.3.1.6", level: 5, parent: E2_2_3_1,
  pcf_id: 16812,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that meets its industry's own standards" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: IndustryAnatomy }, TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19992, name: "Develop user experience requirements"
// APQC PCF 8.0, element 19992, definition: "Identifying and creating steps and tools to develop the user experience."
// Ours, printed from the slots below, name: "Write each requirement of a product that is easy and pleasant to use"
// Ours, printed from the slots below, definition: "Write each requirement of a product that is easy and pleasant to use, so that whoever makes a product that is easy and pleasant to use, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the stakeholder profile record and the validation interview record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability, stakeholder profile, validation problem and validation interview records. It is held to the term engine (EE-095) for classification terms record. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_7: Element = {
  id: "2.2.3.1.7", level: 5, parent: E2_2_3_1,
  pcf_id: 19992,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product that is easy and pleasant to use" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: StakeholderProfile }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16814, name: "Derive ‘services-as-a-product’ offering"
// APQC PCF 8.0, element 16814, definition: "Productizing the service by defining the scope of the service/cost. Target market for the service and make the service more tangible."
// Ours, printed from the slots below, name: "Define each requirement of a service sold like a product for a set scope and price"
// Ours, printed from the slots below, definition: "Define each requirement of a service sold like a product for a set scope and price, so that whoever makes a service sold like a product for a set scope and price, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record and the stakeholder profile record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability, goal and stakeholder profile records. It is held to the term engine (EE-095) for classification terms record. The products agent performs it. It writes the requirement record."
export const e2_2_3_1_8: Element = {
  id: "2.2.3.1.8", level: 5, parent: E2_2_3_1,
  pcf_id: 16814,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a service sold like a product for a set scope and price" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16815, name: "Define post launch support model"
// APQC PCF 8.0, element 16815, definition: "Defining SLAs (Service Level Agreement) and service level KPIs (Key Performance Indicator)."
// Ours, printed from the slots below, name: "Define each requirement of the support customers get after a launch"
// Ours, printed from the slots below, definition: "Define each requirement of the support customers get after a launch, so that whoever makes the support customers get after a launch, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record and a support model request that activity 2.2.3.2 raises. Where it comes from is stated by the support case record and the support policy record. What must meet it is stated by the support policy record and the service level record. By when it must hold is stated by the requirement record. That it holds is shown by the service level record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the requirement, product capability, support policy and support case records. It is held to the term engine (EE-095) for classification terms record. The products agent performs it. It writes the requirement record. It raises a support model request."
export const e2_2_3_2: Element = {
  id: "2.2.3.2", level: 4, parent: E2_2_3,
  pcf_id: 16815,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: SupportPolicy, words: "the support customers get after a launch" }, {
    must_hold: proposed([{ record: Requirement }, { request: SupportModelRequest, raised_by: E2_2_3_2 }], TEMPLATE_DRAFT),
    asked_by: proposed([{ record: SupportCase }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: SupportPolicy }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Requirement, type: "stored", place: "inside" },
    { record: SupportModelRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17389, name: "Identify product/service bundling opportunities"
// APQC PCF 8.0, element 17389, definition: "Establishing areas of growth and further development of product/service mix, customization, market based changes, etc., to further demonstrate value to the customer in the competition."
// Ours, printed from the slots below, name: "Find each idea for selling several products together as one"
// Ours, printed from the slots below, definition: "Find each idea for selling several products together as one, so that a good idea for selling several products together as one is not lost, and a weak one is dropped early. The thing itself is stated by a request to consider bundle that activity 2.2.3.3 raises. Who had it is stated by the opportunity record. The need it would meet is stated by the stakeholder profile record. What it could be worth is stated by the opportunity record. The cheapest way to find out is stated by nothing, because no record says how a bundle is tried out before it is offered. Whether it is taken up, kept or dropped is stated by the concept selection decision. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability, opportunity and stakeholder profile records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It raises a request to consider bundle."
export const e2_2_3_3: Element = {
  id: "2.2.3.3", level: 4, parent: E2_2_3,
  pcf_id: 17389,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.48), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Product, words: "selling several products together as one" }, {
    what: proposed({ request: ConsiderBundleRequest, raised_by: E2_2_3_3 }, TEMPLATE_DRAFT),
    from: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    need: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how a bundle is tried out before it is offered" }, TEMPLATE_DRAFT),
    fate: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConsiderBundleRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
