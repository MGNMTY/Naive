import { E8_3_6, E8_3_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItComplianceStatus, ItComplianceStatusComputation } from "../../../../shared/owed.ts";
import { Audit } from "../../../../../records/types/audit.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20748, name: "Support external audits and reports"
// APQC PCF 8.0, element 20748, definition: "Supporting audits and reports through external resources. This process requires the organization to follow all the regulations set forth by external auditors."
// Ours, printed from the slots below, name: "Gather the information about company systems that an outside auditor asks for"
// Ours, printed from the slots below, definition: "Gather the information about company systems that an outside auditor asks for, so that anyone who may see it can rely on what is on record about company systems that an outside auditor asks for. What it says is stated by it compliance status, which activity 8.3.6.5 computes. Where it comes from is stated by the control record and the control test record. What it is used for is stated by the audit record. That it is right is shown by the control test record. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a control test falls due or an auditor asks. It reads the audit, obligation, control and control test records. The IT agent performs it. It computes it compliance status."
export const e8_3_6_5: Element = {
  id: "8.3.6.5", level: 4, parent: E8_3_6,
  pcf_id: 20748,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Audit, words: "company systems that an outside auditor asks for" }, {
    holds: proposed({ computed: ItComplianceStatusComputation, from: E8_3_6_5 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Control }, { record: ControlTest }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Audit }, TEMPLATE_DRAFT),
    correct: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItComplianceStatus, type: "computed", place: "inside", by: ItComplianceStatusComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Audit, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
