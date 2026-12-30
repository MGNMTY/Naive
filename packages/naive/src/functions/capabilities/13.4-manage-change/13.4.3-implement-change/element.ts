import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4, E13_4_3_2, E13_4_3_4 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangeAdoption, ChangeAdoptionComputation, ChangePlan, ChangeReportDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ChangeDesignAccepted = owed("change-design-accepted", "trigger", "an event with no module yet", "the design in the change plan is accepted");

// APQC PCF 8.0, element 11136, name: "Implement change"
// APQC PCF 8.0, element 11136, definition: "Effectuating the change within the desired impact areas of the organization. Ensure adequate commitment from all corners of the organization for the desired change. Create support structures. Refashion all processes deemed necessary. Observe the progress."
// Ours, printed from the slots below, name: "Carry out each change to work that a change plan covers"
// Ours, printed from the slots below, definition: "Carry out each change to work that a change plan covers, so that work that a change plan covers is altered on purpose, and what depended on the old way still works. What is altered is stated by the change plan record and the request record that activity 13.4.3.2 writes. Why it is made is stated by the change plan record. Whom and what it touches is stated by the change plan record and the project stakeholder register record. What could go wrong is stated by the risk record and the change plan record. How it is undone is stated by nothing, because the change plan holds no way back to the old way of working. It is approved only by the decision rights record. That it took hold is shown by change adoption, which activity 13.4.3.4 computes. It starts when the design in the change plan is accepted. It reads the organizational change, change plan, metric reading, process and connection records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan, request, organizational change, project stakeholder register, process, metric, decision record, project, metric reading and postmortem records. It computes change adoption. It compiles change report."
export const e13_4_3: Element = {
  id: "13.4.3", level: 3, parent: E13_4,
  pcf_id: 11136,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangePlan, words: "work that a change plan covers" }, {
    from_to: proposed([{ record: ChangePlan }, { record: Request, writer: E13_4_3_2 }], TEMPLATE_DRAFT),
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
    { record: Request, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Postmortem, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "computed", "compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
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
