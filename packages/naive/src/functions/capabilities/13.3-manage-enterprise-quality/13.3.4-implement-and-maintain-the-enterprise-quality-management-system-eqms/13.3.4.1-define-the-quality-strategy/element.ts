import { E13_3_4, E13_3_4_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EqmsAssessmentComputation, QualityPlan } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";

// APQC PCF 8.0, element 17499, name: "Define the quality strategy"
// APQC PCF 8.0, element 17499, definition: "Outlining the strategy for managing enterprise quality. Define and formalize quality techniques and standards. Assign responsibilities for achieving the required quality levels. Standardize the quality maintenance procedure, tools and techniques, recording and reporting, the timing of quality maintenance activities, and the roles and responsibilities for the quality management team."
// Ours, printed from the slots below, name: "Set the strategy for quality"
// Ours, printed from the slots below, definition: "Set the strategy for quality, so that the separate choices about quality pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by nothing, because no record names the main problem that keeps quality from being better. The approach chosen is stated by the quality plan record. What it chooses not to do is stated by the values record. Why it should work is stated by nothing, because no record says why the chosen way to quality should work. Whether it works is seen from eqms assessment, which activity 13.3.4.5 computes. It is settled, and changed, only by the decision rights record. It starts when the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the quality characteristic, quality plan and goal records. It is held to the values record. The capabilities agent performs it. It writes the decision record, process and request records."
export const e13_3_4_1: Element = {
  id: "13.3.4.1", level: 4, parent: E13_3_4,
  pcf_id: 17499,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: QualityPlan, words: "quality" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record names the main problem that keeps quality from being better" }, TEMPLATE_DRAFT),
    approach: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Values }, TEMPLATE_DRAFT),
    grounds: proposed({ none: "no record says why the chosen way to quality should work" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Values, source: E13_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
