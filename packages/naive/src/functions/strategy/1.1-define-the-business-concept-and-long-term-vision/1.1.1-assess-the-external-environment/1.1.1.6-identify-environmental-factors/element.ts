import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { E1_1_1 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { FreshnessProfiles } from "../../../../../records/types/freshness-profiles.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";

// APQC PCF 8.0, element 10027, name: "Identify environmental factors"
// APQC PCF 8.0, element 10027, definition: "Identifying changes in ecological ecosystems that can be directly or indirectly detrimental to the organization. Analyze ecological factors within the immediate ecosystem for near to middle-term impact. Analyze the ecology, at large, to get a sense of long-term shifts and concerns. Gather analyses from research publications. Speak to subject matter experts. Engage with advocacy groups, lawyers, journalists, and the active populations."
// Ours, printed from the slots below, name: "Identify the business environment in the natural world"
// Ours, printed from the slots below, definition: "Identify the business environment in the natural world, so that the business sees what in the natural world can help or hinder its objectives, early enough to act on it. The conditions now are stated by the market study record. Which way each condition moves is stated by the market study record. What each could do to the business is stated by the market study record. What shows that it is so is stated by the market study record. What the business does about it is stated by the swot record. When it is read again is stated by the freshness profiles record. It reads the research publications record. It writes the industry anatomy record."
export const e1_1_1_6: Element = {
  id: "1.1.1.6", level: 4, parent: E1_1_1,
  pcf_id: 10027,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.69), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: BUSINESS, words: "the natural world" }, {
    conditions: { record: MarketStudy },
    direction: { record: MarketStudy },
    effect: { record: MarketStudy },
    evidence: { record: MarketStudy },
    answer: { record: Swot },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IndustryAnatomy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: owed("research-publications", "record-type", "a phrase of APQC's definition, not a record type", "research publications"), "place":"inside"}], DEFINITION_CUE, 0.88, ["grounded"]),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to get a sense of long - term shifts and concerns", DEFINITION_CUE, 0.97),
  arrows: hole("not derived yet"),
};
