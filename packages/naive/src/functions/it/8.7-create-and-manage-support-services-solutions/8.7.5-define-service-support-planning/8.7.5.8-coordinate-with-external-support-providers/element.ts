import { E8_7_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SupplierPerformanceComputation } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 20902, name: "Coordinate with external support providers"
// APQC PCF 8.0, element 20902, definition: "Developing a strategy that will make use of multiple resources to coordinate with external support providers in order to make the support services work more smoother."
// Ours, printed from the slots below, name: "Keep up the relationship with outside firms that give IT support"
// Ours, printed from the slots below, definition: "Keep up the relationship with outside firms that give IT support, so that outside firms that give IT support and the business both keep getting what they stay for. The other side is stated by the supplier record and the party record. What the business gets from it is stated by the supplier record and the contract record. What the business owes them is stated by the contract record. Who speaks to them, and how often, is stated by nothing, because no record says who speaks to an outside support firm or how often. What has passed between them is stated by the incident record and the interaction record. How it stands now is seen from supplier performance, which activity 4.2.5.2 computes. It starts when a period ends or a support case could have run long since the last run. It reads the supplier and incident records. The founder performs it. It writes the incident record."
export const e8_7_5_8: Element = {
  id: "8.7.5.8", level: 4, parent: E8_7_5,
  pcf_id: 20902,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Supplier, words: "outside firms that give IT support" }, {
    party: proposed([{ record: Supplier }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed([{ record: Supplier }, { record: Contract }], TEMPLATE_DRAFT),
    owed: proposed({ record: Contract }, TEMPLATE_DRAFT),
    contact: proposed({ none: "no record says who speaks to an outside support firm or how often" }, TEMPLATE_DRAFT),
    history: proposed([{ record: Incident }, { record: Interaction }], TEMPLATE_DRAFT),
    health: proposed({ computed: SupplierPerformanceComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
