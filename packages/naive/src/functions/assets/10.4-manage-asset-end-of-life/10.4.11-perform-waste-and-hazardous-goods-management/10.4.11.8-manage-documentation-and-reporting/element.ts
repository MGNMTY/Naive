import { E10_4_11 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetReturnDocument, AssetsAgent, AuditPackDocument, HazardousWasteAndTransportRulesControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { WasteManifest } from "../../../../../records/types/waste-manifest.record.ts";

// APQC PCF 8.0, element 12187, name: "Manage documentation and reporting"
// APQC PCF 8.0, element 12187, definition: "Documenting and reporting disposition, disposal, and reprocessing activities."
// Ours, printed from the slots below, name: "Keep the information about each load of hazardous waste that has left"
// Ours, printed from the slots below, definition: "Keep the information about each load of hazardous waste that has left, so that anyone who may see it can rely on what is on record about each load of hazardous waste that has left. What it says is stated by the waste manifest record. Where it comes from is stated by the waste manifest record. What it is used for is stated by the asset return record and the hazardous material audit pack record. That it is right is shown by the waste manifest record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because the manifest says its proofs are asked for years later, and not for how many years. It starts when a hazardous material arrives, a safety data sheet is revised, a rule for hazardous materials changes or a hazardous material is due to leave. It reads the waste manifest record. It is held to the hazardous waste and transport rules record. The assets agent performs it. It writes the waste manifest record."
export const e10_4_11_8: Element = {
  id: "10.4.11.8", level: 4, parent: E10_4_11,
  pcf_id: 12187,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: WasteManifest, words: "each load of hazardous waste that has left" }, {
    holds: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    source: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: AssetReturnDocument }, { record: AuditPackDocument }], TEMPLATE_DRAFT),
    correct: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "the manifest says its proofs are asked for years later, and not for how many years" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WasteManifest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: WasteManifest, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
