// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_7_3, E13_8, E13_8_3, E13_8_4, E13_8_5, E13_8_6 } from "./handles.ts";
import { E6_4_2, E6_5_1, E6_5_2, E6_5_3 } from "../../customer-service/pcf/handles.ts";
import { E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { E8_3_6 } from "../../it/pcf/handles.ts";
import { E3_1_1, E3_1_2, E3_2_5, E3_4_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E11_3_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_2_2 } from "../../strategy/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { InformationTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AnalysisDataSetComputation = owed("analysis-data-set", "computation", "a computation with no module yet");
const PreparedDataSetComputation = owed("prepared-data-set", "computation", "a computation with no module yet");
const AnalysisDataSet = owed("analysis-data-set", "record-type", "a derived record type with no module yet");
const PreparedDataSet = owed("prepared-data-set", "record-type", "a derived record type with no module yet");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnalysisDataSetCollected = owed("analysis-data-set-collected", "trigger", "an event with no module yet", "the data set is collected");

// APQC PCF 8.0, element 21461, name: "Prepare data"
// APQC PCF 8.0, element 21461, definition: "Creation and validation of data in order to initiate the process of analysis."
// Ours, printed from the slots below, name: "Clean the information about the question being studied, source by source"
// Ours, printed from the slots below, definition: "Clean the information about the question being studied, source by source, so that anyone who may see it can rely on what is on record about the question being studied, source by source. What it says is stated by prepared data set, which process 13.8.5 computes. Where it comes from is stated by analysis data set, which process 13.8.4 computes. What it is used for is stated by the bet record. That it is right is shown by prepared data set, which process 13.8.5 computes. Who may see and change it is stated by the connection record. How long it is kept is stated by nothing, because nothing written says when the cleaned data is deleted. It starts when the data set is collected. It reads the analysis data set record. The capabilities agent performs it. It computes prepared data set."
export const e13_8_5: Element = {
  id: "13.8.5", level: 3, parent: E13_8,
  pcf_id: 21461,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("clean", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: PreparedDataSet, words: "the question being studied, source by source" }, {
    holds: proposed({ computed: PreparedDataSetComputation, from: E13_8_5 }, TEMPLATE_DRAFT),
    source: proposed({ computed: AnalysisDataSetComputation, from: E13_8_4 }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Bet }, TEMPLATE_DRAFT),
    correct: proposed({ computed: PreparedDataSetComputation, from: E13_8_5 }, TEMPLATE_DRAFT),
    access: proposed({ record: Connection }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "nothing written says when the cleaned data is deleted" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PreparedDataSet, type: "computed", place: "inside", by: PreparedDataSetComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([{ record: AnalysisDataSet, place: "inside" }], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalysisDataSetCollected }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("initiate the process of analysis", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E3_1_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_4_1,"kind":"input"},{"to":E6_4_2,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E8_3_6,"kind":"input"},{"to":E11_3_5,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E6_5_1,"kind":"input"},{"to":E6_5_2,"kind":"input"},{"to":E6_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
