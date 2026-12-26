import { E10_4_11 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, HazardousWasteAndTransportRulesControl } from "../../../../shared/owed.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { WasteStream } from "../../../../../records/types/waste-stream.record.ts";

// APQC PCF 8.0, element 12182, name: "Maintain hazardous material handling and disposal"
// APQC PCF 8.0, element 12182, definition: "Planning, overseeing, and tracking hazardous material handling and disposal."
// Ours, printed from the slots below, name: "Keep the controls on storing, handling and disposing of hazardous materials"
// Ours, printed from the slots below, definition: "Keep the controls on storing, handling and disposing of hazardous materials, so that a mistake or a fraud in storing, handling and disposing of hazardous materials is stopped, or seen soon after. The risk it holds down is stated by the hazardous substance record and the risk record. What it checks or limits is stated by the hazardous substance record. It is performed by nothing, because no record names who checks the store against the safety sheet. When it runs is stated by nothing, because no record says how often the store is checked against the safety sheet. That it ran is shown by the hazardous substance record. What follows when it fails is stated by nothing, because the entry shows a missing safeguard, and no record says what follows. It starts when a hazardous material arrives, a safety data sheet is revised, a rule for hazardous materials changes or a hazardous material is due to leave. It reads the hazardous substance, obligation and risk records. It is held to the hazardous waste and transport rules record. The assets agent performs it. It writes the hazardous substance and waste stream records."
export const e10_4_11_3: Element = {
  id: "10.4.11.3", level: 4, parent: E10_4_11,
  pcf_id: 12182,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: HazardousSubstance, words: "storing, handling and disposing of hazardous materials" }, {
    risk: proposed([{ record: HazardousSubstance }, { record: Risk }], TEMPLATE_DRAFT),
    check: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who checks the store against the safety sheet" }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says how often the store is checked against the safety sheet" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: HazardousSubstance }, TEMPLATE_DRAFT),
    failed: proposed({ none: "the entry shows a missing safeguard, and no record says what follows" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: HazardousSubstance, type: "stored", place: "inside" },
    { record: WasteStream, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
