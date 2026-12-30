import { E13_4_1, E13_8, E13_8_10, E13_8_2, E13_8_5, E13_8_6, E13_8_8 } from "../../handles.ts";
import { E3_1_2, E3_3_3, E3_4_1 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1, E11_4_1 } from "../../../risk-and-compliance/handles.ts";
import { AnalysisResultComputation, CapabilitiesAgent, PreparedDataSetComputation } from "../../../shared/owed.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_2_8, E1_3_1, E1_3_3 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { AnalysisResult } from "../../../../records/types/analysis-result.record.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { DataSet } from "../../../../records/types/data-set.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const AnalysisDataSetPrepared = owed("analysis-data-set-prepared", "trigger", "an event with no module yet", "the data set is prepared");

// APQC PCF 8.0, element 20962, name: "Analyze data"
// APQC PCF 8.0, element 20962, definition: "Conducting data analysis. Choose statistical algorithms that best reveal patterns and trends in the data. Compare with hypotheses and time series forecasts. Determine error rates and significant outliers."
// Ours, printed from the slots below, name: "Make the assessment of each claim the study tests"
// Ours, printed from the slots below, definition: "Make the assessment of each claim the study tests, so that whether each claim the study tests is good enough is known from evidence, and something is done about it. What is looked at is stated by the bet record. It is held against the bet record and the pre registration record. The evidence is stated by prepared data set, which process 13.8.5 computes. What was found is stated by analysis result, which process 13.8.6 computes. Who judges is stated by nothing, because code tests each claim and nobody is named to judge it. What is done about it is stated by the bet record. It starts when the data set is prepared. It reads the data set and bet records. The capabilities agent performs it. It writes the analysis result, metric reading and request records."
export const e13_8_6: Element = {
  id: "13.8.6", level: 3, parent: E13_8,
  pcf_id: 20962,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: AnalysisResult, words: "each claim the study tests" }, {
    of: proposed({ record: Bet }, TEMPLATE_DRAFT),
    against: proposed([{ record: Bet }, { record: PreRegistration }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: PreparedDataSetComputation, from: E13_8_5 }, TEMPLATE_DRAFT),
    found: proposed({ computed: AnalysisResultComputation, from: E13_8_6 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code tests each claim and nobody is named to judge it" }, TEMPLATE_DRAFT),
    next: proposed({ record: Bet }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: AnalysisResult, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: DataSet, place: "inside" },
    { record: Bet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalysisDataSetPrepared }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E3_4_1,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E13_8_8,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
