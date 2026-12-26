import { E8_1_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItServiceCatalogDocument } from "../../../../shared/owed.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20635, name: "Maintain IT services catalog"
// APQC PCF 8.0, element 20635, definition: "Maintain information about IT deliverables, prices, contact points, and processes for requesting a service."
// Ours, printed from the slots below, name: "Keep up the information about every IT service on offer"
// Ours, printed from the slots below, definition: "Keep up the information about every IT service on offer, so that anyone who may see it can rely on what is on record about every IT service on offer. What it says is stated by the service record. Where it comes from is stated by the service record and the it service level record. What it is used for is stated by the IT service catalog record. That it is right is shown by nothing, because no record says when a service was last checked against what is really offered. Who may see and change it is stated by the permission record. How long it is kept is stated by the service record. It starts when the it service level record is written. It reads the service and it service level records. It is held to the decision rights record. The IT agent performs it. It writes the service record."
export const e8_1_5_3: Element = {
  id: "8.1.5.3", level: 4, parent: E8_1_5,
  pcf_id: 20635,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Service, words: "every IT service on offer" }, {
    holds: proposed({ record: Service }, TEMPLATE_DRAFT),
    source: proposed([{ record: Service }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    used_for: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says when a service was last checked against what is really offered" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
