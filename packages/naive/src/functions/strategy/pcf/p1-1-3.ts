// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_1, E1_1_3, E1_1_5, E1_2_2, E1_2_3, E1_2_5, E1_2_6, E1_2_7, E1_3_1, E1_3_3 } from "./handles.ts";
import { E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_2_2 } from "../../service-delivery/pcf/handles.ts";
import { E7_1_1 } from "../../human-capital/pcf/handles.ts";
import { E8_2_4 } from "../../it/pcf/handles.ts";
import { E11_4_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_4_1, E13_5_1 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS, VIEW_DRAFT, VIEW_AND_PROGRAM, PROGRAM_SLOTS } from "../../metamodel/sources.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { fromParent } from "./p1-1.ts";

// The things this process names that have no module of their own yet: each is owed, with its kind and the reason.
const ReadRecordChanged = owed("read-record-changed", "trigger", "an event with no module yet", "Finance or IT changes a record this process reads");

// APQC PCF 8.0, element 10019, name: "Assess the internal environment"
// APQC PCF 8.0, element 10019, definition: "Undertaking a review of the organization's in-house skills and resources in order to create a big-picture understanding of internal capacities. Assess the organization's capabilities in order to advance the advantageous and weed out the detrimental aspects. Identify synergic associations within the backdrop of the forces and players active in the market, and take into account all externalities."
export const e1_1_3: Element = {
  id: "1.1.3", level: 3, parent: E1_1,
  pcf_id: 10019,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for environment, so no template can be keyed to it"),
  outputs: proposed([
    { record: Constraints, type: "stored", place: "inside" },
    { record: Swot, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Connection, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: fromParent.VenturePhase, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: fromParent.StrategyLead, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: fromParent.IntakeFinished }, { kind: "event", ref: ReadRecordChanged }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("advance the advantageous", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: proposed([{"to":E1_1_5,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_5,"kind":"input"},{"to":E1_2_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E7_1_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E8_2_4,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_5_1,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 10030, name: "Analyze organizational characteristics"
// APQC PCF 8.0, element 10030, definition: "Identifying and examining key attributes that differentiate the organization in the market and those that underscore the core of its operations. Consider how the organization functions. Reflect over tangible and intangible aspects in order to spot critical correlations and the interplay between these attributes. Have senior executives conduct the analysis, with input from management and operational personnel."
export const e1_1_3_1: Element = {
  id: "1.1.3.1", level: 4, parent: E1_1_3,
  pcf_id: 10030,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for characteristic, so no template can be keyed to it"),
  outputs: proposed([{ record: Constraints, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19948, name: "Analyze internal operations"
// APQC PCF 8.0, element 19948, definition: "Identify key elements of operations and measure effectiveness of these elements within internal operations."
export const e1_1_3_2: Element = {
  id: "1.1.3.2", level: 4, parent: E1_1_3,
  pcf_id: 19948,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for operation, so no template can be keyed to it"),
  outputs: proposed([{ record: Constraints, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10031, name: "Create baselines for current processes"
// APQC PCF 8.0, element 10031, definition: "Establishing baselines that provide standards for assessing performance levels and allow for a relational benchmarking of current processes. Undertake a survey of archival performance records, conducted in conjunction by the management and the operations personnel. Take into account the organization's internal objectives, particularly for process improvement and enhancement. Understand industry best practices."
export const e1_1_3_3: Element = {
  id: "1.1.3.3", level: 4, parent: E1_1_3,
  pcf_id: 10031,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for baseline, so no template can be keyed to it"),
  outputs: proposed([{ record: Constraints, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: hole("the view names what the process reads, not what each activity reads, and its program holds no task that reads anything"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10032, name: "Analyze systems and technology"
// APQC PCF 8.0, element 10032, definition: "Analyzing the capabilities of technology and process automation systems deployed within the organization in order to direct future associated processes. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct a broad-based survey to examine various aspects associated with such systems and technologies, with the objective of identifying key facets that are of interest. Investigate the intended purpose, purpose served, utility, longevity, remaining service-life, repair or service requirements, etc."
export const e1_1_3_4: Element = {
  id: "1.1.3.4", level: 4, parent: E1_1_3,
  pcf_id: 10032,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("its name joins two objects, systems and technology, and the object slot holds one; the ontology holds no noun for system, so no template can be keyed to it"),
  outputs: hole("the view says it reads the connections and names no record it writes"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: Connection, place: "inside" }], VIEW_AND_PROGRAM),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("direct future associated processes", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10033, name: "Analyze financial health"
// APQC PCF 8.0, element 10033, definition: "Appraising the financial state of the organization so that management can create resource allocation strategies. Scrutinize the organization's financials--including balance sheets, statements of income, cash-flows, equity holdings, and liquidity-- with the objective of understanding the organization's financial health and capacities. (This analysis directly feeds into Conduct organizational restructuring opportunities [16792] and Define a business concept and long-term vision [17040].)"
export const e1_1_3_5: Element = {
  id: "1.1.3.5", level: 4, parent: E1_1_3,
  pcf_id: 10033,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for financial health, so no template can be keyed to it"),
  outputs: hole("the view says it reads the money summary and names no record it writes"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: MoneySummary, place: "inside" }], VIEW_DRAFT),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10034, name: "Identify core competencies"
// APQC PCF 8.0, element 10034, definition: "Determining a strategically significant aggregate of competence and capacities that differentiates the organization in the market. Identify distinguishing attributes including unique skills and resources and its brand and services in the marketplace. Have senior executives and management personnel assess competencies in order to further develop these capabilities into distinct commercial value propositions."
export const e1_1_3_6: Element = {
  id: "1.1.3.6", level: 4, parent: E1_1_3,
  pcf_id: 10034,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for competency, so no template can be keyed to it"),
  outputs: proposed([{ record: Swot, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Swot, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("further develop these capabilities into distinct commercial value propositions", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};
