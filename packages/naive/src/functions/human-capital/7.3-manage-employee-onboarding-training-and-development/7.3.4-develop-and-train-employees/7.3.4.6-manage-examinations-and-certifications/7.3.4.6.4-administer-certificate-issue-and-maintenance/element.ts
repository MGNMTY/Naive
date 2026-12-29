import { E7_3_4_6 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../../../records/types/permission.record.ts";
import { TrainingRecord } from "../../../../../../records/types/training-record.record.ts";
import { EmployeeCertificate } from "../../../../../../records/types/employee-certificate.record.ts";

// APQC PCF 8.0, element 20129, name: "Administer certificate issue and maintenance"
// APQC PCF 8.0, element 20129, definition: "Administering certificates to all candidates that have successfully met experience qualifications, and passed all tests necessary to obtain the certificate."
// Ours, printed from the slots below, name: "Issue and keep up the information about the certificates people hold"
// Ours, printed from the slots below, definition: "Issue and keep up the information about the certificates people hold, so that anyone who may see it can rely on what is on record about the certificates people hold. What it says is stated by the training record. Where it comes from is stated by the training record. What it is used for is stated by the obligation record. That it is right is shown by the training record. Who may see and change it is stated by the permission record. How long it is kept is stated by the training record. It starts when the training record record is written. It reads the training record and obligation records. The human capital agent performs it. It writes the employee certificate record."
export const e7_3_4_6_4: Element = {
  id: "7.3.4.6.4", level: 5, parent: E7_3_4_6,
  pcf_id: 20129,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("issue and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: TrainingRecord, words: "the certificates people hold" }, {
    holds: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    source: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    correct: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: EmployeeCertificate, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingRecord, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
