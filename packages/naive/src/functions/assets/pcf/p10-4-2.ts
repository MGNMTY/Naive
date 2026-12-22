// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_2_3_5, E10_4, E10_4_2, E10_4_6, E10_4_7 } from "./handles.ts";
import { E9_3_3 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AssetDispositionDecision = owed("asset-disposition", "decision", "a decision kind with no module yet", "asset disposition");
const DestroyDataDecision = owed("destroy-data", "decision", "a decision kind with no module yet", "destroy data");
const EndConnectionsRequest = owed("end-connections", "request", "a request kind with no module yet", "end connections");
const RetireReplacedAssetRequest = owed("retire-replaced-asset", "request", "a request kind with no module yet", "retire replaced asset");
const StopSpendRequest = owed("stop-spend", "request", "a request kind with no module yet", "stop spend");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AssetReplacementCommissioned = owed("asset-replacement-commissioned", "trigger", "an event with no module yet", "a replacement is commissioned");
const AssetRetirementDecided = owed("asset-retirement-decided", "trigger", "an event with no module yet", "a disposition decision retires the item");
const MonthlyReviewDue = owed("monthly-review-due", "trigger", "a schedule with no module yet", "the monthly review falls due");

// APQC PCF 8.0, element 19258, name: "Decommission productive assets"
// APQC PCF 8.0, element 19258, definition: "Retiring assets that are no longer viable to the business. Decommission assets that are no longer in working order, are out of date, or whose maintenance exceeds the cost of replacement."
// Ours, printed from the slots below, name: "Carry out the process for taking an asset out of service"
// Ours, printed from the slots below, definition: "Carry out the process for taking an asset out of service, so that taking an asset out of service comes out the same way each time, whoever does the work. What starts it is stated by the asset disposition decision and a request to retire replaced asset that activity 10.2.3.5 raises. What it takes in is stated by the fixed asset record, the lease record and the connection record. The steps are stated by nothing, because no record writes the steps down. The rules it is held to are stated by the decision rights record and the destroy data decision. What comes out is stated by the fixed asset record, a request to end connections that process 10.4.2 raises and a request to stop spend that process 10.4.2 raises. Whether it goes right is seen from the fixed asset record. Who answers for it is stated by the decision rights record. It starts when a disposition decision retires the item, a replacement is commissioned or the monthly review falls due. It reads the fixed asset, lease and connection records. It is held to the decision rights record. The assets agent performs it. It writes the fixed asset record. It records the destroy data decision. It raises a request to end connections and a request to stop spend."
export const e10_4_2: Element = {
  id: "10.4.2", level: 3, parent: E10_4,
  pcf_id: 19258,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: FixedAsset, words: "taking an asset out of service" }, {
    start: proposed([{ decision: AssetDispositionDecision }, { request: RetireReplacedAssetRequest, raised_by: E10_2_3_5 }], TEMPLATE_DRAFT),
    uses: proposed([{ record: FixedAsset }, { record: Lease }, { record: Connection }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record writes the steps down" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: DecisionRights }, { decision: DestroyDataDecision }], TEMPLATE_DRAFT),
    result: proposed([{ record: FixedAsset }, { request: EndConnectionsRequest, raised_by: E10_4_2 }, { request: StopSpendRequest, raised_by: E10_4_2 }], TEMPLATE_DRAFT),
    watched: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_3,"kind":"input"},{"to":E10_4_6,"kind":"input"},{"to":E10_4_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
