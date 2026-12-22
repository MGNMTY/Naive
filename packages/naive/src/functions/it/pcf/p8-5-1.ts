// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_5, E8_5_1, E8_5_3_7, E8_5_4_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, Governance, InvestmentPortfolio, ProcessTemplate, RequirementTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../records/types/instruction-file.record.ts";
import { LanguageRubric } from "../../../records/types/language-rubric.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { ToolCatalog } from "../../../records/types/tool-catalog.record.ts";
import { VisibilityRubric } from "../../../records/types/visibility-rubric.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ArchitectureConformanceComputation = owed("architecture-conformance", "computation", "a computation with no module yet");
const BuildOrBuyDecision = owed("build-or-buy", "decision", "a decision kind with no module yet", "build or buy");
const SolutionLifecycleDecision = owed("solution-lifecycle", "decision", "a decision kind with no module yet", "solution lifecycle");
const ChangeAsked = owed("change", "request", "a request kind with no module yet", "change");
const PolicyExceptionRequest = owed("policy-exception", "request", "a request kind with no module yet", "policy exception");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const BusinessCaseDecided = owed("business-case-decided", "trigger", "an event with no module yet", "a business case is decided");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const ToolRequested = owed("tool-requested", "trigger", "a request with no module yet", "a tool is asked for");

