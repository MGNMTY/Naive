import { E10_4_11, E10_4_11_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DispositionDue, DispositionDueComputation, DispositionRouteDecision, Founder, HazardousWasteAndTransportRulesControl } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { WasteManifest } from "../../../../../records/types/waste-manifest.record.ts";
import { WasteStream } from "../../../../../records/types/waste-stream.record.ts";

// APQC PCF 8.0, element 12185, name: "Determine disposition and associated processing"
// APQC PCF 8.0, element 12185, definition: "Evaluating hazardous materials and waste for appropriate disposition. Apply requirements and initiate disposition activities."
// Ours, printed from the slots below, name: "Make the decision about how each hazardous material is disposed of"
// Ours, printed from the slots below, definition: "Make the decision about how each hazardous material is disposed of, so that the choice about how each hazardous material is disposed of is made once, by the one who may make it, for reasons that can be read later. The question is stated by disposition due, which activity 10.4.11.5 computes. What could be chosen is stated by the supplier record and the hazardous substance record. The options are judged by the obligation record. What is known about each option is stated by the hazardous substance record and the supplier record. Who may decide is stated by the decision rights record. What follows from it is stated by the waste manifest record. It starts when the disposition due record is written or the hazardous substance record is written. It reads the disposition due, hazardous substance and supplier records. It is held to the hazardous waste and transport rules and decision rights records. The founder performs it. It writes the waste stream and decision record records. It records the disposition route decision."
export const e10_4_11_6: Element = {
  id: "10.4.11.6", level: 4, parent: E10_4_11,
  pcf_id: 12185,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: HazardousSubstance, words: "how each hazardous material is disposed of" }, {
    question: proposed({ computed: DispositionDueComputation, from: E10_4_11_5 }, TEMPLATE_DRAFT),
    options: proposed([{ record: Supplier }, { record: HazardousSubstance }], TEMPLATE_DRAFT),
    criteria: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: HazardousSubstance }, { record: Supplier }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: WasteManifest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DispositionRouteDecision, type: "stored", place: "inside" },
    { record: WasteStream, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DispositionDue, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 },
    { ref: DecisionRights, source: E10_4_11 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
