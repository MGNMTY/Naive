import { E8_3_6, E8_3_6_3, E8_3_6_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CorrectiveActionRequest, ItAgent, ItComplianceStatus, ItComplianceStatusComputation } from "../../../../shared/owed.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";

// APQC PCF 8.0, element 20747, name: "Identify and escalate IT compliance issues and remediation requirements"
// APQC PCF 8.0, element 20747, definition: "Identify and escalate issues related to IT compliance to ensure that corrective measures are taken."
// Ours, printed from the slots below, name: "Raise each issue with an IT rule that was not kept"
// Ours, printed from the slots below, definition: "Raise each issue with an IT rule that was not kept, so that what has gone wrong with an IT rule that was not kept is put right, and does not come back. What went wrong is stated by the control test record and it compliance status, which activity 8.3.6.3 computes. Whom it harms, and how badly, is stated by the audit finding record. Why it happened is stated by the corrective action record. What puts it right is stated by a corrective action request that activity 8.3.6.4 raises. Who answers for it is stated by the corrective action record. That it is over is shown by the corrective action record. It starts when the it compliance status record is written. It reads the it compliance status, obligation, control test and control records. The IT agent performs it. It writes the request record. It raises a corrective action request."
export const e8_3_6_4: Element = {
  id: "8.3.6.4", level: 4, parent: E8_3_6,
  pcf_id: 20747,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: ControlTest, words: "an IT rule that was not kept" }, {
    what: proposed([{ record: ControlTest }, { computed: ItComplianceStatusComputation, from: E8_3_6_3 }], TEMPLATE_DRAFT),
    harmed: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    cause: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    fix: proposed({ request: CorrectiveActionRequest, raised_by: E8_3_6_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItComplianceStatus, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that corrective measures are taken", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
