import { E6_3_4_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerServiceAgent, ServiceQuality, ServiceQualityComputation, ServiceScheduleDocument } from "../../../../../shared/owed.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10335, name: "Identify incomplete service orders and service failures"
// APQC PCF 8.0, element 10335, definition: "Determining orders which have not been completed or delivered. Identify the service orders that are partially or entirely incomplete, as well as the orders that have not been delivered to the customer. Use techniques such as project trackers to recognize the progress of the service orders."
// Ours, printed from the slots below, name: "Identify each issue with service that failed or was never finished"
// Ours, printed from the slots below, definition: "Identify each issue with service that failed or was never finished, so that what has gone wrong with service that failed or was never finished is put right, and does not come back. What went wrong is stated by the support case record and the service schedule record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record. What puts it right is stated by the support policy record. Who answers for it is stated by the service schedule record. That it is over is shown by the support case record. It starts when the support case record is written. It reads the support case record. It is held to the support policy and decision rights records. The customer service agent performs it. It computes service quality."
export const e6_3_4_4_2: Element = {
  id: "6.3.4.4.2", level: 5, parent: E6_3_4_4,
  pcf_id: 10335,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "service that failed or was never finished" }, {
    what: proposed([{ record: SupportCase }, { record: ServiceScheduleDocument }], TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceScheduleDocument }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceQuality, type: "computed", place: "inside", by: ServiceQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
