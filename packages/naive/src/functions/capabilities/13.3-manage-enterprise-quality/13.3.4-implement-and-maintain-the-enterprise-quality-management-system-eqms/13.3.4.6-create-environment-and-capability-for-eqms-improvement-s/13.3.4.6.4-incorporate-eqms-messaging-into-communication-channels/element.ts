import { E13_3_4_6, E13_3_4_6_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EmployeeSurvey, QualityPlan, QualitySupportRequest } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";

// APQC PCF 8.0, element 17508, name: "Incorporate EQMS messaging into communication channels"
// APQC PCF 8.0, element 17508, definition: "Assimilating all the communication related to the EQMS into the organization's already established communication channels."
// Ours, printed from the slots below, name: "Add the communication about the quality system"
// Ours, printed from the slots below, definition: "Add the communication about the quality system, so that the people the quality system matters to know what they need to know, in time to use it. Whom it is for is stated by nothing, because no record says who inside the business must hear about the quality system. What it says is stated by the quality plan record. In whose name it is sent is stated by the quality plan record. Where and when it reaches them is stated by a quality support request that task 13.3.4.6.4 raises. What it changed is seen from the employee survey record. It goes out only once approved by the decision rights record. It starts when the metric reading record is written or the performance assessment record is written. It reads the quality characteristic and quality plan records. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6_4: Element = {
  id: "13.3.4.6.4", level: 5, parent: E13_3_4_6,
  pcf_id: 17508,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("add", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: QualityPlan, words: "the quality system" }, {
    audience: proposed({ none: "no record says who inside the business must hear about the quality system" }, TEMPLATE_DRAFT),
    message: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    sender: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    channel: proposed({ request: QualitySupportRequest, raised_by: E13_3_4_6_4 }, TEMPLATE_DRAFT),
    effect: proposed({ record: EmployeeSurvey }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: QualityCharacteristic, place: "inside" }, { record: QualityPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
