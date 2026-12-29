import { E8_3_7, E8_3_7_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeControlConformance, ChangeControlConformanceComputation, ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";

// APQC PCF 8.0, element 20752, name: "Implement and enforce change control procedures"
// APQC PCF 8.0, element 20752, definition: "Implement and enforce procedures and policies in order to control changes in IT services and solutions. Manage changes in a rational and predictable manner for optimum resource utilization."
// Ours, printed from the slots below, name: "Enforce the controls on changes to running systems"
// Ours, printed from the slots below, definition: "Enforce the controls on changes to running systems, so that a mistake or a fraud in changes to running systems is stopped, or seen soon after. The risk it holds down is stated by the change request record. What it checks or limits is stated by the change request record. It is performed by the decision rights record. When it runs is stated by the software release record. That it ran is shown by change control conformance, which activity 8.3.7.3 computes. What follows when it fails is stated by the corrective action record. It starts when a release is deployed or a continuity exercise falls due. It reads the change request, software release, policy and configuration item records. The IT agent performs it. It writes the request record. It computes change control conformance."
export const e8_3_7_3: Element = {
  id: "8.3.7.3", level: 4, parent: E8_3_7,
  pcf_id: 20752,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("enforce", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: ChangeRequest, words: "changes to running systems" }, {
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    check: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    when: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ChangeControlConformanceComputation, from: E8_3_7_3 }, TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeControlConformance, type: "computed", place: "inside", by: ChangeControlConformanceComputation },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
