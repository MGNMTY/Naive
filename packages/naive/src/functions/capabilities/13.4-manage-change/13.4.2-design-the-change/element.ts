import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4, E13_4_2_9, E13_4_3_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DesignTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3 } from "../../../service-delivery/handles.ts";
import { CapabilitiesAgent, ChangeAdoptionComputation, ChangePlan } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../records/types/employee-communication.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { PeopleProgram } from "../../../../records/types/people-program.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ChangePlanAccepted = owed("change-plan-accepted", "trigger", "an event with no module yet", "the change plan is accepted");

// APQC PCF 8.0, element 11135, name: "Design the change"
// APQC PCF 8.0, element 11135, definition: "Developing plans for change management, training, communication, and rewards/incentives. Establish metrics for measuring the change adoption. Clarify new roles for employees. Identify budgets."
// Ours, printed from the slots below, name: "Make the design of a change and the help people get with it"
// Ours, printed from the slots below, definition: "Make the design of a change and the help people get with it, so that whoever makes a change and the help people get with it knows what to make, and it does what it is for once made. What it must do is stated by the change plan record. Its parts, and how they fit, are stated by the change plan record. How it behaves in use is stated by the change plan record. What it must stay within is stated by the request record that activity 13.4.2.9 writes and the budget record. Why this was chosen is stated by the change plan record and the goal record. That it works is shown by change adoption, which activity 13.4.3.4 computes. It is approved only by the decision rights record. It starts when the change plan is accepted. It reads the organizational change, change plan, strategic initiative, project and budget records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan, request, metric, employee communication, people program, organizational change, project, project stakeholder register, decision record and process records."
export const e13_4_2: Element = {
  id: "13.4.2", level: 3, parent: E13_4,
  pcf_id: 11135,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ChangePlan, words: "a change and the help people get with it" }, {
    does: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    made_of: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    behaves: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Request, writer: E13_4_2_9 }, { record: Budget }], TEMPLATE_DRAFT),
    why: proposed([{ record: ChangePlan }, { record: Goal }], TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangePlan, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
    { record: PeopleProgram, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ChangePlanAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
