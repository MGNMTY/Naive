import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_1 } from "../../../handles.ts";
import { FreshnessProfiles } from "../../../../../records/types/freshness-profiles.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10025, name: "Analyze demographics"
// APQC PCF 8.0, element 10025, definition: "Analyzing statistical data relating to the size, distribution, and composition of relevant populations, as well as their characteristics. Perform quantitative analysis over raw data-sets gathered from well-founded sources such as government census or large, private databases. Consider employing primary research in collecting required statistics. Use comprehensive studies (reports, briefs, and articles) to assist with the analysis, in place of raw data."
// Ours, printed from the slots below, name: "Analyze the business environment in the population"
// Ours, printed from the slots below, definition: "Analyze the business environment in the population, so that the business sees what in the population can help or hinder its objectives, early enough to act on it. The conditions now are stated by the market analysis record and the market study record. Which way each condition moves is stated by the market study record. What each could do to the business is stated by the market study record. What shows that it is so is stated by the market analysis record and the market study record. What the business does about it is stated by the segment record. When it is read again is stated by the freshness profiles record. It writes the market analysis record."
export const e1_1_1_9: Element = {
  id: "1.1.1.9", level: 4, parent: E1_1_1,
  pcf_id: 10025,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.44), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: BUSINESS, words: "the population" }, {
    conditions: [{ record: MarketAnalysis }, { record: MarketStudy }],
    direction: { record: MarketStudy },
    effect: { record: MarketStudy },
    evidence: [{ record: MarketAnalysis }, { record: MarketStudy }],
    answer: { record: Segment },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketAnalysis, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: hole("a person owes what this activity reads: the view names only what the process reads, and its program holds no task that reads anything"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to see what in the population can help or hinder the objectives of the business, early enough to act on it", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