// APQC PCF 8.0, element 20785, name: "Develop service/solution and integration strategy"
// APQC PCF 8.0, element 20785, definition: "Developing service/solution along with creating a strategy that provides a base for delivering service/solution aligned with overall business needs. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct research within the services/solutions field for development and integration."
// Ours, printed from the slots below, name: "Set the strategy for building, buying and joining up software"
// Ours, printed from the slots below, definition: "Set the strategy for building, buying and joining up software, so that the separate choices about building, buying and joining up software pull the same way. The goal it serves is stated by the requirement record and the product record. What stands in the way is stated by the constraints record. The approach chosen is stated by the build or buy decision. What it chooses not to do is stated by the build or buy decision. Why it should work is stated by the product capability record and the spend register record. Whether it works is seen from the connection record. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the product, product capability, requirement, constraints, spend register, architecture principle and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the connection and instruction file records. It records the build or buy decision. It raises a policy exception request."
export const e8_5_1: Element = {
  id: "8.5.1", level: 3, parent: E8_5,
  pcf_id: 20785,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: BuildOrBuyDecision, words: "building, buying and joining up software" }, {
    end: proposed([{ record: Requirement }, { record: Product }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    approach: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ProductCapability }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed({ record: Connection }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Connection, type: "stored", place: "inside" },
    { record: InstructionFile, type: "stored", place: "inside" },
    { record: BuildOrBuyDecision, type: "stored", place: "inside" },
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: BusinessCaseDecided },
    { kind: "request", ref: ToolRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20786, name: "Determine IT service/solution development"
// APQC PCF 8.0, element 20786, definition: "Determining the development of IT service/solution. Analyze the pros and cons of IT service/solution and it's methods on the basis of their cost effectiveness and development value."
// Ours, printed from the slots below, name: "Make the decision about whether to build or buy each piece of software"
// Ours, printed from the slots below, definition: "Make the decision about whether to build or buy each piece of software, so that the choice about whether to build or buy each piece of software is made once, by the one who may make it, for reasons that can be read later. The question is stated by the build or buy decision. What could be chosen is stated by the build or buy decision. The options are judged by the constraints record and the requirement record. What is known about each option is stated by the spend register record and the product capability record. Who may decide is stated by the decision rights record. What follows from it is stated by the connection record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the product, product capability, requirement, constraints and spend register records. It is held to the decision rights record. The founder performs it. It records the build or buy decision."
export const e8_5_1_1: Element = {
  id: "8.5.1.1", level: 4, parent: E8_5_1,
  pcf_id: 20786,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: BuildOrBuyDecision, words: "whether to build or buy each piece of software" }, {
    question: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: Requirement }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SpendRegister }, { record: ProductCapability }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BuildOrBuyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20787, name: "Define IT service/solution development processes/standards"
// APQC PCF 8.0, element 20787, definition: "Establishing the methods and processes as the foundation for developing new IT platforms, components, software, and explore new standards for better IT usage in the organization."
// Ours, printed from the slots below, name: "Write the process for building software to one standard"
// Ours, printed from the slots below, definition: "Write the process for building software to one standard, so that building software to one standard comes out the same way each time, whoever does the work. What starts it is stated by the requirement record. What it takes in is stated by the architecture principle record and the constraints record. The steps are stated by the instruction file record. The rules it is held to are stated by the architecture principle record and the constraints record. What comes out is stated by a change request that activity 8.5.4.1 raises. Whether it goes right is seen from architecture conformance, which activity 8.5.3.7 computes. Who answers for it is stated by the instruction file record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the architecture principle and constraints records. It is held to the decision rights record. The IT agent performs it. It writes the instruction file record."
export const e8_5_1_2: Element = {
  id: "8.5.1.2", level: 4, parent: E8_5_1,
  pcf_id: 20787,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: InstructionFile, words: "building software to one standard" }, {
    start: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ArchitecturePrinciple }, { record: Constraints }], TEMPLATE_DRAFT),
    steps: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ArchitecturePrinciple }, { record: Constraints }], TEMPLATE_DRAFT),
    result: proposed({ request: ChangeAsked, raised_by: E8_5_4_1 }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    owner: proposed({ record: InstructionFile }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InstructionFile, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20788, name: "Identify, deploy, and support development methodologies and tools"
// APQC PCF 8.0, element 20788, definition: "Identifying and implementing techniques and tools for development based on overall value addition to the IT environment."
// Ours, printed from the slots below, name: "Make the decision about which methods and tools software is built with"
// Ours, printed from the slots below, definition: "Make the decision about which methods and tools software is built with, so that the choice about which methods and tools software is built with is made once, by the one who may make it, for reasons that can be read later. The question is stated by the build or buy decision. What could be chosen is stated by the tool catalog record. The options are judged by the visibility rubric record and the language rubric record. What is known about each option is stated by the spend register record and the configuration item record. Who may decide is stated by the decision rights record. What follows from it is stated by the connection record and the instruction file record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the requirement, constraints, spend register, configuration item and architecture principle records. It is held to the decision rights record. The IT agent performs it. It records the build or buy decision."
export const e8_5_1_3: Element = {
  id: "8.5.1.3", level: 4, parent: E8_5_1,
  pcf_id: 20788,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: BuildOrBuyDecision, words: "which methods and tools software is built with" }, {
    question: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: ToolCatalog }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: VisibilityRubric }, { record: LanguageRubric }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SpendRegister }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Connection }, { record: InstructionFile }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BuildOrBuyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20789, name: "Establish service component criteria"
