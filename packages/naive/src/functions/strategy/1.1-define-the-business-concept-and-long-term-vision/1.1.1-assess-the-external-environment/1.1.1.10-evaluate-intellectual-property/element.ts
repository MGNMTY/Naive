import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IntellectualProperty } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM } from "../../../../metamodel/sources.ts";
import { AssessInfringement } from "../../../../shared/owed.ts";
import { E1_1_1, E1_1_1_10 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { IpAsset } from "../../../../../records/types/ip-asset.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// The ip-asset record holds only what the business holds or claims. A right another party holds is a line in a note of the industry record today.
const RightsOfOthers = owed("rights-of-others", "record-type", "no record type holds an intellectual property right that another party holds", "rights of others");

// APQC PCF 8.0, element 16790, name: "Evaluate intellectual property"
// APQC PCF 8.0, element 16790, definition: "Establishing measures and procedures for identifying various intellectual property threats and concerns."
// Ours, printed from the slots below, name: "Evaluate the intellectual property in the industry"
// Ours, printed from the slots below, definition: "Evaluate the intellectual property in the industry, so that the business knows what in the industry it may use, what it may keep others from using and whose right it may be infringing. What each right protects is stated by the ip asset record and the rights of others record. Who holds it, and how they came to, is stated by the ip asset record and the rights of others record. For what, and where, it holds is stated by the ip asset record and the rights of others record. Until when it holds is stated by the ip asset record and the rights of others record. What uses it is stated by the ip asset record and the contract record. Whose right may be infringed is asked by a possible infringement request that activity 1.1.1.10 raises. It reads the competitor and industry anatomy records. It writes the industry anatomy and request records."
export const e1_1_1_10: Element = {
  id: "1.1.1.10", level: 4, parent: E1_1_1,
  pcf_id: 16790,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IntellectualProperty, { of: IndustryAnatomy, words: "the industry" }, {
    protects: [{ record: IpAsset }, { record: RightsOfOthers }],
    holder: [{ record: IpAsset }, { record: RightsOfOthers }],
    scope: [{ record: IpAsset }, { record: RightsOfOthers }],
    term: [{ record: IpAsset }, { record: RightsOfOthers }],
    use: [{ record: IpAsset }, { record: Contract }],
    conflict: { request: AssessInfringement, raised_by: E1_1_1_10 },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: IndustryAnatomy, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Competitor, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to know what the business may use, what it may keep others from using and whose right it may be infringing", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
