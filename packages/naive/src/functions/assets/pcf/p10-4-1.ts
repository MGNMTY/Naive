// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_4, E10_4_1, E10_4_1_1, E10_4_1_2, E10_4_2, E10_4_3, E10_4_4, E10_4_5, E10_4_6 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EndOfLifeWatchlistComputation = owed("end-of-life-watchlist", "computation", "a computation with no module yet");
const AssetDispositionDecision = owed("asset-disposition", "decision", "a decision kind with no module yet", "asset disposition");
const CapitalPlan = owed("capital-plan", "record-type", "the function views name it; its schema is not built");
const EndOfLifeWatchlist = owed("end-of-life-watchlist", "record-type", "a derived record type with no module yet");
const ReplacementRequest = owed("replacement", "request", "a request kind with no module yet", "replacement");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AssetLifeLineCrossed = owed("asset-life-line-crossed", "trigger", "a schedule with no module yet", "an item crosses its useful life line");
const AssetRepairCostLineCrossed = owed("asset-repair-cost-line-crossed", "trigger", "an event with no module yet", "an item crosses its repair-cost line");
const AssetWarrantyLineCrossed = owed("asset-warranty-line-crossed", "trigger", "a schedule with no module yet", "an item crosses its warranty line");
const MonthlyReviewDue = owed("monthly-review-due", "trigger", "a schedule with no module yet", "the monthly review falls due");

// APQC PCF 8.0, element 10952, name: "Develop exit strategy"
// APQC PCF 8.0, element 10952, definition: "Creating a strategy for managing asset exits."
// Ours, printed from the slots below, name: "Make the decision about when and how each asset is let go"
// Ours, printed from the slots below, definition: "Make the decision about when and how each asset is let go, so that the choice about when and how each asset is let go is made once, by the one who may make it, for reasons that can be read later. The question is stated by end of life watchlist, which activity 10.4.1.1 computes. What could be chosen is stated by the asset disposition decision. The options are judged by the fixed asset record, the lease record and the capital plan record. What is known about each option is stated by the work order record and the fixed asset record. Who may decide is stated by the decision rights record. What follows from it is stated by the fixed asset record and a replacement request that activity 10.4.1.2 raises. It starts when the monthly review falls due, an item crosses its useful life line, an item crosses its warranty line or an item crosses its repair-cost line. It reads the fixed asset, work order, lease and capital plan records. It is held to the decision rights record. The assets agent performs it. It records the asset disposition decision. It raises a replacement request. It computes end of life watchlist."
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_3,"kind":"control"},{"to":E10_4_2,"kind":"control"},{"to":E10_4_4,"kind":"control"},{"to":E10_4_5,"kind":"control"},{"to":E10_4_6,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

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

// APQC PCF 8.0, element 21577, name: "Perform cost vs. benefit analysis for replacement"
// APQC PCF 8.0, element 21577, definition: "Cost/benefit analysis of assets to determine retention or end-of-life. Evaluating asset total lifecycle cost against other factors such as repair/refurbishment, replacement, and alternate solutions."
// Ours, printed from the slots below, name: "Make the assessment of an ageing asset, held against what a new one would cost"
// Ours, printed from the slots below, definition: "Make the assessment of an ageing asset, held against what a new one would cost, so that whether an ageing asset, held against what a new one would cost is good enough is known from evidence, and something is done about it. What is looked at is stated by end of life watchlist, which activity 10.4.1.1 computes. It is held against the capital plan record. The evidence is stated by the fixed asset record and the work order record. What was found is stated by the asset disposition decision. Who judges is stated by the decision rights record. What is done about it is stated by a replacement request that activity 10.4.1.2 raises. It starts when the end of life watchlist record is written. It reads the end of life watchlist, fixed asset, work order and capital plan records. It is held to the decision rights record. The assets agent performs it. It records the asset disposition decision. It raises a replacement request."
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
