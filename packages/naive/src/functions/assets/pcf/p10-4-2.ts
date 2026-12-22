// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_4, E10_4_6, E10_4_7 } from "./handles.ts";
import { E9_3_3 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { DestroyDataDecision } from "../../metamodel/owed-decisions.ts";
import { EndConnectionsRequest, StopSpendRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { AssetReplacementCommissioned, AssetRetirementDecided, MonthlyReviewDue } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";

// APQC PCF 8.0, element 19258, name: "Decommission productive assets"
// APQC PCF 8.0, element 19258, definition: "Retiring assets that are no longer viable to the business. Decommission assets that are no longer in working order, are out of date, or whose maintenance exceeds the cost of replacement."
export const e10_4_2: Element = {
  id: "10.4.2", level: 3, parent: E10_4,
  pcf_id: 19258,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("decommission", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: DestroyDataDecision, type: "stored", place: "inside" },
    { record: EndConnectionsRequest, type: "stored", place: "inside" },
    { record: StopSpendRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: AssetRetirementDecided },
    { kind: "event", ref: AssetReplacementCommissioned },
    { kind: "schedule", ref: MonthlyReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_3,"kind":"input"},{"to":E10_4_6,"kind":"input"},{"to":E10_4_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
