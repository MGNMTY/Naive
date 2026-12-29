import { E13_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityPlan } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 17474, name: "Define preventive quality activities"
// APQC PCF 8.0, element 17474, definition: "Identifying gaps in customer requirements and determining whether the gap will be mitigated through preventive Quality activities or deemed as acceptable risk. The goal of any preventive quality activities is to create provisions to prevent, control, or reduce the risk of not meeting the CtQCs. In addition, any standard methodology that will be used to design or conduct preventive Quality activities are defined and documented."
// Ours, printed from the slots below, name: "Prevent each risk to good quality"
// Ours, printed from the slots below, definition: "Prevent each risk to good quality, so that what could harm good quality is answered before it happens. What could happen is stated by the quality plan record. What would cause it is stated by the support case record and the bug record. Its likelihood is stated by nothing, because no record says how likely it is that a quality requirement will be missed. What it would do is stated by the support case record and the bug record. What is done about it is stated by the quality plan record. Who answers for it is stated by the quality plan record. When it is looked at again is stated by nothing, because no record says when the ways to prevent poor quality are looked at again. It starts when the quality characteristic record is written. It reads the quality characteristic, quality plan, requirement, support case and bug records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the process, metric and request records."
export const e13_3_1_2: Element = {
  id: "13.3.1.2", level: 4, parent: E13_3_1,
  pcf_id: 17474,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("prevent", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: QualityPlan, words: "good quality" }, {
    event: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    source: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    likelihood: proposed({ none: "no record says how likely it is that a quality requirement will be missed" }, TEMPLATE_DRAFT),
    effect: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    answer: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when the ways to prevent poor quality are looked at again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Process, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create provisions to prevent , control , or reduce the risk of not meeting the CtQCs", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
