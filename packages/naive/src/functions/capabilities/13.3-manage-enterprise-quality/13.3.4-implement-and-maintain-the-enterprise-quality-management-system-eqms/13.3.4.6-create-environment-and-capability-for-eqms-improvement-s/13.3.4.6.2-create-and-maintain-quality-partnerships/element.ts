import { E13_3_4_6, E13_3_4_6_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityPlan, QualitySupportRequest } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { Partner } from "../../../../../../records/types/partner.record.ts";
import { PerformanceAssessment } from "../../../../../../records/types/performance-assessment.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 17506, name: "Create and maintain quality partnerships"
// APQC PCF 8.0, element 17506, definition: "Establishing and maintaining partnerships with third-party sources to achieve quality excellence. Source and evaluate third-party sources both public and private to ensure that the most effective and efficient partnerships are formed."
// Ours, printed from the slots below, name: "Build the relationship with outside partners who help raise quality"
// Ours, printed from the slots below, definition: "Build the relationship with outside partners who help raise quality, so that outside partners who help raise quality and the business both keep getting what they stay for. The other side is stated by the relationship record and the partner record. What the business gets from it is stated by the partner record and a quality support request that task 13.3.4.6.2 raises. What the business owes them is stated by the partner record. Who speaks to them, and how often, is stated by the partner record. What has passed between them is stated by the relationship record. How it stands now is seen from nothing, because no record says how a quality partnership stands today. It starts when the metric reading record is written or the performance assessment record is written. It reads the quality characteristic, quality plan and performance assessment records. It is held to the decision rights record. The capabilities agent performs it. It raises a quality support request."
export const e13_3_4_6_2: Element = {
  id: "13.3.4.6.2", level: 5, parent: E13_3_4_6,
  pcf_id: 17506,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "outside partners who help raise quality" }, {
    party: proposed([{ record: Relationship }, { record: Partner }], TEMPLATE_DRAFT),
    gives: proposed([{ record: Partner }, { request: QualitySupportRequest, raised_by: E13_3_4_6_2 }], TEMPLATE_DRAFT),
    owed: proposed({ record: Partner }, TEMPLATE_DRAFT),
    contact: proposed({ record: Partner }, TEMPLATE_DRAFT),
    history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    health: proposed({ none: "no record says how a quality partnership stands today" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualitySupportRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: PerformanceAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve quality excellence", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
