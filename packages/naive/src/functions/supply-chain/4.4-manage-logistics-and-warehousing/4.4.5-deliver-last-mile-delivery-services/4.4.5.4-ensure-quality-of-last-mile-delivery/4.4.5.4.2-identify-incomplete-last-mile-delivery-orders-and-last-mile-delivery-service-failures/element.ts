import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { LastMileQuality, LastMileQualityComputation, SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_5_4, E4_4_5_4_2 } from "../../../../handles.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 21631, name: "Identify incomplete last mile delivery orders and last mile delivery service failures"
// APQC PCF 8.0, element 21631, definition: "Determining orders which have not been completed or delivered. Identify the service orders that are partially or entirely incomplete, as well as the orders that have not been delivered to the customer. Use techniques such as project trackers to recognize the progress of the service orders."
// Ours, printed from the slots below, name: "Find each issue with a door delivery that failed or was left unfinished"
// Ours, printed from the slots below, definition: "Find each issue with a door delivery that failed or was left unfinished, so that what has gone wrong with a door delivery that failed or was left unfinished is put right, and does not come back. What went wrong is stated by the shipment record and last mile quality, which task 4.4.5.4.2 computes. Whom it harms, and how badly, is stated by the shipment record and the support case record. Why it happened is stated by the support case record. What puts it right is stated by the support case record. Who answers for it is stated by nothing, because no record says who answers for a door delivery that failed. That it is over is shown by the support case record. It starts when the shipment record is written. It reads the shipment and support case records. It is held to the function switch record. The supply chain agent performs it. It computes last mile quality."
export const e4_4_5_4_2: Element = {
  id: "4.4.5.4.2", level: 5, parent: E4_4_5_4,
  pcf_id: 21631,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Shipment, words: "a door delivery that failed or was left unfinished" }, {
    what: proposed([{ record: Shipment }, { computed: LastMileQualityComputation, from: E4_4_5_4_2 }], TEMPLATE_DRAFT),
    harmed: proposed([{ record: Shipment }, { record: SupportCase }], TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record says who answers for a door delivery that failed" }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LastMileQuality, type: "computed", place: "inside", by: LastMileQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
