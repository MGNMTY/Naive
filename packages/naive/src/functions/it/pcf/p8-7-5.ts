// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_5_5, E8_7, E8_7_5, E8_7_5_1, E8_7_5_3, E8_7_5_5, E8_7_5_7, E8_7_5_10, E8_7_8 } from "./handles.ts";
import { E6_2_2 } from "../../customer-service/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ClassificationTemplate, CommunicationTemplate, KnowledgeTemplate, NeedTemplate, PerformanceTemplate, PlanTemplate, ProcessTemplate, RelationshipTemplate, ResourceTemplate, RoleTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const HrCostComputation = owed("hr-cost", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const SupportDemandComputation = owed("support-demand", "computation", "a computation with no module yet");
const EscalationDecision = owed("escalation", "decision", "a decision kind with no module yet", "escalation");
const ItSupportModelDecision = owed("it-support-model", "decision", "a decision kind with no module yet", "IT support model");
const SupportDemand = owed("support-demand", "record-type", "a derived record type with no module yet");
const KnowledgeArticleRequest = owed("knowledge-article", "request", "a request kind with no module yet", "knowledge article");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const SupportCaseMayHaveRunLong = owed("support-case-may-have-run-long", "trigger", "a schedule with no module yet", "a support case could have run long since the last run");

// APQC PCF 8.0, element 20895, name: "Define service support planning"
// APQC PCF 8.0, element 20895, definition: "Develop strategies and methodologies to provide service support. Examine service levels, support complexity, stakeholder requirements to offer service support."
// Ours, printed from the slots below, name: "Make the plan for giving IT support"
// Ours, printed from the slots below, definition: "Make the plan for giving IT support, so that those who work on giving IT support reach one result by a date, and each knows their part. The result it is meant to reach is stated by the support policy record. The work that gets there is stated by a knowledge article request that activity 8.7.5.3 raises, the escalation decision and the incident record. Who does each part is stated by the team plan record. By when each part is done is stated by nothing, because no record gives each part of the support plan a date. The money and hours it may use are stated by the budget record. What it takes for granted is stated by support demand, which activity 8.7.5.1 computes. Whether it is on course is seen from support demand, which activity 8.7.5.10 computes. It is approved only by the decision rights record. It starts when a period ends or a support case could have run long since the last run. It reads the support case, support policy, bug, service request, supplier, postmortem and team plan records. The IT agent performs it. It writes the incident record. It records the escalation decision. It raises a knowledge article request. It computes support demand."
export const e8_7_5: Element = {
  id: "8.7.5", level: 3, parent: E8_7,
  pcf_id: 20895,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: SupportPolicy, words: "giving IT support" }, {
    result: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    work: proposed([{ request: KnowledgeArticleRequest, raised_by: E8_7_5_3 }, { decision: EscalationDecision }, { record: Incident }], TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ none: "no record gives each part of the support plan a date" }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ computed: SupportDemandComputation, from: E8_7_5_1 }, TEMPLATE_DRAFT),
    progress: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation },
    { record: Incident, type: "stored", place: "inside" },
    { record: EscalationDecision, type: "stored", place: "inside" },
    { record: KnowledgeArticleRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "schedule", ref: SupportCaseMayHaveRunLong },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to offer service support", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_3_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20896, name: "Understand IT support demand patterns"
