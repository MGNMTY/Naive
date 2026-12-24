import { E8_3_6, E8_3_6_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItComplianceStatus, ItComplianceStatusComputation, RiskReportingDecision } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 20746, name: "Perform IT compliance reporting"
// APQC PCF 8.0, element 20746, definition: "Execute IT compliance reporting in order to review processes, standards, regulations, and laws are followed as laid out by the regulatory bodies."
// Ours, printed from the slots below, name: "Write the report on IT compliance with law and policy"
// Ours, printed from the slots below, definition: "Write the report on IT compliance with law and policy, so that its readers know how IT compliance with law and policy stands, and can trust the figures without asking again. Who reads it is stated by the risk reporting decision. What they decide with it is stated by the corrective action record. The period it covers is stated by nothing, because the status is worked out afresh when it is read, and covers no set period. What it says is stated by it compliance status, which activity 8.3.6.3 computes. Its figures come from the control record, the control test record and the change request record. When it is due is stated by the risk reporting decision. Who stands behind it is stated by the risk reporting decision. It starts when a control test falls due or an auditor asks. It reads the obligation, control, control test, connection, permission and change request records. The IT agent performs it. It computes it compliance status."
export const e8_3_6_3: Element = {
  id: "8.3.6.3", level: 4, parent: E8_3_6,
  pcf_id: 20746,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Obligation, words: "IT compliance with law and policy" }, {
    readers: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    decides: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    period: proposed({ none: "the status is worked out afresh when it is read, and covers no set period" }, TEMPLATE_DRAFT),
    content: proposed({ computed: ItComplianceStatusComputation, from: E8_3_6_3 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Control }, { record: ControlTest }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    due: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    signed_by: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItComplianceStatus, type: "computed", place: "inside", by: ItComplianceStatusComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
