import { E10_4_1, E10_4_1_1, E10_4_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetDispositionDecision, AssetsAgent, CapitalPlan, EndOfLifeWatchlist, EndOfLifeWatchlistComputation, ReplacementRequest } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 21577, name: "Perform cost vs. benefit analysis for replacement"
// APQC PCF 8.0, element 21577, definition: "Cost/benefit analysis of assets to determine retention or end-of-life. Evaluating asset total lifecycle cost against other factors such as repair/refurbishment, replacement, and alternate solutions."
// Ours, printed from the slots below, name: "Make the assessment of an ageing asset, held against what a new one would cost"
// Ours, printed from the slots below, definition: "Make the assessment of an ageing asset, held against what a new one would cost, so that whether an ageing asset, held against what a new one would cost is good enough is known from evidence, and something is done about it. What is looked at is stated by end of life watchlist, which activity 10.4.1.1 computes. It is held against the capital plan record. The evidence is stated by the fixed asset record and the work order record. What was found is stated by the asset disposition decision. Who judges is stated by the decision rights record. What is done about it is stated by a replacement request that activity 10.4.1.2 raises. It starts when the end of life watchlist record is written. It reads the end of life watchlist, fixed asset, work order, capital plan and maintenance plan records. It is held to the decision rights record. The assets agent performs it. It writes the decision record and request records. It records the asset disposition decision. It raises a replacement request."
export const e10_4_1_2: Element = {
  id: "10.4.1.2", level: 4, parent: E10_4_1,
  pcf_id: 21577,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: FixedAsset, words: "an ageing asset, held against what a new one would cost" }, {
    of: proposed({ computed: EndOfLifeWatchlistComputation, from: E10_4_1_1 }, TEMPLATE_DRAFT),
    against: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: FixedAsset }, { record: WorkOrder }], TEMPLATE_DRAFT),
    found: proposed({ decision: AssetDispositionDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ request: ReplacementRequest, raised_by: E10_4_1_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AssetDispositionDecision, type: "stored", place: "inside" },
    { record: ReplacementRequest, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EndOfLifeWatchlist, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: WorkOrder, place: "inside" },
    { record: CapitalPlan, place: "inside" },
    { record: MaintenancePlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
