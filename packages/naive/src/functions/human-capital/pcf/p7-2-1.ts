// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_2, E7_2_1, E7_2_1_1, E7_2_1_4, E7_2_2, E7_2_2_6, E7_2_4, E7_7_7, E7_7_8 } from "./handles.ts";
import { E13_6_5, E13_6_6, E13_8_5 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, CommunicationTemplate, DecisionTemplate, RequestTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { InternalTerms } from "../../../records/types/internal-terms.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChannelYieldComputation = owed("channel-yield", "computation", "a computation with no module yet");
const StaffingAlignmentComputation = owed("staffing-alignment", "computation", "a computation with no module yet");
const JobRequisition = owed("job-requisition", "record-type", "the function views name it; its schema is not built");
const StaffingAlignment = owed("staffing-alignment", "record-type", "a derived record type with no module yet");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const PublishPostingRequest = owed("publish-posting", "request", "a request kind with no module yet", "publish posting");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const JobRequisitionChangedState = owed("job-requisition-changed-state", "trigger", "an event with no module yet", "a job requisition changes state");
const PersonSeatOpened = owed("person-seat-opened", "trigger", "an event with no module yet", "the team plan opens a person seat");

// APQC PCF 8.0, element 10439, name: "Manage employee requisitions"
// APQC PCF 8.0, element 10439, definition: "Handling the requirements for new employees. Create and open job requisitions by clearly defining the job descriptions. Post these requirements internally and externally, and modify them as appropriate. Manage the dates of the whole requisition process."
// Ours, printed from the slots below, name: "Manage each request for a new employee"
// Ours, printed from the slots below, definition: "Manage each request for a new employee, so that whoever asks for a new employee gets a fair answer in time. Who asks is stated by the job requisition record. What is asked is stated by the job requisition record. What entitles them to it is stated by the team plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the job requisition record. The answer, and why, is stated by the job requisition record. It starts when the team plan opens a person seat. It reads the team plan, role, budget and money summary records. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It writes the job requisition record. It raises a request to publish posting. It computes staffing alignment."
export const e7_2_1: Element = {
  id: "7.2.1", level: 3, parent: E7_2,
  pcf_id: 10439,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: JobRequisition, words: "a new employee" }, {
    asker: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    asked: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    entitled: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    answer: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JobRequisition, type: "stored", place: "inside" },
    { record: StaffingAlignment, type: "computed", place: "inside", by: StaffingAlignmentComputation },
    { record: PublishPostingRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Role, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: InternalTerms, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: PersonSeatOpened }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_2_2,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E7_2_4,"kind":"input"},{"to":E13_6_5,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10445, name: "Align staffing plan to work force plan and business unit strategies/resource needs"
// APQC PCF 8.0, element 10445, definition: "Creating a correspondence between the plan for hiring new employees and the desired employee requirements. Staff an adequate amount of people with the appropriate skills to effectively accomplish its legislative, regulatory, service, and production requirements."
// Ours, printed from the slots below, name: "Make the assessment of the match between open hiring requests and the workforce plan"
// Ours, printed from the slots below, definition: "Make the assessment of the match between open hiring requests and the workforce plan, so that whether the match between open hiring requests and the workforce plan is good enough is known from evidence, and something is done about it. What is looked at is stated by the job requisition record. It is held against the team plan record. The evidence is stated by the job requisition record and the team plan record. What was found is stated by staffing alignment, which activity 7.2.1.1 computes. Who judges is stated by the decision rights record. What is done about it is stated by the job requisition record. It starts when the team plan opens a person seat. It reads the job requisition and team plan records. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It computes staffing alignment."
export const e7_2_1_1: Element = {
  id: "7.2.1.1", level: 4, parent: E7_2_1,
  pcf_id: 10445,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.53), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TeamPlan, words: "the match between open hiring requests and the workforce plan" }, {
    of: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    against: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: JobRequisition }, { record: TeamPlan }], TEMPLATE_DRAFT),
    found: proposed({ computed: StaffingAlignmentComputation, from: E7_2_1_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StaffingAlignment, type: "computed", place: "inside", by: StaffingAlignmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10446, name: "Open job requisitions"
// APQC PCF 8.0, element 10446, definition: "Developing specific job requisitions, and ensuring their accessibility. Create and open a job requisition to fill the vacant positions within the organization. Clearly describe the job title, department, fill date, and the requisite skills and qualifications for the job."
// Ours, printed from the slots below, name: "Open each request for a person to fill an empty role"
// Ours, printed from the slots below, definition: "Open each request for a person to fill an empty role, so that whoever asks for a person to fill an empty role gets a fair answer in time. Who asks is stated by the job requisition record. What is asked is stated by the job requisition record and the role record. What entitles them to it is stated by the team plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the job requisition record. The answer, and why, is stated by nothing, because a request that was only just opened has no answer yet. It starts when the team plan opens a person seat. It reads the team plan and role records. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It writes the job requisition record."
export const e7_2_1_2: Element = {
  id: "7.2.1.2", level: 4, parent: E7_2_1,
  pcf_id: 10446,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("open", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: Role, words: "a person to fill an empty role" }, {
    asker: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    asked: proposed([{ record: JobRequisition }, { record: Role }], TEMPLATE_DRAFT),
    entitled: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    answer: proposed({ none: "a request that was only just opened has no answer yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JobRequisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Role, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21697, name: "Approve job requisition"
// APQC PCF 8.0, element 21697, definition: "Reviewing and authorizing requests to fill positions to ensure alignment with workforce plans, budget constraints, and organizational approval requirements"
// Ours, printed from the slots below, name: "Make the decision about whether to hire for an empty role"
// Ours, printed from the slots below, definition: "Make the decision about whether to hire for an empty role, so that the choice about whether to hire for an empty role is made once, by the one who may make it, for reasons that can be read later. The question is stated by the job requisition record. What could be chosen is stated by the team plan record. The options are judged by staffing alignment, which activity 7.2.1.1 computes and the budget record. What is known about each option is stated by the job requisition record and the money summary record. Who may decide is stated by the decision rights record. What follows from it is stated by the job requisition record. It starts when the staffing alignment record is written. It reads the job requisition, staffing alignment, budget and money summary records. It is held to the decision rights and delegation records. The founder performs it. It writes the job requisition record."
export const e7_2_1_3: Element = {
  id: "7.2.1.3", level: 4, parent: E7_2_1,
  pcf_id: 21697,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: JobRequisition, words: "whether to hire for an empty role" }, {
    question: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    options: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    criteria: proposed([{ computed: StaffingAlignmentComputation, from: E7_2_1_1 }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: JobRequisition }, { record: MoneySummary }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JobRequisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: StaffingAlignment, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_2_1 },
    { ref: Delegation, source: E7_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure alignment with workforce plans", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10448, name: "Post job requisitions"
// APQC PCF 8.0, element 10448, definition: "Posting and advertising job descriptions. Display open job descriptions internally and externally. Use public portals, online portals, and websites to upload these requisitions in order for applications to be received."
// Ours, printed from the slots below, name: "Publish the communication about an open job"
// Ours, printed from the slots below, definition: "Publish the communication about an open job, so that the people an open job matters to know what they need to know, in time to use it. Whom it is for is stated by the stakeholder profile record. What it says is stated by the job requisition record and the role record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the job requisition record and a request to publish posting that activity 7.2.1.4 raises. What it changed is seen from channel yield, which activity 7.2.2.6 computes. It goes out only once approved by the publication policy record. It starts when the team plan opens a person seat. It reads the job requisition and role records. It is held to the publication policy and internal terms records. The human capital agent performs it. It writes the job requisition record. It raises a request to publish posting."
export const e7_2_1_4: Element = {
  id: "7.2.1.4", level: 4, parent: E7_2_1,
  pcf_id: 10448,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("publish", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: JobRequisition, words: "an open job" }, {
    audience: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    message: proposed([{ record: JobRequisition }, { record: Role }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed([{ record: JobRequisition }, { request: PublishPostingRequest, raised_by: E7_2_1_4 }], TEMPLATE_DRAFT),
    effect: proposed({ computed: ChannelYieldComputation, from: E7_2_2_6 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: JobRequisition, type: "stored", place: "inside" },
    { record: PublishPostingRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: Role, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E7_2_1 },
    { ref: InternalTerms, source: E7_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to upload these requisitions in order for applications to be received", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10450, name: "Modify job requisitions"
// APQC PCF 8.0, element 10450, definition: "Making the necessary alterations to job requisitions. Revamp or revise the job requisitions in case a position is filled or is not vacant anymore, as well as in case of any new openings. (It involves Manage the internal/external job posting websites [10449] to make the necessary changes.)"
// Ours, printed from the slots below, name: "Make each change to an open hiring request"
// Ours, printed from the slots below, definition: "Make each change to an open hiring request, so that an open hiring request is altered on purpose, and what depended on the old way still works. What is altered is stated by the job requisition record. Why it is made is stated by the job requisition record and the team plan record. Whom and what it touches is stated by the job requisition record. What could go wrong is stated by nothing, because no record says what could go wrong when a hiring request changes. How it is undone is stated by nothing, because no record says how a changed hiring request is put back. It is approved only by the decision rights record. That it took hold is shown by the job requisition record. It starts when the team plan opens a person seat. It reads the job requisition and team plan records. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It writes the job requisition record."
export const e7_2_1_5: Element = {
  id: "7.2.1.5", level: 4, parent: E7_2_1,
  pcf_id: 10450,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: JobRequisition, words: "an open hiring request" }, {
    from_to: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    reason: proposed([{ record: JobRequisition }, { record: TeamPlan }], TEMPLATE_DRAFT),
    touches: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a hiring request changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a changed hiring request is put back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JobRequisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make the necessary changes", DEFINITION_CUE, 0.75, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10451, name: "Notify hiring manager"
// APQC PCF 8.0, element 10451, definition: "Informing and communicating with the hiring manager. Notify the manager responsible for the hiring process in cases of any new position openings or changes."
// Ours, printed from the slots below, name: "Send the communication about a new or changed hiring request"
// Ours, printed from the slots below, definition: "Send the communication about a new or changed hiring request, so that the people a new or changed hiring request matters to know what they need to know, in time to use it. Whom it is for is stated by the job requisition record. What it says is stated by the job requisition record. In whose name it is sent is stated by nothing, because the notice goes out by itself and in nobody's name. Where and when it reaches them is stated by nothing, because no record says where the notice reaches the hiring manager. What it changed is seen from the job requisition record. It goes out only once approved by nothing, because the notice goes out by itself as soon as the request changes. It starts when a job requisition changes state. It reads the job requisition record. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It writes the job requisition record."
export const e7_2_1_6: Element = {
  id: "7.2.1.6", level: 4, parent: E7_2_1,
  pcf_id: 10451,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: JobRequisition, words: "a new or changed hiring request" }, {
    audience: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    message: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    sender: proposed({ none: "the notice goes out by itself and in nobody's name" }, TEMPLATE_DRAFT),
    channel: proposed({ none: "no record says where the notice reaches the hiring manager" }, TEMPLATE_DRAFT),
    effect: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "the notice goes out by itself as soon as the request changes" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JobRequisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: JobRequisition, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: JobRequisitionChangedState }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10452, name: "Manage requisition dates"
// APQC PCF 8.0, element 10452, definition: "Determining and managing the dates for the employee requisition process."
// Ours, printed from the slots below, name: "Keep the schedule for filling an open role"
// Ours, printed from the slots below, definition: "Keep the schedule for filling an open role, so that everyone and everything filling an open role needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the job requisition record. When each item starts and ends is stated by the job requisition record. Who and what each item needs is stated by the job requisition record. What must come before what is stated by nothing, because no record says which hiring step must wait for another. What gives way when two collide is stated by nothing, because no record says what gives way when hiring dates collide. An item is moved only by the decision rights record. It starts when the team plan opens a person seat. It reads the job requisition and team plan records. It is held to the decision rights, delegation, publication policy and internal terms records. The human capital agent performs it. It writes the job requisition record."
export const e7_2_1_7: Element = {
  id: "7.2.1.7", level: 4, parent: E7_2_1,
  pcf_id: 10452,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: JobRequisition, words: "filling an open role" }, {
    items: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    times: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    uses: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which hiring step must wait for another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says what gives way when hiring dates collide" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JobRequisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