// APQC PCF 8.0, element 20789, definition: "Establishing standards for selection of IT service components."
// Ours, printed from the slots below, name: "Set each requirement of a software part worth buying or reusing"
// Ours, printed from the slots below, definition: "Set each requirement of a software part worth buying or reusing, so that whoever makes a software part worth buying or reusing, and whoever checks it, mean the same thing by done. What must hold is stated by the build or buy decision. Where it comes from is stated by the requirement record, the constraints record and the architecture principle record. What must meet it is stated by the connection record. By when it must hold is stated by nothing, because the test applies each time a part is chosen, and so has no date. That it holds is shown by the connection record. It is changed or dropped only by the decision rights record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the requirement, constraints and architecture principle records. It is held to the decision rights record. The IT agent performs it. It records the build or buy decision."
export const e8_5_1_4: Element = {
  id: "8.5.1.4", level: 4, parent: E8_5_1,
  pcf_id: 20789,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: BuildOrBuyDecision, words: "a software part worth buying or reusing" }, {
    must_hold: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Requirement }, { record: Constraints }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "the test applies each time a part is chosen, and so has no date" }, TEMPLATE_DRAFT),
    check: proposed({ record: Connection }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BuildOrBuyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20790, name: "Understand and select reusable service components"
// APQC PCF 8.0, element 20790, definition: "Understanding and selecting reusable service components so that they can be cost-effective and efficient."
// Ours, printed from the slots below, name: "Make the decision about which ready-made software parts to use"
// Ours, printed from the slots below, definition: "Make the decision about which ready-made software parts to use, so that the choice about which ready-made software parts to use is made once, by the one who may make it, for reasons that can be read later. The question is stated by the requirement record. What could be chosen is stated by the tool catalog record and the configuration item record. The options are judged by the build or buy decision. What is known about each option is stated by the product capability record and the configuration item record. Who may decide is stated by the decision rights record. What follows from it is stated by the connection record. It starts when the build or buy decision is taken. It reads the product capability, requirement, configuration item and build or buy records. It is held to the decision rights record. The IT agent performs it. It writes the connection record."
export const e8_5_1_5: Element = {
  id: "8.5.1.5", level: 4, parent: E8_5_1,
  pcf_id: 20790,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Connection, words: "which ready-made software parts to use" }, {
    question: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    options: proposed([{ record: ToolCatalog }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    criteria: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ProductCapability }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: BuildOrBuyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("they can be cost - effective", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20791, name: "Maintain service component portfolio"
// APQC PCF 8.0, element 20791, definition: "Creating and establishing service component portfolio by defining investments, and activities. Analyze and examine the value of the service component portfolio, and allocate resources towards it."
// Ours, printed from the slots below, name: "Keep the portfolio of software parts and outside systems"
// Ours, printed from the slots below, definition: "Keep the portfolio of software parts and outside systems, so that money and time go to the software parts and outside systems that serve the business best, and stop going to the rest. What is in it is stated by the connection record and the configuration item record. Each is judged by the build or buy decision. How much each one gets is stated by the spend register record. How the whole is balanced is stated by nothing, because no record weighs the software parts against each other as a whole. What leaves it, and why, is stated by the connection record and the solution lifecycle decision. Who decides is stated by the decision rights record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the connection, configuration item and spend register records. It is held to the decision rights record. The IT agent performs it. It writes the connection record."
export const e8_5_1_6: Element = {
  id: "8.5.1.6", level: 4, parent: E8_5_1,
  pcf_id: 20791,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Connection, words: "software parts and outside systems" }, {
    members: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    judged_by: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    share: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    balance: proposed({ none: "no record weighs the software parts against each other as a whole" }, TEMPLATE_DRAFT),
    dropped: proposed([{ record: Connection }, { decision: SolutionLifecycleDecision }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20792, name: "Establish development standards exception governance"
// APQC PCF 8.0, element 20792, definition: "Creating standards and procedures for developing IT services/solutions outside of defined business parameters."
// Ours, printed from the slots below, name: "Set up the governance of software built outside the usual standards"
// Ours, printed from the slots below, definition: "Set up the governance of software built outside the usual standards, so that decisions about software built outside the usual standards are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the policy exception record. Who holds each decision is stated by the decision rights record. Each decision is held to the instruction file record and the architecture principle record. Whether the rules are kept is seen from the policy exception record. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when the instruction file record is written. It reads the architecture principle, instruction file and constraints records. It is held to the decision rights record. The IT agent performs it. It raises a policy exception request."
export const e8_5_1_7: Element = {
  id: "8.5.1.7", level: 4, parent: E8_5_1,
  pcf_id: 20792,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: PolicyException, words: "software built outside the usual standards" }, {
    decisions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: InstructionFile }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    watching: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PolicyExceptionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
