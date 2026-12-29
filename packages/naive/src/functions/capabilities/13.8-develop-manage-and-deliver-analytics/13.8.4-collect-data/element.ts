import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8, E13_8_3, E13_8_4, E13_8_5, E13_8_6 } from "../../handles.ts";
import { E9_3_4 } from "../../../finance/handles.ts";
import { E7_2_5, E7_7_8 } from "../../../human-capital/handles.ts";
import { E3_1_1, E3_1_2, E3_2_5, E3_2_7, E3_4_1 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InformationTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../products/handles.ts";
import { AnalysisDataSetComputation, AnalyticsScopeSet, CapabilitiesAgent, ConsentLimitsControl } from "../../../shared/owed.ts";
import { E1_2_7, E1_2_8 } from "../../../strategy/handles.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DataSet } from "../../../../records/types/data-set.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20961, name: "Collect data"
// APQC PCF 8.0, element 20961, definition: "Gathering and harvesting structured and unstructured data from disparate sources. Clean and pre-process data. Remove duplicates. Convert to a uniform format to make records comparable."
// Ours, printed from the slots below, name: "Collect the information about the question being studied"
// Ours, printed from the slots below, definition: "Collect the information about the question being studied, so that anyone who may see it can rely on what is on record about the question being studied. What it says is stated by analysis data set, which process 13.8.4 computes. Where it comes from is stated by the connection record and the venture data model record. What it is used for is stated by the bet record and the project record. That it is right is shown by nothing, because the data is not checked until it is cleaned. Who may see and change it is stated by the connection record. How long it is kept is stated by nothing, because nothing written says when the collected data is deleted. It starts when the scope of the analytics project is set. It reads the project, connection and venture data model records. It is held to the consent rule record. The capabilities agent performs it. It writes the data set and request records."
export const e13_8_4: Element = {
  id: "13.8.4", level: 3, parent: E13_8,
  pcf_id: 20961,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: DataSet, words: "the question being studied" }, {
    holds: proposed({ computed: AnalysisDataSetComputation, from: E13_8_4 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Connection }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: Bet }, { record: Project }], TEMPLATE_DRAFT),
    correct: proposed({ none: "the data is not checked until it is cleaned" }, TEMPLATE_DRAFT),
    access: proposed({ record: Connection }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "nothing written says when the collected data is deleted" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DataSet, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Connection, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ConsentLimitsControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalyticsScopeSet }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make records comparable", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E3_1_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_4_1,"kind":"input"},{"to":E7_2_5,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E2_1_4,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E3_2_7,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
