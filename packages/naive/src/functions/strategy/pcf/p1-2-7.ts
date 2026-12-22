// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_2, E1_2_7 } from "./handles.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BusinessUnitStrategyViewDocument } from "../../metamodel/owed-documents.ts";
import { StakeholderProfile } from "../../metamodel/owed-records.ts";
import { RefineUnitRequest } from "../../metamodel/owed-requests.ts";
import { StrategyAgent } from "../../metamodel/owed-roles.ts";
import { GoalChanged, ProductLineAdded } from "../../metamodel/owed-triggers.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";

// APQC PCF 8.0, element 10043, name: "Formulate business unit strategies"
// APQC PCF 8.0, element 10043, definition: "Charting a strategic course for business units in order to leverage opportunities, sidestep hurdles, and create synergies among each other. Create strategic road maps for the organization's units--in light of their individual resources and requirements, as well as their relationships with other business units--to achieve organizational goals."
export const e1_2_7: Element = {
  id: "1.2.7", level: 3, parent: E1_2,
  pcf_id: 10043,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("formulate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: BusinessUnitStrategyViewDocument, type: "compiled", place: "inside" },
    { record: RefineUnitRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalChanged },
    { kind: "event", ref: ProductLineAdded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve organizational goals", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 19956, name: "Analyze business unit strategies"
// APQC PCF 8.0, element 19956, definition: "Assessing the performance of a business unit against set organizational goals which are based on pre-defined metrics collected through various business unit operations."
export const e1_2_7_1: Element = {
  id: "1.2.7.1", level: 4, parent: E1_2_7,
  pcf_id: 19956,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessUnitStrategyViewDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19957, name: "Identify core competency for each business unit"
// APQC PCF 8.0, element 19957, definition: "Determining the resources and skills of each business unit based on knowledge and technical capacity. Enable business units to meet customer needs and grow in a competitive marketplace."
export const e1_2_7_2: Element = {
  id: "1.2.7.2", level: 4, parent: E1_2_7,
  pcf_id: 19957,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BusinessUnitStrategyViewDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet customer needs", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19958, name: "Refine business unit strategies in support of organizational strategy"
// APQC PCF 8.0, element 19958, definition: "Evaluating existing business unit strategy based on the company's strategy and eliminate unwanted/unnecessary resources/elements and re-consider necessary resources to meet the overall company's strategy."
export const e1_2_7_3: Element = {
  id: "1.2.7.3", level: 4, parent: E1_2_7,
  pcf_id: 19958,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("refine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RefineUnitRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BusinessUnitStrategyViewDocument, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet the overall company 's strategy", DEFINITION_CUE, 0.85),
  arrows: hole("not derived yet"),
};
