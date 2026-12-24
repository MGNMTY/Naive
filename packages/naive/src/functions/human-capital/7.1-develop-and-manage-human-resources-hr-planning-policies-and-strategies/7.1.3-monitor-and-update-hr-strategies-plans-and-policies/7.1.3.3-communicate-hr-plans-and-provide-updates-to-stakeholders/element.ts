import { E7_1_3, E7_1_3_1, E7_1_3_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, HrObjectiveRealization, HrObjectiveRealizationComputation, SendHrUpdateRequest } from "../../../../shared/owed.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10436, name: "Communicate HR plans and provide updates to stakeholders"
// APQC PCF 8.0, element 10436, definition: "Conveying the plans for HR function to stakeholders. Ensure that the HR plans and strategy are effectively communicated to the people who can affect or be affected by the organization's actions, objectives, and policies such as the creditors, shareholders, employees, and suppliers. Provide regular updates to these stakeholders to ensure effective communication."
// Ours, printed from the slots below, name: "Send the communication about progress on the HR plans"
// Ours, printed from the slots below, definition: "Send the communication about progress on the HR plans, so that the people progress on the HR plans matters to know what they need to know, in time to use it. Whom it is for is stated by nothing, because no record lists who must hear about the HR plans. What it says is stated by the team plan record and hr objective realization, which activity 7.1.3.1 computes. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by a request to send HR update that activity 7.1.3.3 raises. What it changed is seen from nothing, because no reading says whether those told about the HR plans understood them. It goes out only once approved by the publication policy record. It starts when the hr objective realization record is written. It reads the team plan and hr objective realization records. It is held to the decision rights record. The founder performs it. It raises a request to send HR update."
export const e7_1_3_3: Element = {
  id: "7.1.3.3", level: 4, parent: E7_1_3,
  pcf_id: 10436,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: TeamPlan, words: "progress on the HR plans" }, {
    audience: proposed({ none: "no record lists who must hear about the HR plans" }, TEMPLATE_DRAFT),
    message: proposed([{ record: TeamPlan }, { computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ request: SendHrUpdateRequest, raised_by: E7_1_3_3 }, TEMPLATE_DRAFT),
    effect: proposed({ none: "no reading says whether those told about the HR plans understood them" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SendHrUpdateRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: HrObjectiveRealization, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure effective communication", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
