import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_1 } from "../../../handles.ts";
import { FreshnessProfiles } from "../../../../../records/types/freshness-profiles.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";

// APQC PCF 8.0, element 10026, name: "Identify social and cultural changes"
// APQC PCF 8.0, element 10026, definition: "Distinguishing changes in societal makeup, as well as the cultural composite. Isolate shifts in the societal composition and distribution, as well as the value systems and attributes that bind the organization together. Analyze well- regarded publications--and gather the perspective of public intellectuals and opinion leaders--on relevant issues."
// Ours, printed from the slots below, name: "Identify the business environment in society and culture"
// Ours, printed from the slots below, definition: "Identify the business environment in society and culture, so that the business sees what in society and culture can help or hinder its objectives, early enough to act on it. The conditions now are stated by the market study record. Which way each condition moves is stated by the market analysis record and the market study record. What each could do to the business is stated by the market study record. What shows that it is so is stated by the market analysis record and the market study record. What the business does about it is stated by the swot record. When it is read again is stated by the freshness profiles record. It writes the market analysis record."
export const e1_1_1_7: Element = {
  id: "1.1.1.7", level: 4, parent: E1_1_1,
  pcf_id: 10026,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: BUSINESS, words: "society and culture" }, {
    conditions: { record: MarketStudy },
    direction: [{ record: MarketAnalysis }, { record: MarketStudy }],
    effect: { record: MarketStudy },
    evidence: [{ record: MarketAnalysis }, { record: MarketStudy }],
    answer: { record: Swot },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketAnalysis, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: hole("a person owes what this activity reads: the view names only what the process reads, and its program holds no task that reads anything"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to see what in society and culture can help or hinder the objectives of the business, early enough to act on it", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
