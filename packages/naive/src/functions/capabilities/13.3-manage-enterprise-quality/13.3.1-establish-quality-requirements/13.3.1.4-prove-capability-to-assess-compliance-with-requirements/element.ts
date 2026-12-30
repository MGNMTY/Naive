import { E13_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityPlan } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";

// APQC PCF 8.0, element 17480, name: "Prove capability to assess compliance with requirements"
// APQC PCF 8.0, element 17480, definition: "Demonstrating the ability and capability to confirm and fulfill the quality requirements in front of customers, managers, employees, board members, associations, regulatory bodies, and creditors. Leverage tools and techniques such as process behavior or control charts, statistical process control, measurement system analysis, gage calibration management, and process capability analysis."
// Ours, printed from the slots below, name: "Prove the capability for telling whether a quality requirement is met"
// Ours, printed from the slots below, definition: "Prove the capability for telling whether a quality requirement is met, so that the business can do what telling whether a quality requirement is met asks of it when it is needed. What it lets the business do is stated by the quality plan record. How well it can do it today is stated by the quality plan record. How well it needs to is stated by the requirement record and the obligation record. It rests on the metric record, the skill record and the quality plan record. What the shortfall costs is stated by nothing, because no record says what it costs when a requirement cannot be checked. Who answers for it is stated by the quality plan record. It starts when the quality characteristic record is written. It reads the quality characteristic, quality plan, metric, requirement and obligation records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the metric, metric reading and request records."
export const e13_3_1_4: Element = {
  id: "13.3.1.4", level: 4, parent: E13_3_1,
  pcf_id: 17480,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("prove", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: QualityPlan, words: "telling whether a quality requirement is met" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    level: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    needed: proposed([{ record: Requirement }, { record: Obligation }], TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Metric }, { record: Skill }, { record: QualityPlan }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what it costs when a requirement cannot be checked" }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Metric, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
