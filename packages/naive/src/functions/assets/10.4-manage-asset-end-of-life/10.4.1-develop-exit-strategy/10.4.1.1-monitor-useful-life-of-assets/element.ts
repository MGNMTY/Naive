import { E10_4_1, E10_4_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetDispositionDecision, AssetsAgent, EndOfLifeWatchlist, EndOfLifeWatchlistComputation, MonthlyReviewDue } from "../../../../shared/owed.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 18592, name: "Monitor useful life of assets"
// APQC PCF 8.0, element 18592, definition: "Monitoring assets against their planned useful life. Each asset may have specific criteria that indicate their usability. This may include time-based, maintenance history, capacity planning, etc."
// Ours, printed from the slots below, name: "Update the assessment of each asset near the end of its useful life"
// Ours, printed from the slots below, definition: "Update the assessment of each asset near the end of its useful life, so that whether each asset near the end of its useful life is good enough is known from evidence, and something is done about it. What is looked at is stated by the fixed asset record and the lease record. It is held against the fixed asset record and the lease record. The evidence is stated by the fixed asset record and the work order record. What was found is stated by end of life watchlist, which activity 10.4.1.1 computes. Who judges is stated by nothing, because the list is worked out from dates, and nobody judges it. What is done about it is stated by the asset disposition decision. It starts when the monthly review falls due. It reads the fixed asset and lease records. It is held to the decision rights record. The assets agent performs it. It computes end of life watchlist."
export const e10_4_1_1: Element = {
  id: "10.4.1.1", level: 4, parent: E10_4_1,
  pcf_id: 18592,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("update", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: FixedAsset, words: "each asset near the end of its useful life" }, {
    of: proposed([{ record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    against: proposed([{ record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: FixedAsset }, { record: WorkOrder }], TEMPLATE_DRAFT),
    found: proposed({ computed: EndOfLifeWatchlistComputation, from: E10_4_1_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "the list is worked out from dates, and nobody judges it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: AssetDispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EndOfLifeWatchlist, type: "computed", place: "inside", by: EndOfLifeWatchlistComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: MonthlyReviewDue }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
