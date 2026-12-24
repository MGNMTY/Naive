import { E10_4_11, E10_4_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, DispositionRouteDecision, ShipHazardousMaterialRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 12180, name: "Maintain material safety data sheets"
// APQC PCF 8.0, element 12180, definition: "Preparing material safety sheets. Capture material safety records to properly apply handling and disposal requirements."
// Ours, printed from the slots below, name: "Keep the information about the dangers of each hazardous material"
// Ours, printed from the slots below, definition: "Keep the information about the dangers of each hazardous material, so that anyone who may see it can rely on what is on record about the dangers of each hazardous material. What it says is stated by the hazardous substance record. Where it comes from is stated by the hazardous substance record and the supplier record. What it is used for is stated by the disposition route decision and a request to ship hazardous material that process 10.4.8 raises. That it is right is shown by the hazardous substance record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because no record says how long an old safety sheet is kept. It starts when a hazardous material arrives, a safety data sheet is revised, a rule for hazardous materials changes or a hazardous material is due to leave. It reads the hazardous substance and supplier records. It is held to the hazardous waste and transport rules and decision rights records. The assets agent performs it. It writes the hazardous substance record."
export const e10_4_11_1: Element = {
  id: "10.4.11.1", level: 4, parent: E10_4_11,
  pcf_id: 12180,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: HazardousSubstance, words: "the dangers of each hazardous material" }, {
    holds: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    source: proposed([{ record: HazardousSubstance }, { record: Supplier }], TEMPLATE_DRAFT),
    used_for: proposed([{ decision: DispositionRouteDecision }, { request: ShipHazardousMaterialRequest, raised_by: E10_4_8 }], TEMPLATE_DRAFT),
    correct: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long an old safety sheet is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HazardousSubstance, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
