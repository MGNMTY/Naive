// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_1_1_2, E5_4, E5_4_2, E5_4_2_6 } from "./handles.ts";
import { E13_6_6, E13_6_7, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, DecisionTemplate, DesignTemplate, NeedTemplate, ProcessTemplate, ProductTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EngagementMarginComputation = owed("engagement-margin", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const ProceedWithChangeDecision = owed("proceed-with-change", "decision", "a decision kind with no module yet", "proceed with change");
const CustomerContract = owed("customer-contract", "record-type", "the function views name it; its schema is not built");
const BuySolutionPartRequest = owed("buy-solution-part", "request", "a request kind with no module yet", "buy solution part");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DeliverableStartDue = owed("deliverable-start-due", "trigger", "a schedule with no module yet", "a deliverable of an active service engagement is due to start");
const ServiceEngagementChangeRaised = owed("service-engagement-change-raised", "trigger", "an event with no module yet", "a change to a service engagement is raised");

// APQC PCF 8.0, element 20069, name: "Execute service delivery"
// APQC PCF 8.0, element 20069, definition: "Carrying out service delivery to the customer by creating and deploying the necessary solution. Analyze need and create a solution. Validate the solution and make changes if needed. Obtain approval to build/buy solution and then deploy solution to customer."
// Ours, printed from the slots below, name: "Run the process for making and handing over each piece of agreed work"
// Ours, printed from the slots below, definition: "Run the process for making and handing over each piece of agreed work, so that making and handing over each piece of agreed work comes out the same way each time, whoever does the work. What starts it is stated by the service engagement record. What it takes in is stated by the service engagement record and the service offer record. The steps are stated by the service offer record. The rules it is held to are stated by the service engagement record and the proceed with change decision. What comes out is stated by the service engagement record. Whether it goes right is seen from the service engagement record. Who answers for it is stated by the service engagement record. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement and service offer records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It records the proceed with change decision. It raises a request to buy solution part."
export const e5_4_2: Element = {
  id: "5.4.2", level: 3, parent: E5_4,
  pcf_id: 20069,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ServiceEngagement, words: "making and handing over each piece of agreed work" }, {
    start: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ServiceEngagement }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    steps: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ServiceEngagement }, { decision: ProceedWithChangeDecision }], TEMPLATE_DRAFT),
    result: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    watched: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: ProceedWithChangeDecision, type: "stored", place: "inside" },
    { record: BuySolutionPartRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: DeliverableStartDue },
    { kind: "event", ref: ServiceEngagementChangeRaised },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_7,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_6_6,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 20070, name: "Analyze environment and customer needs"
// APQC PCF 8.0, element 20070, definition: "Understanding the needs of the customer and providing the necessary resources to meet those requirements within the scope of the organization."
// Ours, printed from the slots below, name: "Analyze each need of the customer behind a piece of agreed work"
// Ours, printed from the slots below, definition: "Analyze each need of the customer behind a piece of agreed work, so that the business can tell which needs of the customer behind a piece of agreed work are worth meeting, and when one has been met. Who has it is stated by the service engagement record. What is lacking is stated by the service engagement record. Whether it is needed or wanted is stated by nothing, because no record says whether the customer needs a thing or only wants it. How often it is felt, and what it costs, is stated by nothing, because no record says how often the need is felt or what it costs the customer. How it is met today is stated by the service engagement record. That it is real is shown by the service engagement record. What would count as met is stated by the service engagement record. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement record. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_2_1: Element = {
  id: "5.4.2.1", level: 4, parent: E5_4_2,
  pcf_id: 20070,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.32), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: ServiceEngagement, words: "the customer behind a piece of agreed work" }, {
    who: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    lack: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record says whether the customer needs a thing or only wants it" }, TEMPLATE_DRAFT),
    weight: proposed({ none: "no record says how often the need is felt or what it costs the customer" }, TEMPLATE_DRAFT),
    met_today: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    met_when: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20071, name: "Define solution"
// APQC PCF 8.0, element 20071, definition: "Creating a plan of action to provide service delivery to the customer through a possible solution. This solution should be in response to a collaborative effort made by the organization and the customer to meet service delivery needs."
// Ours, printed from the slots below, name: "Draw up the design of a solution to what the customer needs"
// Ours, printed from the slots below, definition: "Draw up the design of a solution to what the customer needs, so that whoever makes a solution to what the customer needs knows what to make, and it does what it is for once made. What it must do is stated by the service engagement record. Its parts, and how they fit, are stated by the service engagement record and the service offer record. How it behaves in use is stated by the service engagement record. What it must stay within is stated by the service engagement record. Why this was chosen is stated by nothing, because no record says why this solution was chosen over another. That it works is shown by the service engagement record. It is approved only by the proceed with change decision. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement and service offer records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_2_2: Element = {
  id: "5.4.2.2", level: 4, parent: E5_4_2,
  pcf_id: 20071,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ServiceEngagement, words: "a solution to what the customer needs" }, {
    does: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ServiceEngagement }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    behaves: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    limits: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why this solution was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: ProceedWithChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet service delivery needs", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20072, name: "Validate solution"
