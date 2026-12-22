// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_5_2, E7_6, E7_6_2, E7_6_2_3, E7_7_3, E7_7_4, E7_7_7, E7_7_8 } from "./handles.ts";
import { E8_3_8 } from "../../it/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PlanTemplate, ProcessTemplate, ProgramTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AccessReviewComputation = owed("access-review", "computation", "a computation with no module yet");
const SeparationDecision = owed("separation", "decision", "a decision kind with no module yet", "separation");
const CompensationPlan = owed("compensation-plan", "record-type", "the function views name it; its schema is not built");
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const EndSponsoredWorkersRequest = owed("end-sponsored-workers", "request", "a request kind with no module yet", "end sponsored workers");
const FinalPayRequest = owed("final-pay", "request", "a request kind with no module yet", "final pay");
const RevokeAccessRequestRequest = owed("revoke-access-request", "request", "a request kind with no module yet", "revoke access");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LeaveStarted = owed("leave-started", "trigger", "an event with no module yet", "a leave starts");
const PersonAskedToLeave = owed("person-asked-to-leave", "trigger", "a request with no module yet", "a person asks to leave");
const SeparationDecided = owed("separation-decided", "trigger", "an event with no module yet", "a separation is decided");

// APQC PCF 8.0, element 10513, name: "Manage separation"
// APQC PCF 8.0, element 10513, definition: "Managing the process of employee separation, including leaves of absence, resignations, discharges, and layoffs. Inform the employee of the termination. Complete paperwork for continuation of benefits. Enter employment status change into system."
// Ours, printed from the slots below, name: "Manage the process for leaving the business or taking long leave"
// Ours, printed from the slots below, definition: "Manage the process for leaving the business or taking long leave, so that leaving the business or taking long leave comes out the same way each time, whoever does the work. What starts it is stated by the separation decision and the people record. What it takes in is stated by the people record and the employment contract record. The steps are stated by nothing, because the steps for a person who leaves are not written down yet. The rules it is held to are stated by the obligation record and the employment contract record. What comes out is stated by the people record and a final pay request that process 7.6.2 raises. Whether it goes right is seen from access review, which process 8.3.8 computes. Who answers for it is stated by the delegation record. It starts when a person asks to leave, a leave starts or a separation is decided. It reads the people, employment contract, connection, obligation and money summary records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the people record. It records the separation decision. It raises a request to revoke access, a request to end sponsored workers and a final pay request."
export const e7_6_2: Element = {
  id: "7.6.2", level: 3, parent: E7_6,
  pcf_id: 10513,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: People, words: "leaving the business or taking long leave" }, {
    start: proposed([{ decision: SeparationDecision }, { record: People }], TEMPLATE_DRAFT),
    uses: proposed([{ record: People }, { record: EmploymentContract }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for a person who leaves are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: EmploymentContract }], TEMPLATE_DRAFT),
    result: proposed([{ record: People }, { request: FinalPayRequest, raised_by: E7_6_2 }], TEMPLATE_DRAFT),
    watched: proposed({ computed: AccessReviewComputation }, TEMPLATE_DRAFT),
    owner: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: SeparationDecision, type: "stored", place: "inside" },
    { record: RevokeAccessRequestRequest, type: "stored", place: "inside" },
    { record: EndSponsoredWorkersRequest, type: "stored", place: "inside" },
    { record: FinalPayRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: EmploymentContract, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: PersonAskedToLeave },
    { kind: "event", ref: LeaveStarted },
    { kind: "event", ref: SeparationDecided },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_7_3,"kind":"input"},{"to":E7_7_4,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E7_5_2,"kind":"input"},{"to":E8_3_8,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10514, name: "Manage retirement"
// APQC PCF 8.0, element 10514, definition: "Managing and administering instances where a person stops employment completely."
// Ours, printed from the slots below, name: "Manage the plan for an employee's retirement"
// Ours, printed from the slots below, definition: "Manage the plan for an employee's retirement, so that those who work on an employee's retirement reach one result by a date, and each knows their part. The result it is meant to reach is stated by the people record. The work that gets there is stated by nothing, because no record says what work a retirement takes. Who does each part is stated by nothing, because no record says who does each part of a retirement. By when each part is done is stated by the people record. The money and hours it may use are stated by the employment contract record. What it takes for granted is stated by nothing, because no record says what the plan for a retirement takes for granted. Whether it is on course is seen from the people record. It is approved only by the decision rights record. It starts when a person asks to leave, a leave starts or a separation is decided. It reads the people, employment contract and obligation records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the people record."
export const e7_6_2_1: Element = {
  id: "7.6.2.1", level: 4, parent: E7_6_2,
  pcf_id: 10514,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: People, words: "an employee's retirement" }, {
    result: proposed({ record: People }, TEMPLATE_DRAFT),
    work: proposed({ none: "no record says what work a retirement takes" }, TEMPLATE_DRAFT),
    who: proposed({ none: "no record says who does each part of a retirement" }, TEMPLATE_DRAFT),
    dates: proposed({ record: People }, TEMPLATE_DRAFT),
    cost: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for a retirement takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: People }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: People, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: EmploymentContract, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10515, name: "Manage leave of absence"
// APQC PCF 8.0, element 10515, definition: "Managing the period of time that an employee must be away from their primary job, while maintaining the status of employee (i.e., paid and unpaid leave of absence but not vacations, holidays, hiatuses, sabbaticals, and work-from-home programs)."
// Ours, printed from the slots below, name: "Handle each request for a long leave from work"
// Ours, printed from the slots below, definition: "Handle each request for a long leave from work, so that whoever asks for a long leave from work gets a fair answer in time. Who asks is stated by the people record. What is asked is stated by the people record. What entitles them to it is stated by the obligation record and the compensation plan record. Who may answer it is stated by the decision rights record. By when it is answered is stated by nothing, because no record says by when a request for leave is answered. The answer, and why, is stated by the people record. It starts when a person asks to leave, a leave starts or a separation is decided. It reads the people and obligation records. It is held to the decision rights record. The human capital agent performs it. It writes the people record."
export const e7_6_2_2: Element = {
  id: "7.6.2.2", level: 4, parent: E7_6_2,
  pcf_id: 10515,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("handle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: People, words: "a long leave from work" }, {
    asker: proposed({ record: People }, TEMPLATE_DRAFT),
    asked: proposed({ record: People }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: Obligation }, { record: CompensationPlan }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when a request for leave is answered" }, TEMPLATE_DRAFT),
    answer: proposed({ record: People }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: People, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_6_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21710, name: "Manage offboarding"
// APQC PCF 8.0, element 21710, definition: "Coordinating activities related to employee departures, including transitions, knowledge transfer, and administrative actions, to support orderly and compliant workforce exits."
// Ours, printed from the slots below, name: "Run the process for closing out a person who leaves"
// Ours, printed from the slots below, definition: "Run the process for closing out a person who leaves, so that closing out a person who leaves comes out the same way each time, whoever does the work. What starts it is stated by the separation decision. What it takes in is stated by the people record and the connection record. The steps are stated by nothing, because the steps for handing over work and closing access are not written down yet. The rules it is held to are stated by the decision rights record. What comes out is stated by the people record, a request to revoke access that activity 7.6.2.3 raises and a request to end sponsored workers that activity 7.6.2.3 raises. Whether it goes right is seen from access review, which process 8.3.8 computes. Who answers for it is stated by the delegation record. It starts when a person asks to leave, a leave starts or a separation is decided. It reads the people, connection and separation records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the people record. It raises a request to revoke access and a request to end sponsored workers."
export const e7_6_2_3: Element = {
  id: "7.6.2.3", level: 4, parent: E7_6_2,
  pcf_id: 21710,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: People, words: "closing out a person who leaves" }, {
    start: proposed({ decision: SeparationDecision }, TEMPLATE_DRAFT),
    uses: proposed([{ record: People }, { record: Connection }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for handing over work and closing access are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed([{ record: People }, { request: RevokeAccessRequestRequest, raised_by: E7_6_2_3 }, { request: EndSponsoredWorkersRequest, raised_by: E7_6_2_3 }], TEMPLATE_DRAFT),
    watched: proposed({ computed: AccessReviewComputation }, TEMPLATE_DRAFT),
    owner: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: RevokeAccessRequestRequest, type: "stored", place: "inside" },
    { record: EndSponsoredWorkersRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SeparationDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_6_2 },
    { ref: Delegation, source: E7_6_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support orderly", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10516, name: "Develop and implement employee outplacement"
// APQC PCF 8.0, element 10516, definition: "Helping former employees transition to new jobs or to re-orient themselves in the job market. Deliver help through one-on-one sessions or in a group format. Provide guidance in career evaluation, resume writing, interview preparation, developing networks, and job searching."
// Ours, printed from the slots below, name: "Develop and run the program for helping people who leave find new work"
// Ours, printed from the slots below, definition: "Develop and run the program for helping people who leave find new work, so that the separate work on helping people who leave find new work adds up to one lasting benefit. The benefit it serves is stated by nothing, because no record says what this help is meant to achieve. The work it holds together is stated by nothing, because the help is given in person and not written down. Who takes part is stated by the people record. The rules it runs by are stated by nothing, because the rules for this help are not written down yet. The money it may use is stated by nothing, because no record sets money aside for this help. Whether the benefit comes is seen from nothing, because no reading says whether those who left found new work. It is changed or ended only by the decision rights record. It starts when the people record is written. It reads the people record. It is held to the decision rights and delegation records. The founder performs it."
export const e7_6_2_4: Element = {
  id: "7.6.2.4", level: 4, parent: E7_6_2,
  pcf_id: 10516,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("develop and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: People, words: "helping people who leave find new work" }, {
    benefit: proposed({ none: "no record says what this help is meant to achieve" }, TEMPLATE_DRAFT),
    work: proposed({ none: "the help is given in person and not written down" }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ none: "the rules for this help are not written down yet" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money aside for this help" }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no reading says whether those who left found new work" }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("outplacement help is said by a person and keeps no record"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: People, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
