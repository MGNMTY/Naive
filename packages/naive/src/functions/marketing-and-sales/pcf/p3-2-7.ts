// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_2, E3_2_7, E3_2_7_4, E3_3_5_1, E3_3_5_3 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, CustomerTemplate, DesignTemplate, PerformanceTemplate, ProgramTemplate, RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { LoyaltyProgram } from "../../../records/types/loyalty-program.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerMeasuresComputation = owed("customer-measures", "computation", "a computation with no module yet");
const LoyaltyPerformanceComputation = owed("loyalty-performance", "computation", "a computation with no module yet");
const MoneySummaryComputation = owed("money-summary", "computation", "a computation with no module yet");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const CustomerMeasures = owed("customer-measures", "record-type", "a derived record type with no module yet");
const LoyaltyPerformance = owed("loyalty-performance", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const RecordObligationRequest = owed("record-obligation", "request", "a request kind with no module yet", "compliance obligation");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LoyaltyProgramReviewDue = owed("loyalty-program-review-due", "trigger", "a schedule with no module yet", "the loyalty program's review falls due");
const RepeatCustomersCrossedLine = owed("repeat-customers-crossed-line", "trigger", "an event with no module yet", "repeat customers cross a line the founder set");

// APQC PCF 8.0, element 18924, name: "Design and manage customer loyalty program"
// APQC PCF 8.0, element 18924, definition: "Creating and managing a customer loyalty program. The loyalty program is a key part of marketing, with an elaborate strategy and process for acquiring, retaining, and engaging with members. Members are engaged and acquainted to the loyalty program, thus growing relationship and adding value through the program."
// Ours, printed from the slots below, name: "Design and manage the program for customer loyalty"
// Ours, printed from the slots below, definition: "Design and manage the program for customer loyalty, so that the separate work on customer loyalty adds up to one lasting benefit. The benefit it serves is stated by the loyalty program record. The work it holds together is stated by the loyalty program record. Who takes part is stated by the loyalty program record and the customer account record. The rules it runs by are stated by the loyalty program record. The money it may use is stated by the loyalty program record. Whether the benefit comes is seen from loyalty performance, which activity 3.2.7.4 computes. It is changed or ended only by the decision rights record. It starts when repeat customers cross a line the founder set or the loyalty program's review falls due. It reads the customer account, relationship, sales order, segment, obligation, customer measures and money summary records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the loyalty program, customer account and interaction records. It raises a compliance obligation request. It computes loyalty performance."
export const e3_2_7: Element = {
  id: "3.2.7", level: 3, parent: E3_2,
  pcf_id: 18924,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.59), content: proposed("design and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: LoyaltyProgram, words: "customer loyalty" }, {
    benefit: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    work: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    members: proposed([{ record: LoyaltyProgram }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    rules: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    cost: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    progress: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: LoyaltyProgram, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: LoyaltyPerformance, type: "computed", place: "inside", by: LoyaltyPerformanceComputation },
    { record: RecordObligationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RepeatCustomersCrossedLine },
    { kind: "schedule", ref: LoyaltyProgramReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 20007, name: "Define customer loyalty program"
// APQC PCF 8.0, element 20007, definition: "Devising procedures and mechanisms to retain existing customers, promote repeat business and increase the likelihood that previous customers to continue to buy products or services from the company. This may be achieved by rewarding customers for repeat business by means of gifts, discounts, redeemable \"points\", or prioritized access to new products, events or services."
// Ours, printed from the slots below, name: "Define the design of the loyalty program and its rewards"
// Ours, printed from the slots below, definition: "Define the design of the loyalty program and its rewards, so that whoever makes the loyalty program and its rewards knows what to make, and it does what it is for once made. What it must do is stated by the loyalty program record. Its parts, and how they fit, are stated by the loyalty program record. How it behaves in use is stated by the loyalty program record. What it must stay within is stated by the obligation record and money summary, which activity 9.7.2.1 computes. Why this was chosen is stated by customer measures, which activity 3.3.5.3 computes. That it works is shown by loyalty performance, which activity 3.2.7.4 computes. It is approved only by the decision rights record. It starts when repeat customers cross a line the founder set or the loyalty program's review falls due. It reads the segment, sales order, customer measures, money summary and obligation records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the loyalty program record. It raises a compliance obligation request."
export const e3_2_7_1: Element = {
  id: "3.2.7.1", level: 4, parent: E3_2_7,
  pcf_id: 20007,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: LoyaltyProgram, words: "the loyalty program and its rewards" }, {
    does: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    made_of: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    behaves: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Obligation }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    why: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_3 }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: LoyaltyProgram, type: "stored", place: "inside" },
    { record: RecordObligationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_7 },
    { ref: DecisionRights, source: E3_2_7 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18925, name: "Acquire members to customer loyalty program"
// APQC PCF 8.0, element 18925, definition: "Convincing customers to register their personal information with the company and be assigned a unique identifier that they use when making purchases. The identifier makes it easier for the company to track customer purchases. Customers are rewarded by various incentives that encourage repeat business [20007]."
// Ours, printed from the slots below, name: "Enroll each customer of the loyalty program"
// Ours, printed from the slots below, definition: "Enroll each customer of the loyalty program, so that the business knows whom the loyalty program serves, and gives them reason to stay. Who they are is stated by the customer account record and the relationship record. What they need is stated by nothing, because a customer account does not say what a member wants from the program. What they have bought is stated by the sales order record. What they are worth to the business is seen from customer measures, which activity 3.3.5.1 computes. How content they are is seen from nothing, because no record says how content a member is with the program. What they were promised is stated by the loyalty program record. It starts when the loyalty program record is written. It reads the loyalty program, customer account and relationship records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the customer account record."
export const e3_2_7_2: Element = {
  id: "3.2.7.2", level: 4, parent: E3_2_7,
  pcf_id: 18925,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("enroll", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CustomerTemplate, { of: CustomerAccount, words: "the loyalty program" }, {
    who: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed({ none: "a customer account does not say what a member wants from the program" }, TEMPLATE_DRAFT),
    bought: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    worth: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5_1 }, TEMPLATE_DRAFT),
    content: proposed({ none: "no record says how content a member is with the program" }, TEMPLATE_DRAFT),
    promised: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LoyaltyProgram, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18926, name: "Build engagement and relationship with members"
// APQC PCF 8.0, element 18926, definition: "Building deeper relationships between a customer and a brand in order to promote customer loyalty and derive repeat business. Besides making frequent purchases, highly engaged customers refer family, friends and colleagues to make purchases as well, consume and re-broadcast promotional materials, provide feedback to the purchases they make and do not support competing brands."
// Ours, printed from the slots below, name: "Build the relationship with members of the loyalty program"
// Ours, printed from the slots below, definition: "Build the relationship with members of the loyalty program, so that members of the loyalty program and the business both keep getting what they stay for. The other side is stated by the customer account record and the relationship record. What the business gets from it is stated by the sales order record. What the business owes them is stated by the loyalty program record and the obligation record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the interaction record. How it stands now is seen from loyalty performance, which activity 3.2.7.4 computes. It starts when the loyalty program record is written or the customer account record is written. It reads the loyalty program, customer account and relationship records. It is held to the publication policy and decision rights records. The founder performs it. It writes the interaction record."
export const e3_2_7_3: Element = {
  id: "3.2.7.3", level: 4, parent: E3_2_7,
  pcf_id: 18926,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("build", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: CustomerAccount, words: "members of the loyalty program" }, {
    party: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    gives: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    owed: proposed([{ record: LoyaltyProgram }, { record: Obligation }], TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LoyaltyProgram, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("promote customer loyalty", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16633, name: "Monitor customer loyalty program benefits to the enterprise and the customer"
// APQC PCF 8.0, element 16633, definition: "Surveying and tracking the benefits of customer loyalty programs both for the company and for customers. Compare with comparable loyalty programs instituted in competitor companies. Propose changes as needed to keep up with market trends."
// Ours, printed from the slots below, name: "Track the performance of the loyalty program"
// Ours, printed from the slots below, definition: "Track the performance of the loyalty program, so that where the loyalty program falls short is seen while there is still time to act. What was expected is stated by the loyalty program record. What happened is stated by the customer account record and the sales order record. How far apart the two are is loyalty performance, which activity 3.2.7.4 computes. Why they differ is stated by nothing, because no record says why members use the program more or less than planned. What is done about it is stated by the loyalty program record. It starts when the loyalty program record is written or the customer account record is written. It reads the loyalty program, customer account, sales order, customer measures and money summary records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It computes loyalty performance."
export const e3_2_7_4: Element = {
  id: "3.2.7.4", level: 4, parent: E3_2_7,
  pcf_id: 16633,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: LoyaltyProgram, words: "the loyalty program" }, {
    expected: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    happened: proposed([{ record: CustomerAccount }, { record: SalesOrder }], TEMPLATE_DRAFT),
    gap: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why members use the program more or less than planned" }, TEMPLATE_DRAFT),
    answer: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LoyaltyPerformance, type: "computed", place: "inside", by: LoyaltyPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LoyaltyProgram, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to keep up with market trends", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18927, name: "Optimize loyalty program value to both the enterprise and the customer"
// APQC PCF 8.0, element 18927, definition: "Enhancing the customer loyalty program so that it will yield maximum value both for the company and for the patrons enrolled in the program, increasing customer retention and continued engagement."
// Ours, printed from the slots below, name: "Make each change to the loyalty program"
// Ours, printed from the slots below, definition: "Make each change to the loyalty program, so that the loyalty program is altered on purpose, and what depended on the old way still works. What is altered is stated by the loyalty program record. Why it is made is stated by loyalty performance, which activity 3.2.7.4 computes. Whom and what it touches is stated by the customer account record and the obligation record. What could go wrong is stated by nothing, because no record says what could go wrong when members' rewards change. How it is undone is stated by nothing, because the program keeps no earlier version to go back to. It is approved only by the decision rights record. That it took hold is shown by loyalty performance, which activity 3.2.7.4 computes. It starts when the loyalty performance record is written. It reads the loyalty program, loyalty performance and obligation records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the loyalty program record."
export const e3_2_7_5: Element = {
  id: "3.2.7.5", level: 4, parent: E3_2_7,
  pcf_id: 18927,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: LoyaltyProgram, words: "the loyalty program" }, {
    from_to: proposed({ record: LoyaltyProgram }, TEMPLATE_DRAFT),
    reason: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
    touches: proposed([{ record: CustomerAccount }, { record: Obligation }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when members' rewards change" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the program keeps no earlier version to go back to" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: LoyaltyPerformanceComputation, from: E3_2_7_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LoyaltyProgram, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LoyaltyProgram, place: "inside" },
    { record: LoyaltyPerformance, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_7 },
    { ref: DecisionRights, source: E3_2_7 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("it will yield maximum value both for the company", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
