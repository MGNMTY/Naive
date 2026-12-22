// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_2, E6_2_3, E6_2_3_2, E6_2_3_3, E6_2_3_5, E6_5_5 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E3_3_5, E3_3_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, CommunicationTemplate, DecisionTemplate, FeedbackTemplate, IssueTemplate } from "../../metamodel/head-nouns.ts";
import { Activity } from "../../../records/types/activity.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ComplaintAnalysisComputation = owed("complaint-analysis", "computation", "a computation with no module yet");
const InternationalComplaintsHandlingStandardControl = owed("international-complaints-handling-standard", "control", "a rule the function views name, with no module yet", "international complaints handling standard");
const AnswerClusterDecision = owed("answer-cluster", "decision", "a decision kind with no module yet", "answer cluster");
const RedressDecision = owed("redress", "decision", "a decision kind with no module yet", "redress");
const ReplyDocument = owed("reply", "document-kind", "a document kind with no module yet", "reply");
const ComplaintAnalysis = owed("complaint-analysis", "record-type", "a derived record type with no module yet");
const HelpArticle = owed("help-article", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const FileBugRequest = owed("file-bug", "request", "a request kind with no module yet", "file bug");
const PayRedressRequest = owed("pay-redress", "request", "a request kind with no module yet", "pay redress");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CaseReclassedAsComplaint = owed("case-reclassed-as-complaint", "trigger", "an event with no module yet", "a support case is reclassed as a complaint");
const RequestClassedAsComplaint = owed("request-classed-as-complaint", "trigger", "an event with no module yet", "a customer request is classed as a complaint");

// APQC PCF 8.0, element 10389, name: "Manage customer complaints"
// APQC PCF 8.0, element 10389, definition: "Obtaining customer complaints online or by phone. Direct these complaints to higher- level representatives as appropriate. Resolve them. Respond to customers."
// Ours, printed from the slots below, name: "Manage each issue with anything a customer complains about"
// Ours, printed from the slots below, definition: "Manage each issue with anything a customer complains about, so that what has gone wrong with anything a customer complains about is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record and the bug record. What puts it right is stated by the redress decision. Who answers for it is stated by the support case record. That it is over is shown by the support case record. It starts when a customer request is classed as a complaint or a support case is reclassed as a complaint. It reads the request, activity, support policy, product, bug, obligation, risk, help article and relationship records. It is held to the support policy, decision rights and international complaints handling standard records. The customer service agent performs it. It writes the support case and help article records. It records the redress decision. It raises a request to pay redress and a request to file bug. It computes complaint analysis. It compiles reply."
export const e6_2_3: Element = {
  id: "6.2.3", level: 3, parent: E6_2,
  pcf_id: 10389,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "anything a customer complains about" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    fix: proposed({ decision: RedressDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: RedressDecision, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
    { record: HelpArticle, type: "stored", place: "inside" },
    { record: ComplaintAnalysis, type: "computed", place: "inside", by: ComplaintAnalysisComputation },
    { record: PayRedressRequest, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: HelpArticle, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RequestClassedAsComplaint },
    { kind: "event", ref: CaseReclassedAsComplaint },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_3_5,"kind":"input"},{"to":E6_5_5,"kind":"input"},{"to":E3_3_6,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10397, name: "Receive customer complaints"
// APQC PCF 8.0, element 10397, definition: "Receiving any complaints or grievances from customers for the organization's products/services. Receive objections, complaints, and criticism from customers regarding products/services through email, telephone, online forms, text messages, social media, in person, etc. Dedicate equipment, systems, and personnel."
// Ours, printed from the slots below, name: "Receive the feedback on a product or service that let a customer down"
// Ours, printed from the slots below, definition: "Receive the feedback on a product or service that let a customer down, so that what people think of a product or service that let a customer down changes what the business does next. Who gave it is stated by the support case record and the relationship record. What it is about is stated by the support case record. What they said is stated by the activity record. What it adds up to is stated by complaint analysis, which activity 6.2.3.5 computes. What was done with it is stated by the redress decision and the reply record. It starts when a customer request is classed as a complaint or a support case is reclassed as a complaint. It reads the request, activity and relationship records. It is held to the international complaints handling standard record. The customer service agent performs it. It writes the support case record."
export const e6_2_3_1: Element = {
  id: "6.2.3.1", level: 4, parent: E6_2_3,
  pcf_id: 10397,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(FeedbackTemplate, { of: SupportCase, words: "a product or service that let a customer down" }, {
    from: proposed([{ record: SupportCase }, { record: Relationship }], TEMPLATE_DRAFT),
    about: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    says: proposed({ record: Activity }, TEMPLATE_DRAFT),
    means: proposed({ computed: ComplaintAnalysisComputation, from: E6_2_3_5 }, TEMPLATE_DRAFT),
    answer: proposed([{ decision: RedressDecision }, { record: ReplyDocument }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10398, name: "Route customer complaints"
// APQC PCF 8.0, element 10398, definition: "Routing any complaints or grievances received from customers in order to address them in the most appropriate manner. Direct complaints to the best suited personnel or system. Implement a system or procedure capable of efficiently channeling the various objections, complaints, and criticism from customers over the offerings provided by the organization."
// Ours, printed from the slots below, name: "Make the decision about who handles a complaint"
// Ours, printed from the slots below, definition: "Make the decision about who handles a complaint, so that the choice about who handles a complaint is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record. What could be chosen is stated by the team plan record. The options are judged by the support policy record. What is known about each option is stated by the support case record, the product record, the bug record and the risk record. Who may decide is stated by the support policy record. What follows from it is stated by the support case record and a request to file bug that activity 6.2.3.2 raises. It starts when a customer request is classed as a complaint or a support case is reclassed as a complaint. It reads the support case, product, bug and risk records. It is held to the support policy and international complaints handling standard records. The customer service agent performs it. It writes the support case record. It raises a request to file bug."
export const e6_2_3_2: Element = {
  id: "6.2.3.2", level: 4, parent: E6_2_3,
  pcf_id: 10398,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: SupportCase, words: "who handles a complaint" }, {
    question: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    options: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    criteria: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Product }, { record: Bug }, { record: Risk }], TEMPLATE_DRAFT),
    decider: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: SupportCase }, { request: FileBugRequest, raised_by: E6_2_3_2 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_3 },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("customers in order to address them in the most appropriate manner", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10399, name: "Resolve customer complaints"
// APQC PCF 8.0, element 10399, definition: "Resolving any customer complaints that are deemed to be sound and reasonable. Redress any objections, grievances, and complaints received from customers regarding the offerings provided by the organization. Identify the legitimate complaints, where the situation needs to be appropriately corrected. Deploy personnel who can rectify the issue within a stipulated time frame."
// Ours, printed from the slots below, name: "Make the decision about how a complaint is put right"
// Ours, printed from the slots below, definition: "Make the decision about how a complaint is put right, so that the choice about how a complaint is put right is made once, by the one who may make it, for reasons that can be read later. The question is stated by the support case record. What could be chosen is stated by the support policy record. The options are judged by the support policy record and the obligation record. What is known about each option is stated by the support case record, the product record and the risk record. Who may decide is stated by the decision rights record. What follows from it is stated by the redress decision and a request to pay redress that activity 6.2.3.3 raises. It starts when a customer request is classed as a complaint or a support case is reclassed as a complaint. It reads the support case, support policy, product, obligation and risk records. It is held to the support policy, decision rights and international complaints handling standard records. The founder performs it. It writes the support case record. It records the redress decision. It raises a request to pay redress."
export const e6_2_3_3: Element = {
  id: "6.2.3.3", level: 4, parent: E6_2_3,
  pcf_id: 10399,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.62), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: RedressDecision, words: "how a complaint is put right" }, {
    question: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    options: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: SupportPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Product }, { record: Risk }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: RedressDecision }, { request: PayRedressRequest, raised_by: E6_2_3_3 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: RedressDecision, type: "stored", place: "inside" },
    { record: PayRedressRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_3 },
    { ref: DecisionRights, source: E6_2_3 },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10400, name: "Respond to customer complaints"
// APQC PCF 8.0, element 10400, definition: "Responding to customer complaints including all activities necessitated to service any objections, complaints, or grievances with the most appropriate reply. Source the right information to formulate a response that eases the discomfort being experienced by the customer. (Closely coordinate with Resolve customer complaints [10399].)"
// Ours, printed from the slots below, name: "Send the communication about how a customer's complaint was settled"
// Ours, printed from the slots below, definition: "Send the communication about how a customer's complaint was settled, so that the people how a customer's complaint was settled matters to know what they need to know, in time to use it. Whom it is for is stated by the support case record. What it says is stated by the reply record and the redress decision. In whose name it is sent is stated by nothing, because no record says in whose name a private reply is sent. Where and when it reaches them is stated by the support case record and the support policy record. What it changed is seen from the support case record. It goes out only once approved by the decision rights record. It starts when the redress decision is taken. It reads the support case, redress, request, activity and help article records. It is held to the support policy and international complaints handling standard records. The customer service agent performs it. It writes the support case and help article records. It compiles reply."
export const e6_2_3_4: Element = {
  id: "6.2.3.4", level: 4, parent: E6_2_3,
  pcf_id: 10400,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.48), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: RedressDecision, words: "how a customer's complaint was settled" }, {
    audience: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    message: proposed([{ record: ReplyDocument }, { decision: RedressDecision }], TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name a private reply is sent" }, TEMPLATE_DRAFT),
    channel: proposed([{ record: SupportCase }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    effect: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: HelpArticle, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: RedressDecision, place: "inside" },
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: HelpArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_3 },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to formulate a response that eases the discomfort being experienced by the customer", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19072, name: "Analyze customer complaints and response/redressal"
// APQC PCF 8.0, element 19072, definition: "Analyzing complaint logs to provide input for continuous service improvement and customer profiling."
// Ours, printed from the slots below, name: "Make the assessment of the way complaints are put right"
// Ours, printed from the slots below, definition: "Make the assessment of the way complaints are put right, so that whether the way complaints are put right is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record and the redress decision. It is held against the support policy record. The evidence is stated by the support case record. What was found is stated by complaint analysis, which activity 6.2.3.5 computes. Who judges is stated by nothing, because code works the figures out and nobody is named to judge them. What is done about it is stated by the answer cluster decision. It starts when the support case record is written or the redress decision is taken. It reads the support case and redress records. It is held to the international complaints handling standard record. The customer service agent performs it. It computes complaint analysis."
export const e6_2_3_5: Element = {
  id: "6.2.3.5", level: 4, parent: E6_2_3,
  pcf_id: 19072,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.39), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: RedressDecision, words: "the way complaints are put right" }, {
    of: proposed([{ record: SupportCase }, { decision: RedressDecision }], TEMPLATE_DRAFT),
    against: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    found: proposed({ computed: ComplaintAnalysisComputation, from: E6_2_3_5 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figures out and nobody is named to judge them" }, TEMPLATE_DRAFT),
    next: proposed({ decision: AnswerClusterDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ComplaintAnalysis, type: "computed", place: "inside", by: ComplaintAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: RedressDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InternationalComplaintsHandlingStandardControl, source: E6_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide input for continuous service improvement and customer profiling", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
