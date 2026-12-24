import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM } from "../../../../metamodel/sources.ts";
import { RecordObligation } from "../../../../shared/owed.ts";
import { E1_1_1, E1_1_1_5 } from "../../../handles.ts";
import { FreshnessProfiles } from "../../../../../records/types/freshness-profiles.record.ts";
import { Icp } from "../../../../../records/types/icp.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { MarketStudy } from "../../../../../records/types/market-study.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10023, name: "Identify political and regulatory factors"
// APQC PCF 8.0, element 10023, definition: "Identifying areas of concern pertaining to public policy and regulation, established by sovereign or multinational authorities. Examine various regions and geopolitical formations to identify those political and regulatory issues- present or developing-that can potentially affect the organization. Plan for an iterative process, partitioned across regional and geopolitical entities that have a direct bearing on the organization's activities. Assess changes in environmental compliance, product standards, trade barriers, etc."
// Ours, printed from the slots below, name: "Identify the business environment in politics and regulation"
// Ours, printed from the slots below, definition: "Identify the business environment in politics and regulation, so that the business sees what in politics and regulation can help or hinder its objectives, early enough to act on it. The conditions now are stated by the industry anatomy record that activity 1.1.1.5 writes. Which way each condition moves is stated by the market study record. What each could do to the business is stated by the market study record. What shows that it is so is stated by the industry anatomy record that activity 1.1.1.5 writes. What the business does about it is stated by a compliance obligation request that activity 1.1.1.5 raises. When it is read again is stated by the freshness profiles record. It reads the icp and industry anatomy records. It writes the industry anatomy and request records."
export const e1_1_1_5: Element = {
  id: "1.1.1.5", level: 4, parent: E1_1_1,
  pcf_id: 10023,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: BUSINESS, words: "politics and regulation" }, {
    conditions: { record: IndustryAnatomy, writer: E1_1_1_5 },
    direction: { record: MarketStudy },
    effect: { record: MarketStudy },
    evidence: { record: IndustryAnatomy, writer: E1_1_1_5 },
    answer: { request: RecordObligation, raised_by: E1_1_1_5 },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: IndustryAnatomy, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Icp, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to see what in politics and regulation can help or hinder the objectives of the business, early enough to act on it", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
