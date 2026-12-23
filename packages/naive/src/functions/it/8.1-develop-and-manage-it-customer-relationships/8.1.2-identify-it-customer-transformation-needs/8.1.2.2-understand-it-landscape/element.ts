import { E8_1_2, E8_1_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision, ItLandscape, ItLandscapeComputation, ItVisionDecision } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 20614, name: "Understand IT landscape"
// APQC PCF 8.0, element 20614, definition: "Understanding the complete logical structure and working of the organization's IT landscape. Assess the configuration of hardware and software (IT Assets) across the organization that supports overall business operations."
// Ours, printed from the slots below, name: "Bring together the information about the systems the business runs today"
// Ours, printed from the slots below, definition: "Bring together the information about the systems the business runs today, so that anyone who may see it can rely on what is on record about the systems the business runs today. What it says is stated by it landscape, which activity 8.1.2.2 computes. Where it comes from is stated by the connection record and the configuration item record. What it is used for is stated by the IT vision decision and the IT business case decision. That it is right is shown by the connection record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because the list is worked out again on each read and is not kept. It starts when a goal changes, a product changes or the venture phase moves. It reads the connection and configuration item records. It is held to the venture phase and decision rights records. The IT agent performs it. It computes it landscape."
export const e8_1_2_2: Element = {
  id: "8.1.2.2", level: 4, parent: E8_1_2,
  pcf_id: 20614,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("bring together", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ConfigurationItem, words: "the systems the business runs today" }, {
    holds: proposed({ computed: ItLandscapeComputation, from: E8_1_2_2 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    used_for: proposed([{ decision: ItVisionDecision }, { decision: ItBusinessCaseDecision }], TEMPLATE_DRAFT),
    correct: proposed({ record: Connection }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "the list is worked out again on each read and is not kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItLandscape, type: "computed", place: "inside", by: ItLandscapeComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
