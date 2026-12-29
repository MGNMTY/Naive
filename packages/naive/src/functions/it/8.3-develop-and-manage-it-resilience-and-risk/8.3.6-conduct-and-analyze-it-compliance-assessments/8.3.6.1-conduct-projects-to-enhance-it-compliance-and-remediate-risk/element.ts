import { E8_3_6, E8_3_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CorrectiveActionRequest, ItAgent, ItComplianceStatus } from "../../../../shared/owed.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20744, name: "Conduct projects to enhance IT compliance and remediate risk"
// APQC PCF 8.0, element 20744, definition: "Conducting projects in order to enhance set standards, established guidelines, and risk preventive measures for IT risk and resilience."
// Ours, printed from the slots below, name: "Carry out the project for putting a weak IT safeguard right"
// Ours, printed from the slots below, definition: "Carry out the project for putting a weak IT safeguard right, so that putting a weak IT safeguard right is finished once, on time, for what was agreed. What it makes is stated by a corrective action request that activity 8.3.6.1 raises. What is in it and out of it is stated by the corrective action record. When it starts and ends is stated by the corrective action record. The money and hours it may use are stated by nothing, because a corrective action names no money and no hours. Who works on it is stated by the corrective action record. What could stop it is stated by the risk record. The result is accepted only by the corrective action record. It starts when a control test falls due or an auditor asks. It reads the it compliance status, control, control test, corrective action, audit finding and obligation records. The IT agent performs it. It writes the project and request records. It raises a corrective action request."
export const e8_3_6_1: Element = {
  id: "8.3.6.1", level: 4, parent: E8_3_6,
  pcf_id: 20744,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: CorrectiveAction, words: "putting a weak IT safeguard right" }, {
    result: proposed({ request: CorrectiveActionRequest, raised_by: E8_3_6_1 }, TEMPLATE_DRAFT),
    scope: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    dates: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a corrective action names no money and no hours" }, TEMPLATE_DRAFT),
    people: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItComplianceStatus, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: CorrectiveAction, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enhance IT compliance and remediate risk", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