// APQC PCF 8.0, element 20072, definition: "Validating that the proposed solution is feasible and provides the needed services for the customer."
// Ours, printed from the slots below, name: "Make the assessment of a solution that is not built yet"
// Ours, printed from the slots below, definition: "Make the assessment of a solution that is not built yet, so that whether a solution that is not built yet is good enough is known from evidence, and something is done about it. What is looked at is stated by the service engagement record. It is held against the service engagement record. The evidence is stated by the service engagement record. What was found is stated by the service engagement record. Who judges is stated by nothing, because no record names who judges a solution before it is built. What is done about it is stated by the service engagement record. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement record. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_2_3: Element = {
  id: "5.4.2.3", level: 4, parent: E5_4_2,
  pcf_id: 20072,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ServiceEngagement, words: "a solution that is not built yet" }, {
    of: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    against: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    found: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who judges a solution before it is built" }, TEMPLATE_DRAFT),
    next: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20073, name: "Identify changes"
// APQC PCF 8.0, element 20073, definition: "Realizing issues within the original drafted solution and providing changes to correct those issues."
// Ours, printed from the slots below, name: "Identify each change to what a customer agreed to receive"
// Ours, printed from the slots below, definition: "Identify each change to what a customer agreed to receive, so that what a customer agreed to receive is altered on purpose, and what depended on the old way still works. What is altered is stated by the service engagement record. Why it is made is stated by nothing, because a scope change records its effect on price and date and not its reason. Whom and what it touches is stated by the service engagement record. What could go wrong is stated by nothing, because no record says what could go wrong if the scope changes. How it is undone is stated by nothing, because no record says how an approved scope change is undone. It is approved only by the proceed with change decision. That it took hold is shown by the service engagement record. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement record. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record."
export const e5_4_2_4: Element = {
  id: "5.4.2.4", level: 4, parent: E5_4_2,
  pcf_id: 20073,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ChangeTemplate, { of: ServiceEngagement, words: "what a customer agreed to receive" }, {
    from_to: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    reason: proposed({ none: "a scope change records its effect on price and date and not its reason" }, TEMPLATE_DRAFT),
    touches: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong if the scope changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how an approved scope change is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ decision: ProceedWithChangeDecision }, TEMPLATE_DRAFT),
    done: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to correct those issues", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20074, name: "Obtain approval to proceed"
// APQC PCF 8.0, element 20074, definition: "Gaining approval from all avenues to proceed with providing solutions for service delivery."
// Ours, printed from the slots below, name: "Get the decision about whether to go ahead with a changed piece of work"
// Ours, printed from the slots below, definition: "Get the decision about whether to go ahead with a changed piece of work, so that the choice about whether to go ahead with a changed piece of work is made once, by the one who may make it, for reasons that can be read later. The question is stated by the proceed with change decision. What could be chosen is stated by the proceed with change decision. The options are judged by the customer contract record and the service engagement record. What is known about each option is stated by the service engagement record. Who may decide is stated by the decision rights record. What follows from it is stated by the proceed with change decision and the service engagement record. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement record. It is held to the decision rights record. The founder performs it. It writes the service engagement record. It records the proceed with change decision."
export const e5_4_2_5: Element = {
  id: "5.4.2.5", level: 4, parent: E5_4_2,
  pcf_id: 20074,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("get", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ServiceEngagement, words: "whether to go ahead with a changed piece of work" }, {
    question: proposed({ decision: ProceedWithChangeDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ProceedWithChangeDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: CustomerContract }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    evidence: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ProceedWithChangeDecision }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: ProceedWithChangeDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20075, name: "Make build/buy solution"
// APQC PCF 8.0, element 20075, definition: "Constructing or purchasing solutions necessary to provide service delivery."
// Ours, printed from the slots below, name: "Build or buy each product or service in the approved solution"
// Ours, printed from the slots below, definition: "Build or buy each product or service in the approved solution, so that the customers the approved solution is for get what they pay for, and the business earns from it. Which customers it is for is stated by the service engagement record. What it does for them is stated by the service engagement record. What it is made of is stated by the service engagement record and a request to buy solution part that activity 5.4.2.6 raises. What it costs them is stated by the service engagement record. How it reaches them is stated by the service engagement record. Whether it is being made, sold or withdrawn is stated by the service engagement record. What it earns is seen from engagement margin, which activity 5.1.1.2 computes. It starts when the proceed with change decision is taken. It reads the service engagement, service offer and proceed with change records. It is held to the decision rights record. The service delivery agent performs it. It writes the service engagement record. It raises a request to buy solution part."
export const e5_4_2_6: Element = {
  id: "5.4.2.6", level: 4, parent: E5_4_2,
  pcf_id: 20075,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("build or buy", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProductTemplate, { of: ServiceEngagement, words: "the approved solution" }, {
    for: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    benefit: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ServiceEngagement }, { request: BuySolutionPartRequest, raised_by: E5_4_2_6 }], TEMPLATE_DRAFT),
    price: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    delivered: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    stage: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    earns: proposed({ computed: EngagementMarginComputation, from: E5_1_1_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: BuySolutionPartRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ProceedWithChangeDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20076, name: "Deploy solution"
// APQC PCF 8.0, element 20076, definition: "Providing the customer with promised services and solutions."
// Ours, printed from the slots below, name: "Hand over each product or service in the finished solution"
// Ours, printed from the slots below, definition: "Hand over each product or service in the finished solution, so that the customers the finished solution is for get what they pay for, and the business earns from it. Which customers it is for is stated by the service engagement record. What it does for them is stated by the service engagement record. What it is made of is stated by the service engagement record. What it costs them is stated by the service engagement record. How it reaches them is stated by the service engagement record. Whether it is being made, sold or withdrawn is stated by the service engagement record. What it earns is seen from engagement margin, which activity 5.1.1.2 computes. It starts when a deliverable of an active service engagement is due to start or a change to a service engagement is raised. It reads the service engagement record. It is held to the decision rights record. The founder performs it. It writes the service engagement record."
export const e5_4_2_7: Element = {
  id: "5.4.2.7", level: 4, parent: E5_4_2,
  pcf_id: 20076,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("hand over", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProductTemplate, { of: ServiceEngagement, words: "the finished solution" }, {
    for: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    benefit: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    made_of: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    price: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    delivered: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    stage: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    earns: proposed({ computed: EngagementMarginComputation, from: E5_1_1_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceEngagement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
