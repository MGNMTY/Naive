// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_2, E7_2_2, E7_2_2_4, E7_2_2_6, E7_2_3, E7_2_4, E7_2_5 } from "./handles.ts";
import { E6_2_1 } from "../../customer-service/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, EventTemplate, PerformanceTemplate, ProgramTemplate, RelationshipTemplate, SupplierTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChannelYieldComputation = owed("channel-yield", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const NoContactDetailsInAnyRecordControl = owed("no-contact-details-in-any-record", "control", "a rule the function views name, with no module yet", "rule that no record holds contact details");
const ChannelYield = owed("channel-yield", "record-type", "a derived record type with no module yet");
const JobRequisition = owed("job-requisition", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const RecruitmentVendorRequest = owed("recruitment-vendor", "request", "a request kind with no module yet", "recruitment vendor");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CofounderSought = owed("cofounder-sought", "trigger", "an event with no module yet", "the founder seeks a cofounder");
const JobRequisitionApproved = owed("job-requisition-approved", "trigger", "an event with no module yet", "a job requisition is approved");

// APQC PCF 8.0, element 10440, name: "Recruit/Source candidates"
// APQC PCF 8.0, element 10440, definition: "Recruiting new candidates for deployment across various functional areas inside the organization. Select methods for sourcing new employees. Manage relationships with third-party agencies. Stage recruitment fairs and drives. Manage employee referral programs."
// Ours, printed from the slots below, name: "Start and keep up the relationship with people who could fill an open role"
// Ours, printed from the slots below, definition: "Start and keep up the relationship with people who could fill an open role, so that people who could fill an open role and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by nothing, because no record says what the business owes a person it has not made an offer to. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the relationship record. How it stands now is seen from the relationship record. It starts when a job requisition is approved or the founder seeks a cofounder. It reads the job requisition, stakeholder profile, party, marketing brand and budget records. It is held to the publication policy record and the rule that no record holds contact details. The human capital agent performs it. It writes the relationship and job requisition records. It raises a recruitment vendor request. It computes channel yield."
export const e7_2_2: Element = {
  id: "7.2.2", level: 3, parent: E7_2,
  pcf_id: 10440,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("start and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "people who could fill an open role" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed({ none: "no record says what the business owes a person it has not made an offer to" }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: JobRequisition, type: "stored", place: "inside" },
    { record: ChannelYield, type: "computed", place: "inside", by: ChannelYieldComputation },
    { record: RecruitmentVendorRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Party, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: NoContactDetailsInAnyRecordControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: JobRequisitionApproved },
    { kind: "event", ref: CofounderSought },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E7_2_3,"kind":"input"},{"to":E7_2_5,"kind":"input"},{"to":E5_4_2,"kind":"mechanism"},{"to":E7_2_4,"kind":"input"},{"to":E6_2_1,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10453, name: "Determine recruitment methods and channels"
// APQC PCF 8.0, element 10453, definition: "Defining the methods and channels for recruitments in order to maximize the amount of candidate availability. Use channels such as headhunting, job postings, job portals, networking websites, and media advertising. Choose from the various methods of recruitment such as internal/external third-party sourcing."
// Ours, printed from the slots below, name: "Make the decision about where and how to look for candidates"
// Ours, printed from the slots below, definition: "Make the decision about where and how to look for candidates, so that the choice about where and how to look for candidates is made once, by the one who may make it, for reasons that can be read later. The question is stated by the job requisition record. What could be chosen is stated by nothing, because no record lists the ways the business could look for candidates. The options are judged by the budget record and the stakeholder profile record. What is known about each option is stated by channel yield, which activity 7.2.2.6 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the job requisition record. It starts when a job requisition is approved or the founder seeks a cofounder. It reads the job requisition, stakeholder profile and budget records. It is held to the publication policy record and the rule that no record holds contact details. The human capital agent performs it. It writes the job requisition record."
export const e7_2_2_1: Element = {
  id: "7.2.2.1", level: 4, parent: E7_2_2,
  pcf_id: 10453,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: JobRequisition, words: "where and how to look for candidates" }, {
    question: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record lists the ways the business could look for candidates" }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Budget }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JobRequisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10454, name: "Perform recruiting activities/events"
// APQC PCF 8.0, element 10454, definition: "Organizing and executing recruiting activities and events. Activities and events include on-campus hiring, refresher courses, information sessions, career fairs, etc. to increase the coverage of the sourcing in order to ensure that the most deserving and appropriate candidates are hired."
// Ours, printed from the slots below, name: "Hold each event for recruiting new people"
// Ours, printed from the slots below, definition: "Hold each event for recruiting new people, so that the people recruiting new people needs settle in one sitting what they could not settle apart. What it is for is stated by the job requisition record. Who must be there is stated by the stakeholder profile record. When and where is stated by the meeting record. What is gone through is stated by the meeting record. What came out of it is stated by the relationship record. It starts when the job requisition record is written. It reads the job requisition, stakeholder profile and marketing brand records. It is held to the publication policy record and the rule that no record holds contact details. The human capital agent performs it. It writes the relationship record."
export const e7_2_2_2: Element = {
  id: "7.2.2.2", level: 4, parent: E7_2_2,
  pcf_id: 10454,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Relationship, words: "recruiting new people" }, {
    purpose: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    people: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    when: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    agenda: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    outcome: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E7_2_2 },
    { ref: NoContactDetailsInAnyRecordControl, source: E7_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21699, name: "Develop and maintain candidate pool"
// APQC PCF 8.0, element 21699, definition: "Cultivating relationships with potential job candidates even when there are no immediate openings. Building the talent pipeline for potential future hiring needs."
// Ours, printed from the slots below, name: "Build the relationship with people the business may want to hire later"
// Ours, printed from the slots below, definition: "Build the relationship with people the business may want to hire later, so that people the business may want to hire later and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by nothing, because no record says what the business owes a person it may hire later. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the relationship record. How it stands now is seen from the relationship record. It starts when a job requisition is approved or the founder seeks a cofounder. It reads the relationship, party and stakeholder profile records. It is held to the rule that no record holds contact details. The human capital agent performs it. It writes the relationship record."
export const e7_2_2_3: Element = {
  id: "7.2.2.3", level: 4, parent: E7_2_2,
  pcf_id: 21699,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "people the business may want to hire later" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed({ none: "no record says what the business owes a person it may hire later" }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Party, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoContactDetailsInAnyRecordControl, source: E7_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10455, name: "Manage recruitment vendors"
// APQC PCF 8.0, element 10455, definition: "Establishing and maintaining relationships with recruitment vendors (suppliers). Create and maintain relationships with third-party agencies such as staffing and firms to expand. Use these relationships to implement the sourcing process effectively."
// Ours, printed from the slots below, name: "Manage each supplier of recruiting help"
// Ours, printed from the slots below, definition: "Manage each supplier of recruiting help, so that the business can count on where recruiting help comes from, and on what it pays for it. The person or organization is stated by a recruitment vendor request that activity 7.2.2.4 raises and the supplier record. What it supplies is stated by the supplier record. On what terms is stated by the supplier contract record. How well it does is seen from supplier performance, which activity 4.2.5.2 computes. How far the business relies on it is stated by the supplier record. Who could replace it is stated by the supplier record. It starts when the job requisition record is written. It reads the job requisition and budget records. It is held to the publication policy record and the rule that no record holds contact details. The human capital agent performs it. It raises a recruitment vendor request."
export const e7_2_2_4: Element = {
  id: "7.2.2.4", level: 4, parent: E7_2_2,
  pcf_id: 10455,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SupplierTemplate, { of: Supplier, words: "recruiting help" }, {
    who: proposed([{ request: RecruitmentVendorRequest, raised_by: E7_2_2_4 }, { record: Supplier }], TEMPLATE_DRAFT),
    supplies: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    terms: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    does: proposed({ computed: SupplierPerformanceComputation }, TEMPLATE_DRAFT),
    relied_on: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    instead: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RecruitmentVendorRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17047, name: "Manage employee referral programs"
// APQC PCF 8.0, element 17047, definition: "Creating and managing a recruiting strategy where current employees are rewarded for referring qualified candidates for employment."
// Ours, printed from the slots below, name: "Manage the program for referrals from employees"
// Ours, printed from the slots below, definition: "Manage the program for referrals from employees, so that the separate work on referrals from employees adds up to one lasting benefit. The benefit it serves is stated by the job requisition record. The work it holds together is stated by the relationship record. Who takes part is stated by the people record. The rules it runs by are stated by nothing, because the rules for referring a friend or a colleague are not written down yet. The money it may use is stated by nothing, because no record sets the money for thanking employees who refer someone. Whether the benefit comes is seen from channel yield, which activity 7.2.2.6 computes. It is changed or ended only by the decision rights record. It starts when a job requisition is approved or the founder seeks a cofounder. It reads the relationship and party records. It is held to the rule that no record holds contact details. The human capital agent performs it. It writes the relationship record."
export const e7_2_2_5: Element = {
  id: "7.2.2.5", level: 4, parent: E7_2_2,
  pcf_id: 17047,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: Relationship, words: "referrals from employees" }, {
    benefit: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    work: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ none: "the rules for referring a friend or a colleague are not written down yet" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets the money for thanking employees who refer someone" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Party, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoContactDetailsInAnyRecordControl, source: E7_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17048, name: "Manage recruitment channels"
// APQC PCF 8.0, element 17048, definition: "Establishing and maintaining internal and external channels for recruiting. Extract the best out of every recruitment channel. Manage all the processes related to all the sourcing channels including maintaining career pages on the organization website."
// Ours, printed from the slots below, name: "Track the performance of each place the business looks for candidates"
// Ours, printed from the slots below, definition: "Track the performance of each place the business looks for candidates, so that where each place the business looks for candidates falls short is seen while there is still time to act. What was expected is stated by the job requisition record. What happened is stated by the relationship record. How far apart the two are is channel yield, which activity 7.2.2.6 computes. Why they differ is stated by nothing, because no record says why a place brings few good candidates. What is done about it is stated by the job requisition record. It starts when the job requisition record is written or the relationship record is written. It reads the job requisition and relationship records. It is held to the publication policy record and the rule that no record holds contact details. The human capital agent performs it. It computes channel yield."
export const e7_2_2_6: Element = {
  id: "7.2.2.6", level: 4, parent: E7_2_2,
  pcf_id: 17048,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: JobRequisition, words: "each place the business looks for candidates" }, {
    expected: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    happened: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a place brings few good candidates" }, TEMPLATE_DRAFT),
    answer: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChannelYield, type: "computed", place: "inside", by: ChannelYieldComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
