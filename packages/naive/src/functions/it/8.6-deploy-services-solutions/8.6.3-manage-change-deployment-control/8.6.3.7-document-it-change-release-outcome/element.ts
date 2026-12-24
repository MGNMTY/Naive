import { E8_6_1_6, E8_6_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeploymentOutcomesComputation, ItAgent } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20847, name: "Document IT change/release outcome"
// APQC PCF 8.0, element 20847, definition: "Recording outcomes related to the change/release deployment."
// Ours, printed from the slots below, name: "Record the information about how an IT change went"
// Ours, printed from the slots below, definition: "Record the information about how an IT change went, so that anyone who may see it can rely on what is on record about how an IT change went. What it says is stated by the change request record. Where it comes from is stated by the software release record and the bug record. What it is used for is stated by deployment outcomes, which activity 8.6.1.6 computes. That it is right is shown by the software release record. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a change is planned. It reads the change request and bug records. It is held to the publication policy and delegation records. The IT agent performs it. It writes the change request record."
export const e8_6_3_7: Element = {
  id: "8.6.3.7", level: 4, parent: E8_6_3,
  pcf_id: 20847,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ChangeRequest, words: "how an IT change went" }, {
    holds: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    source: proposed([{ record: SoftwareRelease }, { record: Bug }], TEMPLATE_DRAFT),
    used_for: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    correct: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
