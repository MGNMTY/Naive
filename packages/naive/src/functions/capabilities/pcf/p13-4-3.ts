// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_4, E13_4_3, E13_4_3_2, E13_4_3_3, E13_4_3_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, ChangeTemplate, PerformanceTemplate, ReportTemplate, WorkerTemplate } from "../../metamodel/head-nouns.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../records/types/project-stakeholder-register.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChangeAdoptionComputation = owed("change-adoption", "computation", "a computation with no module yet");
const ChangeReportDocument = owed("change-report", "document-kind", "a document kind with no module yet", "change report");
const ChangeAdoption = owed("change-adoption", "record-type", "a derived record type with no module yet");
const ChangePlan = owed("change-plan", "record-type", "the function views name it; its schema is not built");
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const ItChangeRequest = owed("it-change", "request", "a request kind with no module yet", "IT change");
const ReviseProcessRequest = owed("revise-process", "request", "a request kind with no module yet", "revise process");
const RoleTransitionRequest = owed("role-transition", "request", "a request kind with no module yet", "role transition");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ChangeDesignAccepted = owed("change-design-accepted", "trigger", "an event with no module yet", "the design in the change plan is accepted");

// APQC PCF 8.0, element 11136, name: "Implement change"
// APQC PCF 8.0, element 11136, definition: "Effectuating the change within the desired impact areas of the organization. Ensure adequate commitment from all corners of the organization for the desired change. Create support structures. Refashion all processes deemed necessary. Observe the progress."
// Ours, printed from the slots below, name: "Carry out each change to work that a change plan covers"
// Ours, printed from the slots below, definition: "Carry out each change to work that a change plan covers, so that work that a change plan covers is altered on purpose, and what depended on the old way still works. What is altered is stated by the change plan record, a request to revise process that activity 13.4.3.2 raises and an IT change request that activity 13.4.3.2 raises. Why it is made is stated by the change plan record. Whom and what it touches is stated by the change plan record and the project stakeholder register record. What could go wrong is stated by the risk record and the change plan record. How it is undone is stated by nothing, because the change plan holds no way back to the old way of working. It is approved only by the decision rights record. That it took hold is shown by change adoption, which activity 13.4.3.4 computes. It starts when the design in the change plan is accepted. It reads the change plan, metric reading, process and connection records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan record. It raises a request to revise process, an IT change request and a role transition request. It computes change adoption. It compiles change report."
export const e13_4_3: Element = {
  id: "13.4.3", level: 3, parent: E13_4,
  pcf_id: 11136,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangePlan, words: "work that a change plan covers" }, {
    from_to: proposed([{ record: ChangePlan }, { request: ReviseProcessRequest, raised_by: E13_4_3_2 }, { request: ItChangeRequest, raised_by: E13_4_3_2 }], TEMPLATE_DRAFT),
    reason: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    risk: proposed([{ record: Risk }, { record: ChangePlan }], TEMPLATE_DRAFT),
    back: proposed({ none: "the change plan holds no way back to the old way of working" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangePlan, type: "stored", place: "inside" },
    { record: ChangeAdoption, type: "computed", place: "inside", by: ChangeAdoptionComputation },
    { record: ChangeReportDocument, type: "compiled", place: "inside" },
    { record: ReviseProcessRequest, type: "stored", place: "inside" },
    { record: ItChangeRequest, type: "stored", place: "inside" },
    { record: RoleTransitionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Process, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ChangeDesignAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11160, name: "Create commitment for improvement/change"
// APQC PCF 8.0, element 11160, definition: "Kindling an organization wide commitment for effectuating the change. Effectively communicate the advantages of the desired change. Personalize the pitch for change."
// Ours, printed from the slots below, name: "Win the agreement on going ahead with a change"
// Ours, printed from the slots below, definition: "Win the agreement on going ahead with a change, so that each side knows what it promised about going ahead with a change, and can hold the other to it. Who is bound is stated by the change plan record. What each side must do is stated by the change plan record. It binds the business only once signed by the change plan record and the decision rights record. When it starts and ends is stated by nothing, because no record says until when a commitment to a change holds. Whether it is kept is seen from change adoption, which activity 13.4.3.4 computes. What follows when it is not kept is stated by nothing, because no record says what follows when someone goes back on a commitment to a change. It starts when the design in the change plan is accepted. It reads the change plan record. It is held to the decision rights record. The founder performs it. It writes the change plan record."
export const e13_4_3_1: Element = {
  id: "13.4.3.1", level: 4, parent: E13_4_3,
  pcf_id: 11160,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("win", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: ChangePlan, words: "going ahead with a change" }, {
    parties: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    promises: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    signed: proposed([{ record: ChangePlan }, { record: DecisionRights }], TEMPLATE_DRAFT),
    term: proposed({ none: "no record says until when a commitment to a change holds" }, TEMPLATE_DRAFT),
    kept: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    broken: proposed({ none: "no record says what follows when someone goes back on a commitment to a change" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_4_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11161, name: "Reengineer business processes and systems"
// APQC PCF 8.0, element 11161, definition: "Restructuring, redesigning, repurposing, and/or retrofitting existing business processes, activities, and frameworks in order to effectuate the desired change. Review pertinent processes from the ground up by starting with the desired result. (Build on Select a process improvement methodology [11138] to create business processes that perfectly fit with the road map for change.)"
// Ours, printed from the slots below, name: "Order each change to a process or a system that a change plan covers"
// Ours, printed from the slots below, definition: "Order each change to a process or a system that a change plan covers, so that a process or a system that a change plan covers is altered on purpose, and what depended on the old way still works. What is altered is stated by a request to revise process that activity 13.4.3.2 raises and an IT change request that activity 13.4.3.2 raises. Why it is made is stated by the change plan record. Whom and what it touches is stated by the process record and the connection record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by the process record and the change request record. It starts when the change plan record is written. It reads the change plan, process and connection records. It is held to the decision rights record. The capabilities agent performs it. It raises a request to revise process and an IT change request."
export const e13_4_3_2: Element = {
  id: "13.4.3.2", level: 4, parent: E13_4_3,
  pcf_id: 11161,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("order", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangePlan, words: "a process or a system that a change plan covers" }, {
    from_to: proposed([{ request: ReviseProcessRequest, raised_by: E13_4_3_2 }, { request: ItChangeRequest, raised_by: E13_4_3_2 }], TEMPLATE_DRAFT),
    reason: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    touches: proposed([{ record: Process }, { record: Connection }], TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed([{ record: Process }, { record: ChangeRequest }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ReviseProcessRequest, type: "stored", place: "inside" },
    { record: ItChangeRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("effectuate the desired change", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11162, name: "Support transition to new roles or exit strategies for incumbents"
// APQC PCF 8.0, element 11162, definition: "Supporting the transition of personnel to new roles and the dismissal of any existing employees, necessitated for the desired change. Create an on-boarding process for seamlessly transitioning personnel to new roles. Offer orientation and training. Address any concerns. Create a structured procedure for the discharge of incumbents from their positions."
// Ours, printed from the slots below, name: "Support each worker in a job that a change moves or ends"
// Ours, printed from the slots below, definition: "Support each worker in a job that a change moves or ends, so that the right person does the work of a job that a change moves or ends, is treated fairly and knows where they stand. Who they are is stated by the people record. The stage they are at is stated by a role transition request that activity 13.4.3.3 raises. What work they do is stated by the team plan record and a role transition request that activity 13.4.3.3 raises. What they can do is stated by the skill record. What they are promised is stated by the employment contract record. What they want next is stated by nothing, because no record says what a person whose job changes wants next. It starts when the change plan record is written. It reads the change plan record. It is held to the decision rights record. The capabilities agent performs it. It raises a role transition request."
export const e13_4_3_3: Element = {
  id: "13.4.3.3", level: 4, parent: E13_4_3,
  pcf_id: 11162,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(WorkerTemplate, { of: People, words: "a job that a change moves or ends" }, {
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    stage: proposed({ request: RoleTransitionRequest, raised_by: E13_4_3_3 }, TEMPLATE_DRAFT),
    work: proposed([{ record: TeamPlan }, { request: RoleTransitionRequest, raised_by: E13_4_3_3 }], TEMPLATE_DRAFT),
    able: proposed({ record: Skill }, TEMPLATE_DRAFT),
    terms: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    wants: proposed({ none: "no record says what a person whose job changes wants next" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RoleTransitionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11163, name: "Monitor change"
// APQC PCF 8.0, element 11163, definition: "Monitoring activities in the change process in order to assess the performance of individual agents and the process as a whole. Oversee the implementation of activities needed for effectuating the change. Track the pace, impact, enthusiasm, reaction, and feedback over the change process."
// Ours, printed from the slots below, name: "Watch the performance of a change under way"
// Ours, printed from the slots below, definition: "Watch the performance of a change under way, so that where a change under way falls short is seen while there is still time to act. What was expected is stated by the metric record and the change plan record. What happened is stated by the metric reading record. How far apart the two are is change adoption, which activity 13.4.3.4 computes. Why they differ is stated by the change plan record. What is done about it is stated by the change plan record. It starts when the change plan record is written. It reads the change plan and metric reading records. It is held to the decision rights record. The capabilities agent performs it. It computes change adoption."
export const e13_4_3_4: Element = {
  id: "13.4.3.4", level: 4, parent: E13_4_3,
  pcf_id: 11163,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ChangeAdoption, words: "a change under way" }, {
    expected: proposed([{ record: Metric }, { record: ChangePlan }], TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    answer: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAdoption, type: "computed", place: "inside", by: ChangeAdoptionComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("assess the performance of individual agents", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20146, name: "Report on change"
// APQC PCF 8.0, element 20146, definition: "Reporting on the outcome of the change. Document changes and the impact those changes had on critical assets. Share findings with those within the target audience: those impacted by the change, change champions, stakeholders, etc."
// Ours, printed from the slots below, name: "Write the report on the outcome of a change"
// Ours, printed from the slots below, definition: "Write the report on the outcome of a change, so that its readers know how the outcome of a change stands, and can trust the figures without asking again. Who reads it is stated by the project stakeholder register record. What they decide with it is stated by the change plan record. The period it covers is stated by the change report record. What it says is stated by the change report record. Its figures come from change adoption, which activity 13.4.3.4 computes and the change plan record. When it is due is stated by nothing, because no record says when the report on a change is due. Who stands behind it is stated by the change plan record. It starts when the change plan record is written or the change adoption record is written. It reads the change plan and change adoption records. It is held to the decision rights record. The capabilities agent performs it. It compiles change report."
export const e13_4_3_5: Element = {
  id: "13.4.3.5", level: 4, parent: E13_4_3,
  pcf_id: 20146,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ChangeReportDocument, words: "the outcome of a change" }, {
    readers: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    decides: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    period: proposed({ record: ChangeReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ChangeReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, { record: ChangePlan }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says when the report on a change is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: ChangeAdoption, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
