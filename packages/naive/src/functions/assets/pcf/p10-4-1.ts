// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_4, E10_4_1, E10_4_2, E10_4_3, E10_4_4, E10_4_5, E10_4_6 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { EndOfLifeWatchlistComputation } from "../../metamodel/owed-computations.ts";
import { AssetDispositionDecision } from "../../metamodel/owed-decisions.ts";
import { CapitalPlan, EndOfLifeWatchlist } from "../../metamodel/owed-records.ts";
import { ReplacementRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { AssetLifeLineCrossed, AssetRepairCostLineCrossed, AssetWarrantyLineCrossed, MonthlyReviewDue } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 10952, name: "Develop exit strategy"
// APQC PCF 8.0, element 10952, definition: "Creating a strategy for managing asset exits."
export const e10_4_1: Element = {
  id: "10.4.1", level: 3, parent: E10_4,
  pcf_id: 10952,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: AssetDispositionDecision, type: "stored", place: "inside" },
    { record: EndOfLifeWatchlist, type: "computed", place: "inside", by: EndOfLifeWatchlistComputation },
    { record: ReplacementRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Lease, place: "inside" },
    { record: CapitalPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: MonthlyReviewDue },
    { kind: "schedule", ref: AssetLifeLineCrossed },
    { kind: "schedule", ref: AssetWarrantyLineCrossed },
    { kind: "event", ref: AssetRepairCostLineCrossed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E10_4_3,"kind":"control"},{"to":E10_4_2,"kind":"control"},{"to":E10_4_4,"kind":"control"},{"to":E10_4_5,"kind":"control"},{"to":E10_4_6,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 18592, name: "Monitor useful life of assets"
// APQC PCF 8.0, element 18592, definition: "Monitoring assets against their planned useful life. Each asset may have specific criteria that indicate their usability. This may include time-based, maintenance history, capacity planning, etc."
export const e10_4_1_1: Element = {
  id: "10.4.1.1", level: 4, parent: E10_4_1,
  pcf_id: 18592,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: EndOfLifeWatchlist, type: "computed", place: "inside", by: EndOfLifeWatchlistComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: MonthlyReviewDue }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21577, name: "Perform cost vs. benefit analysis for replacement"
// APQC PCF 8.0, element 21577, definition: "Cost/benefit analysis of assets to determine retention or end-of-life. Evaluating asset total lifecycle cost against other factors such as repair/refurbishment, replacement, and alternate solutions."
export const e10_4_1_2: Element = {
  id: "10.4.1.2", level: 4, parent: E10_4_1,
  pcf_id: 21577,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: AssetDispositionDecision, type: "stored", place: "inside" },
    { record: ReplacementRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EndOfLifeWatchlist, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: CapitalPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
