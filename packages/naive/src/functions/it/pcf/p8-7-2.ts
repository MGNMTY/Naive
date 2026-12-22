// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_5_5, E8_7, E8_7_2, E8_7_5_10, E8_7_6, E8_7_6_1, E8_7_8 } from "./handles.ts";
import { E6_2_1, E6_2_2, E6_2_3, E6_5_1 } from "../../customer-service/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DesignTemplate, InvestmentPortfolio, PolicyTemplate, StrategyTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const OperationsHealthComputation = owed("operations-health", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const SupportDemandComputation = owed("support-demand", "computation", "a computation with no module yet");
const ItSupportModelDecision = owed("it-support-model", "decision", "a decision kind with no module yet", "IT support model");
const SupplierRequest = owed("supplier", "request", "a request kind with no module yet", "supplier");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const FirstServiceRequestMade = owed("first-service-request-made", "trigger", "an event with no module yet", "the first service request is made");
const SupportLoadCrossedLine = owed("support-load-crossed-line", "trigger", "an event with no module yet", "support load crosses a line");

// APQC PCF 8.0, element 20873, name: "Define and develop service support strategy"
// APQC PCF 8.0, element 20873, definition: "Defining and creating a strategy for provision of support to users of IT services and solutions."
// Ours, printed from the slots below, name: "Define the strategy for supporting the people who use IT"
// Ours, printed from the slots below, definition: "Define the strategy for supporting the people who use IT, so that the separate choices about supporting the people who use IT pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the support case record. The approach chosen is stated by the IT support model decision. What it chooses not to do is stated by the IT support model decision. Why it should work is stated by the support case record, the service record and the spend register record. Whether it works is seen from support demand, which activity 8.7.5.10 computes. It is settled, and changed, only by the decision rights record. It starts when the first service request is made or support load crosses a line. It reads the support policy, support case, product, service, team plan and spend register records. The IT agent performs it. It records the IT support model decision. It raises a supplier request."
export const e8_7_2: Element = {
  id: "8.7.2", level: 3, parent: E8_7,
  pcf_id: 20873,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: SupportPolicy, words: "supporting the people who use IT" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approach: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: SupportCase }, { record: Service }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSupportModelDecision, type: "stored", place: "inside" },
    { record: SupplierRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FirstServiceRequestMade },
    { kind: "event", ref: SupportLoadCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E6_2_3,"kind":"control"},{"to":E6_5_1,"kind":"control"},{"to":E8_5_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20874, name: "Assess business objectives and IT service support delivery"
// APQC PCF 8.0, element 20874, definition: "Assessing the goals of IT service support delivery and how it aligns to contribute to the overall business objectives."
// Ours, printed from the slots below, name: "Make the assessment of the fit between IT support and the business's goals"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between IT support and the business's goals, so that whether the fit between IT support and the business's goals is good enough is known from evidence, and something is done about it. What is looked at is stated by the support policy record and the service record. It is held against the goal record. The evidence is stated by the support case record. What was found is stated by the IT support model decision. Who judges is stated by the team plan record. What is done about it is stated by the IT support model decision. It starts when the first service request is made or support load crosses a line. It reads the product, service and support case records. The IT agent performs it. It records the IT support model decision."
export const e8_7_2_1: Element = {
  id: "8.7.2.1", level: 4, parent: E8_7_2,
  pcf_id: 20874,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportPolicy, words: "the fit between IT support and the business's goals" }, {
    of: proposed([{ record: SupportPolicy }, { record: Service }], TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    found: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSupportModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to contribute to the overall business objectives", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20875, name: "Define IT service support portfolio"
// APQC PCF 8.0, element 20875, definition: "Defining different IT support services and solutions such as remote support and cloud support. Include planned IT initiatives and ongoing IT services (such as application support)."
// Ours, printed from the slots below, name: "Define the portfolio of kinds of IT support on offer"
// Ours, printed from the slots below, definition: "Define the portfolio of kinds of IT support on offer, so that money and time go to the kinds of IT support on offer that serve the business best, and stop going to the rest. What is in it is stated by the service record and the IT support model decision. Each is judged by the support case record. How much each one gets is stated by the spend register record. How the whole is balanced is stated by the IT support model decision. What leaves it, and why, is stated by the IT support model decision. Who decides is stated by the decision rights record. It starts when the first service request is made or support load crosses a line. It reads the service, product and support case records. The IT agent performs it. It records the IT support model decision."
export const e8_7_2_2: Element = {
  id: "8.7.2.2", level: 4, parent: E8_7_2,
  pcf_id: 20875,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Service, words: "kinds of IT support on offer" }, {
    members: proposed([{ record: Service }, { decision: ItSupportModelDecision }], TEMPLATE_DRAFT),
    judged_by: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    share: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    balance: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    dropped: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSupportModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20876, name: "Create and maintain IT support model"
// APQC PCF 8.0, element 20876, definition: "Design and maintaining an IT support model that defines the processes and procedures needed to support users of IT services and solutions."
// Ours, printed from the slots below, name: "Create and maintain the design of the IT help desk"
// Ours, printed from the slots below, definition: "Create and maintain the design of the IT help desk, so that whoever makes the IT help desk knows what to make, and it does what it is for once made. What it must do is stated by the support policy record. Its parts, and how they fit, are stated by the IT support model decision. How it behaves in use is stated by the IT support model decision. What it must stay within is stated by the team plan record and the support policy record. Why this was chosen is stated by the IT support model decision. That it works is shown by support demand, which activity 8.7.5.10 computes. It is approved only by the decision rights record. It starts when the first service request is made or support load crosses a line. It reads the service, support policy, support case and team plan records. The founder performs it. It records the IT support model decision."
export const e8_7_2_3: Element = {
  id: "8.7.2.3", level: 4, parent: E8_7_2,
  pcf_id: 20876,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("create and maintain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: SupportPolicy, words: "the IT help desk" }, {
    does: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    made_of: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    behaves: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    limits: proposed([{ record: TeamPlan }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    why: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSupportModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20877, name: "Develop IT support service sourcing strategy"
// APQC PCF 8.0, element 20877, definition: "Developing a strategy for sourcing resources to support users of IT services and solutions. Establish sources that will make use of e-mail, live support software online, or a tool where users can log a call or incident in order to retrieve IT support."
// Ours, printed from the slots below, name: "Develop the strategy for whether the business or an outsider gives IT support"
// Ours, printed from the slots below, definition: "Develop the strategy for whether the business or an outsider gives IT support, so that the separate choices about whether the business or an outsider gives IT support pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the team plan record and the spend register record. The approach chosen is stated by the IT support model decision. What it chooses not to do is stated by the IT support model decision. Why it should work is stated by the service record, the team plan record and the spend register record. Whether it works is seen from supplier performance, which activity 4.2.5.2 computes and support demand, which activity 8.7.5.10 computes. It is settled, and changed, only by the decision rights record. It starts when the first service request is made or support load crosses a line. It reads the service, team plan and spend register records. The IT agent performs it. It records the IT support model decision. It raises a supplier request."
export const e8_7_2_4: Element = {
  id: "8.7.2.4", level: 4, parent: E8_7_2,
  pcf_id: 20877,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Supplier, words: "whether the business or an outsider gives IT support" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: TeamPlan }, { record: SpendRegister }], TEMPLATE_DRAFT),
    approach: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Service }, { record: TeamPlan }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: SupplierPerformanceComputation }, { computed: SupportDemandComputation, from: E8_7_5_10 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSupportModelDecision, type: "stored", place: "inside" },
    { record: SupplierRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20878, name: "Establish support service framework"
// APQC PCF 8.0, element 20878, definition: "Creating an agenda for the rules and regulations of support service that deal with providing support to users of IT services and solutions."
// Ours, printed from the slots below, name: "Establish the policy on answering a request for IT help"
// Ours, printed from the slots below, definition: "Establish the policy on answering a request for IT help, so that every case of answering a request for IT help is decided the same way, without asking each time. The rules are stated by the IT support model decision and the support policy record. Whom and what they bind is stated by the team plan record. The figures it fixes are stated by the support policy record. A departure from a rule is allowed by nothing, because an exception can be asked for only against a policy record, and the support rules are not one. A broken rule is seen from support demand, which activity 8.7.5.10 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the support policy says when it was last reviewed and not when it is next. It starts when the first service request is made or support load crosses a line. It reads the support policy and team plan records. The IT agent performs it. It records the IT support model decision."
export const e8_7_2_5: Element = {
  id: "8.7.2.5", level: 4, parent: E8_7_2,
  pcf_id: 20878,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: SupportPolicy, words: "answering a request for IT help" }, {
    rules: proposed([{ decision: ItSupportModelDecision }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    binds: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    limits: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    exceptions: proposed({ none: "an exception can be asked for only against a policy record, and the support rules are not one" }, TEMPLATE_DRAFT),
    breach: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the support policy says when it was last reviewed and not when it is next" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSupportModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20879, name: "Provide service support tools and technology"
// APQC PCF 8.0, element 20879, definition: "Providing the tools and techniques to support users of IT services and solutions, and choosing the most appropriate tools and techniques. Evaluate the pros and cons of all the methodologies and tools available. Choose the most efficient and effective methodology."
// Ours, printed from the slots below, name: "Choose and provide the system for taking and answering requests for IT help"
// Ours, printed from the slots below, definition: "Choose and provide the system for taking and answering requests for IT help, so that those who rely on taking and answering requests for IT help can count on it to work, and know what happens when it does not. What it does for its users is stated by the IT support model decision. What it is made of is stated by the support policy record and the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the team plan record. How well it is working is seen from operations health, which activity 8.7.6.1 computes. What happens when it fails is stated by the connection record. Who answers for it is stated by the configuration item record. It starts when the first service request is made or support load crosses a line. It reads the support case and spend register records. The IT agent performs it. It records the IT support model decision."
export const e8_7_2_6: Element = {
  id: "8.7.2.6", level: 4, parent: E8_7_2,
  pcf_id: 20879,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("choose and provide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "taking and answering requests for IT help" }, {
    does: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    parts: proposed([{ record: SupportPolicy }, { record: Connection }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    state: proposed({ computed: OperationsHealthComputation, from: E8_7_6_1 }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSupportModelDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
