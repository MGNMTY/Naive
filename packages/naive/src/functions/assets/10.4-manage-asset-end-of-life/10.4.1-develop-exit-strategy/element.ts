import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4, E10_4_1_1, E10_4_1_2, E10_4_2, E10_4_3, E10_4_4, E10_4_5, E10_4_6 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetDispositionDecision, AssetsAgent, CapitalPlan, EndOfLifeWatchlist, EndOfLifeWatchlistComputation, MonthlyReviewDue, ReplacementRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { WorkOrder } from "../../../../records/types/work-order.record.ts";

const AssetLifeLineCrossed = owed("asset-life-line-crossed", "trigger", "a schedule with no module yet", "an item crosses its useful life line");
const AssetWarrantyLineCrossed = owed("asset-warranty-line-crossed", "trigger", "a schedule with no module yet", "an item crosses its warranty line");
const AssetRepairCostLineCrossed = owed("asset-repair-cost-line-crossed", "trigger", "an event with no module yet", "an item crosses its repair-cost line");

// APQC PCF 8.0, element 10952, name: "Develop exit strategy"
// APQC PCF 8.0, element 10952, definition: "Creating a strategy for managing asset exits."
// Ours, printed from the slots below, name: "Make the decision about when and how each asset is let go"
// Ours, printed from the slots below, definition: "Make the decision about when and how each asset is let go, so that the choice about when and how each asset is let go is made once, by the one who may make it, for reasons that can be read later. The question is stated by end of life watchlist, which activity 10.4.1.1 computes. What could be chosen is stated by the asset disposition decision. The options are judged by the fixed asset record, the lease record and the capital plan record. What is known about each option is stated by the work order record and the fixed asset record. Who may decide is stated by the decision rights record. What follows from it is stated by the fixed asset record and a replacement request that activity 10.4.1.2 raises. It starts when the monthly review falls due, an item crosses its useful life line, an item crosses its warranty line or an item crosses its repair-cost line. It reads the fixed asset, work order, lease, capital plan and maintenance plan records. It is held to the decision rights record. The assets agent performs it. It writes the decision record and request records. It records the asset disposition decision. It raises a replacement request. It computes end of life watchlist."
export const e10_4_1: Element = {
  id: "10.4.1", level: 3, parent: E10_4,
  pcf_id: 10952,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: FixedAsset, words: "when and how each asset is let go" }, {
    question: proposed({ computed: EndOfLifeWatchlistComputation, from: E10_4_1_1 }, TEMPLATE_DRAFT),
    options: proposed({ decision: AssetDispositionDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: FixedAsset }, { record: Lease }, { record: CapitalPlan }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: WorkOrder }, { record: FixedAsset }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: FixedAsset }, { request: ReplacementRequest, raised_by: E10_4_1_2 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AssetDispositionDecision, type: "stored", place: "inside" },
    { record: EndOfLifeWatchlist, type: "computed", place: "inside", by: EndOfLifeWatchlistComputation },
    { record: ReplacementRequest, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: Lease, place: "inside" },
    { record: CapitalPlan, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: MonthlyReviewDue },
    { kind: "schedule", ref: AssetLifeLineCrossed },
    { kind: "schedule", ref: AssetWarrantyLineCrossed },
    { kind: "event", ref: AssetRepairCostLineCrossed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_3,"kind":"control"},{"to":E10_4_2,"kind":"control"},{"to":E10_4_4,"kind":"control"},{"to":E10_4_5,"kind":"control"},{"to":E10_4_6,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
