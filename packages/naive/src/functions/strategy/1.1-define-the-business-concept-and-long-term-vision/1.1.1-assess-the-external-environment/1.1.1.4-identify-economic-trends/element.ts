import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM } from "../../../../metamodel/sources.ts";
import { E1_1_1, E1_1_1_4 } from "../../../handles.ts";
import { FreshnessProfiles } from "../../../../../records/types/freshness-profiles.record.ts";
import { Icp } from "../../../../../records/types/icp.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 10022, name: "Identify economic trends"
// APQC PCF 8.0, element 10022, definition: "Determining large-scale macroeconomic shifts and trends, with medium to long- term relevance for the organization. Vet the immediate and the larger economic ecosystem to identify broad-based movements that affect the organization. In the immediate vicinity, for example, examine the stock price of key vendors/suppliers in the organizational value-chain. In the larger economic ecosystem, analyze according to geographical distribution where factors such as interest rates, taxation structures, oil prices, and unemployment rates are explored."
// Ours, printed from the slots below, name: "Identify the business environment in the economy"
// Ours, printed from the slots below, definition: "Identify the business environment in the economy, so that the business sees what in the economy can help or hinder its objectives, early enough to act on it. The conditions now are stated by the industry anatomy record that activity 1.1.1.4 writes. Which way each condition moves is stated by the market analysis record. What each could do to the business is stated by the market study record. What shows that it is so is stated by the industry anatomy record that activity 1.1.1.4 writes and the market analysis record. What the business does about it is stated by the swot record. When it is read again is stated by the freshness profiles record. It reads the validation problem, icp and industry anatomy records. It writes the market analysis and industry anatomy records."
export const e1_1_1_4: Element = {
  id: "1.1.1.4", level: 4, parent: E1_1_1,
  pcf_id: 10022,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.45), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: BUSINESS, words: "the economy" }, {
    conditions: { record: IndustryAnatomy, writer: E1_1_1_4 },
    direction: { record: MarketAnalysis },
    effect: { record: MarketStudy },
    evidence: [{ record: IndustryAnatomy, writer: E1_1_1_4 }, { record: MarketAnalysis }],
    answer: { record: Swot },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketAnalysis, type: "stored", place: "inside" },
    { record: IndustryAnatomy, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: Icp, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify broad - based movements that affect the organization", DEFINITION_CUE, 0.98),
  arrows: hole("not derived yet"),
};
