import { E13_4_3, E13_4_3_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeAdoptionComputation, ChangePlan, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";

// APQC PCF 8.0, element 11160, name: "Create commitment for improvement/change"
// APQC PCF 8.0, element 11160, definition: "Kindling an organization wide commitment for effectuating the change. Effectively communicate the advantages of the desired change. Personalize the pitch for change."
// Ours, printed from the slots below, name: "Win the agreement on going ahead with a change"
// Ours, printed from the slots below, definition: "Win the agreement on going ahead with a change, so that each side knows what it promised about going ahead with a change, and can hold the other to it. Who is bound is stated by the change plan record. What each side must do is stated by the change plan record. It binds the business only once signed by the change plan record and the decision rights record. When it starts and ends is stated by nothing, because no record says until when a commitment to a change holds. Whether it is kept is seen from change adoption, which activity 13.4.3.4 computes. What follows when it is not kept is stated by nothing, because no record says what follows when someone goes back on a commitment to a change. It starts when the design in the change plan is accepted. It reads the organizational change and change plan records. It is held to the decision rights record. The founder performs it. It writes the project stakeholder register record."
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
  outputs: [
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: OrganizationalChange, place: "inside" }, { record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_4_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
