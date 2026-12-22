// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_4_1, E13_8, E13_8_2, E13_8_5, E13_8_6, E13_8_8, E13_8_10 } from "./handles.ts";
import { E3_1_2, E3_3_3, E3_4_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E11_3_1, E11_4_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_2_8, E1_3_1, E1_3_3 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AnalysisResultComputation = owed("analysis-result", "computation", "a computation with no module yet");
const PreparedDataSetComputation = owed("prepared-data-set", "computation", "a computation with no module yet");
const AnalysisResult = owed("analysis-result", "record-type", "a derived record type with no module yet");
const PreparedDataSet = owed("prepared-data-set", "record-type", "a derived record type with no module yet");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnalysisDataSetPrepared = owed("analysis-data-set-prepared", "trigger", "an event with no module yet", "the data set is prepared");

// APQC PCF 8.0, element 20962, name: "Analyze data"
// APQC PCF 8.0, element 20962, definition: "Conducting data analysis. Choose statistical algorithms that best reveal patterns and trends in the data. Compare with hypotheses and time series forecasts. Determine error rates and significant outliers."
// Ours, printed from the slots below, name: "Make the assessment of each claim the study tests"
// Ours, printed from the slots below, definition: "Make the assessment of each claim the study tests, so that whether each claim the study tests is good enough is known from evidence, and something is done about it. What is looked at is stated by the bet record. It is held against the bet record and the pre registration record. The evidence is stated by prepared data set, which process 13.8.5 computes. What was found is stated by analysis result, which process 13.8.6 computes. Who judges is stated by nothing, because code tests each claim and nobody is named to judge it. What is done about it is stated by the bet record. It starts when the data set is prepared. It reads the prepared data set and bet records. The capabilities agent performs it. It computes analysis result."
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
  outputs: proposed([{ record: AnalysisResult, type: "computed", place: "inside", by: AnalysisResultComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: PreparedDataSet, place: "inside" },
    { record: Bet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalysisDataSetPrepared }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E3_4_1,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E13_8_8,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