// APQC PCF 8.0, element 20896, definition: "Evaluate criticality catered by the IT support and expectations to resolve raised or identified issues. Determine the usual requests received for IT support for each area of IT operations. Ensure resolution to every identified or reported issue within specified SLAs."
// Ours, printed from the slots below, name: "Understand each need of the people who ask for IT support"
// Ours, printed from the slots below, definition: "Understand each need of the people who ask for IT support, so that the business can tell which needs of the people who ask for IT support are worth meeting, and when one has been met. Who has it is stated by the service request record and the support case record. What is lacking is stated by the service request record, the support case record and the bug record. Whether it is needed or wanted is stated by the service request record and the support case record. How often it is felt, and what it costs, is stated by support demand, which activity 8.7.5.1 computes. How it is met today is stated by the service request record and the support case record. That it is real is shown by the support case record and the service request record. What would count as met is stated by the support policy record. It starts when a period ends or a support case could have run long since the last run. It reads the support case, service request and bug records. The IT agent performs it. It computes support demand."
export const e8_7_5_1: Element = {
  id: "8.7.5.1", level: 4, parent: E8_7_5,
  pcf_id: 20896,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: ServiceRequest, words: "the people who ask for IT support" }, {
    who: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    lack: proposed([{ record: ServiceRequest }, { record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    kind: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    weight: proposed({ computed: SupportDemandComputation, from: E8_7_5_1 }, TEMPLATE_DRAFT),
    met_today: proposed([{ record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    met_when: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20897, name: "Determine required support resource levels, responsibilities, and capabilities"
// APQC PCF 8.0, element 20897, definition: "Determining levels of required support resources along with their responsibilities, and capabilities to resolve IT issues. Evaluate and ensure that support resources are fulfilling their responsibilities n a timely manner."
// Ours, printed from the slots below, name: "Determine each role in IT support"
// Ours, printed from the slots below, definition: "Determine each role in IT support, so that every part of IT support has one holder who knows it is theirs. What its holder answers for is stated by the team plan record. What its holder may decide is stated by the team plan record. What its holder must be able to do is stated by the team plan record and the skill record. Who holds it is stated by the team plan record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record names a stand-in for a support role. Its other object is the resources for staffing IT support, so that the work of staffing IT support is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by support demand, which activity 8.7.5.1 computes. What is there is stated by the team plan record. When it is needed is stated by the team plan record. Where it comes from is stated by the team plan record. What it costs is stated by hr cost, which activity 7.1.1.5 computes. What happens when there is not enough is stated by nothing, because no record says what happens when support has too few people. It starts when the support demand record is written. It reads the support demand, support policy and team plan records. The IT agent performs it."
export const e8_7_5_2: Element = {
  id: "8.7.5.2", level: 4, parent: E8_7_5,
  pcf_id: 20897,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: TeamPlan, words: "IT support" }, {
    does: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    may: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    needs: proposed([{ record: TeamPlan }, { record: Skill }], TEMPLATE_DRAFT),
    holder: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names a stand-in for a support role" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ResourceTemplate, { of: TeamPlan, words: "staffing IT support" }, {
      what: proposed({ computed: SupportDemandComputation, from: E8_7_5_1 }, TEMPLATE_DRAFT),
      have: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      when: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      from: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      cost: proposed({ computed: HrCostComputation }, TEMPLATE_DRAFT),
      short: proposed({ none: "no record says what happens when support has too few people" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: hole("the design says a request to Human capital for support people, and the process lists only the knowledge article request"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: SupportDemand, place: "inside" },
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

// APQC PCF 8.0, element 20898, name: "Maintain service support knowledge repository"
// APQC PCF 8.0, element 20898, definition: "Create and maintain service support knowledge repository. Store, maintain, access, revise, and use knowledge for IT services. Review knowledge trends and implement knowledge transfer methodologies for competitive advantage."
// Ours, printed from the slots below, name: "Keep up the knowledge about solving the IT problems people have had before"
// Ours, printed from the slots below, definition: "Keep up the knowledge about solving the IT problems people have had before, so that what was learned about solving the IT problems people have had before is used by those who were not there. What was learned is stated by a knowledge article request that activity 8.7.5.3 raises and the postmortem record. That it is so is shown by the support case record and the service request record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when a period ends or a support case could have run long since the last run. It reads the support case, service request and postmortem records. The IT agent performs it. It raises a knowledge article request."
export const e8_7_5_3: Element = {
  id: "8.7.5.3", level: 4, parent: E8_7_5,
  pcf_id: 20898,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: KnowledgeArticle, words: "solving the IT problems people have had before" }, {
    learned: proposed([{ request: KnowledgeArticleRequest, raised_by: E8_7_5_3 }, { record: Postmortem }], TEMPLATE_DRAFT),
    shown_by: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticleRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20943, name: "Maintain service support learning"
// APQC PCF 8.0, element 20943, definition: "Maintaining and transfer of knowledge towards service support with the change/upgrade in technology over a stipulated period. Ensure IT staff is well trained and tested on the new learning of service support."
// Ours, printed from the slots below, name: "Keep up the training in giving IT support as the technology changes"
// Ours, printed from the slots below, definition: "Keep up the training in giving IT support as the technology changes, so that people can do what giving IT support as the technology changes asks of them, and not only recall it. What people cannot do yet is stated by the postmortem record and the skill record. Who is trained is stated by the team plan record. What they learn is stated by the training plan record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when a period ends or a support case could have run long since the last run. It reads the postmortem and team plan records. The IT agent performs it."
export const e8_7_5_4: Element = {
  id: "8.7.5.4", level: 4, parent: E8_7_5,
  pcf_id: 20943,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: TrainingPlan, words: "giving IT support as the technology changes" }, {
    gap: proposed([{ record: Postmortem }, { record: Skill }], TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    content: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design says requests to Human capital for support learning, and the process lists only the knowledge article request"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: Postmortem, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20899, name: "Communicate service support needs"
// APQC PCF 8.0, element 20899, definition: "Conveying service support needs within the organization, with the objective of providing required support services. Define processes and procedures needed to support users of IT services and solutions. Convey these procedures to appropriate governing authority."
// Ours, printed from the slots below, name: "Send the communication about each gap in IT support"
// Ours, printed from the slots below, definition: "Send the communication about each gap in IT support, so that the people each gap in IT support matters to know what they need to know, in time to use it. Whom it is for is stated by the team plan record and the decision rights record. What it says is stated by support demand, which activity 8.7.5.5 computes. In whose name it is sent is stated by nothing, because no record says who speaks for IT support. Where and when it reaches them is stated by nothing, because no record says where or when the business hears from IT support. What it changed is seen from the team plan record. It goes out only once approved by nothing, because no record asks for approval of a message that stays inside the business. It starts when a period ends or a support case could have run long since the last run. It reads the support demand and support policy records. The IT agent performs it. It computes support demand."
export const e8_7_5_5: Element = {
  id: "8.7.5.5", level: 4, parent: E8_7_5,
  pcf_id: 20899,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: SupportPolicy, words: "each gap in IT support" }, {
    audience: proposed([{ record: TeamPlan }, { record: DecisionRights }], TEMPLATE_DRAFT),
    message: proposed({ computed: SupportDemandComputation, from: E8_7_5_5 }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says who speaks for IT support" }, TEMPLATE_DRAFT),
    channel: proposed({ none: "no record says where or when the business hears from IT support" }, TEMPLATE_DRAFT),
    effect: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "no record asks for approval of a message that stays inside the business" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportDemand, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.87, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20900, name: "Define IT escalation mechanisms"
// APQC PCF 8.0, element 20900, definition: "Determining mechanisms to report for a higher degree of decision making depending on the criticality of IT escalations. Define the processes and procedures needed to follow for IT escalation at different levels. Convey the mechanisms within the organization."
// Ours, printed from the slots below, name: "Define the process for passing an IT problem up to someone who can decide it"
// Ours, printed from the slots below, definition: "Define the process for passing an IT problem up to someone who can decide it, so that passing an IT problem up to someone who can decide it comes out the same way each time, whoever does the work. What starts it is stated by the support policy record. What it takes in is stated by the service request record and the incident record. The steps are stated by the escalation decision. The rules it is held to are stated by the support policy record. What comes out is stated by the service request record and the incident record. Whether it goes right is seen from the postmortem record. Who answers for it is stated by the team plan record. It starts when a period ends or a support case could have run long since the last run. It reads the support policy, team plan and postmortem records. The founder performs it. It records the escalation decision."
export const e8_7_5_6: Element = {
  id: "8.7.5.6", level: 4, parent: E8_7_5,
  pcf_id: 20900,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: SupportPolicy, words: "passing an IT problem up to someone who can decide it" }, {
    start: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    steps: proposed({ decision: EscalationDecision }, TEMPLATE_DRAFT),
    rules: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    result: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    watched: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EscalationDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20901, name: "Manage IT service support resources"
// APQC PCF 8.0, element 20901, definition: "Managing resources required for administration of IT service support. Establish sources that will make use of e-mail, live support software online, or a tool where users can log a call or incident in order to retrieve IT support."
// Ours, printed from the slots below, name: "Assign the resources for answering each day's requests for IT support"
// Ours, printed from the slots below, definition: "Assign the resources for answering each day's requests for IT support, so that the work of answering each day's requests for IT support is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by support demand, which activity 8.7.5.7 computes. What is there is stated by the team plan record. When it is needed is stated by the support policy record. Where it comes from is stated by the team plan record and the supplier record. What it costs is stated by the spend register record. What happens when there is not enough is stated by the escalation decision. It starts when a period ends or a support case could have run long since the last run. It reads the support demand and team plan records. The IT agent performs it. It computes support demand."
export const e8_7_5_7: Element = {
  id: "8.7.5.7", level: 4, parent: E8_7_5,
  pcf_id: 20901,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("assign", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: TeamPlan, words: "answering each day's requests for IT support" }, {
    what: proposed({ computed: SupportDemandComputation, from: E8_7_5_7 }, TEMPLATE_DRAFT),
    have: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    from: proposed([{ record: TeamPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    short: proposed({ decision: EscalationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportDemand, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20902, name: "Coordinate with external support providers"
// APQC PCF 8.0, element 20902, definition: "Developing a strategy that will make use of multiple resources to coordinate with external support providers in order to make the support services work more smoother."
// Ours, printed from the slots below, name: "Keep up the relationship with outside firms that give IT support"
// Ours, printed from the slots below, definition: "Keep up the relationship with outside firms that give IT support, so that outside firms that give IT support and the business both keep getting what they stay for. The other side is stated by the supplier record and the party record. What the business gets from it is stated by the supplier record and the contract record. What the business owes them is stated by the contract record. Who speaks to them, and how often, is stated by nothing, because no record says who speaks to an outside support firm or how often. What has passed between them is stated by the incident record and the interaction record. How it stands now is seen from supplier performance, which activity 4.2.5.2 computes. It starts when a period ends or a support case could have run long since the last run. It reads the supplier and incident records. The founder performs it. It writes the incident record."
export const e8_7_5_8: Element = {
  id: "8.7.5.8", level: 4, parent: E8_7_5,
  pcf_id: 20902,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Supplier, words: "outside firms that give IT support" }, {
    party: proposed([{ record: Supplier }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed([{ record: Supplier }, { record: Contract }], TEMPLATE_DRAFT),
    owed: proposed({ record: Contract }, TEMPLATE_DRAFT),
    contact: proposed({ none: "no record says who speaks to an outside support firm or how often" }, TEMPLATE_DRAFT),
    history: proposed([{ record: Incident }, { record: Interaction }], TEMPLATE_DRAFT),
    health: proposed({ computed: SupplierPerformanceComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20903, name: "Triage IT service delivery incidents"
// APQC PCF 8.0, element 20903, definition: "Sorting the incidents of IT service delivery in certain order so that the services could be delivered based on the criticality."
// Ours, printed from the slots below, name: "Make the classification of urgent and less urgent IT service failures"
// Ours, printed from the slots below, definition: "Make the classification of urgent and less urgent IT service failures, so that two people put the same urgent and less urgent IT service failures in the same group. The groups are stated by the incident record. Which group is part of which is stated by the incident record. What puts a thing in a group is stated by the support policy record. Who relies on it is stated by the team plan record. It is changed only by the decision rights record. It starts when a period ends or a support case could have run long since the last run. It reads the support case, service request, bug and support policy records. The IT agent performs it. It writes the incident record."
export const e8_7_5_9: Element = {
  id: "8.7.5.9", level: 4, parent: E8_7_5,
  pcf_id: 20903,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Incident, words: "urgent and less urgent IT service failures" }, {
    groups: proposed({ record: Incident }, TEMPLATE_DRAFT),
    order: proposed({ record: Incident }, TEMPLATE_DRAFT),
    test: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    used_by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20904, name: "Monitor IT service support performance"
// APQC PCF 8.0, element 20904, definition: "Defining methodology and frequency of assessment for measuring and monitoring performance of various processes and activities of IT service support against standard set goals."
// Ours, printed from the slots below, name: "Watch the performance of IT support"
// Ours, printed from the slots below, definition: "Watch the performance of IT support, so that where IT support falls short is seen while there is still time to act. What was expected is stated by the support policy record. What happened is stated by the support case record and the service request record. How far apart the two are is support demand, which activity 8.7.5.10 computes. Why they differ is stated by the support case record and the postmortem record. What is done about it is stated by the IT support model decision. It starts when a period ends or a support case could have run long since the last run. It reads the support case, service request and support policy records. The IT agent performs it. It computes support demand."
export const e8_7_5_10: Element = {
  id: "8.7.5.10", level: 4, parent: E8_7_5,
  pcf_id: 20904,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.45), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: SupportPolicy, words: "IT support" }, {
    expected: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    gap: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    causes: proposed([{ record: SupportCase }, { record: Postmortem }], TEMPLATE_DRAFT),
    answer: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
