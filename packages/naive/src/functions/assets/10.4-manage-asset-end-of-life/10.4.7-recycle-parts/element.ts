import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4 } from "../../handles.ts";
import { E13_7_3 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetDispositionDecision, AssetsAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PartDisposition } from "../../../../records/types/part-disposition.record.ts";
import { TakeBackRoute } from "../../../../records/types/take-back-route.record.ts";

const RecyclingDecided = owed("recycling-decided", "trigger", "an event with no module yet", "a disposition says recycle");

// APQC PCF 8.0, element 21581, name: "Recycle parts"
// APQC PCF 8.0, element 21581, definition: "Recycling parts in accordance with legal, regulatory, and social/environmental responsibilities."
// Ours, printed from the slots below, name: "Carry out the process for recycling old items and their parts"
// Ours, printed from the slots below, definition: "Carry out the process for recycling old items and their parts, so that recycling old items and their parts comes out the same way each time, whoever does the work. What starts it is stated by the part disposition record and the asset disposition decision. What it takes in is stated by the part disposition record, the fixed asset record and the take back route record. The steps are stated by nothing, because no record writes the steps down. The rules it is held to are stated by the obligation record and the decision rights record. What comes out is stated by the part disposition record and the fixed asset record. Whether it goes right is seen from the part disposition record. Who answers for it is stated by the decision rights record. It starts when a disposition says recycle. It reads the part disposition, fixed asset and obligation records. It is held to the decision rights record. The assets agent performs it. It writes the part disposition and fixed asset records."
export const e10_4_7: Element = {
  id: "10.4.7", level: 3, parent: E10_4,
  pcf_id: 21581,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.47), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: PartDisposition, words: "recycling old items and their parts" }, {
    start: proposed([{ record: PartDisposition }, { decision: AssetDispositionDecision }], TEMPLATE_DRAFT),
    uses: proposed([{ record: PartDisposition }, { record: FixedAsset }, { record: TakeBackRoute }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record writes the steps down" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: PartDisposition }, { record: FixedAsset }], TEMPLATE_DRAFT),
    watched: proposed({ record: PartDisposition }, TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PartDisposition, type: "stored", place: "inside" },
    { record: FixedAsset, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: PartDisposition, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: RecyclingDecided }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
