// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_4, E10_4_3 } from "./handles.ts";
import { E13_1_4, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E9_1_5, E9_2_2, E9_2_3, E9_2_4, E9_3_2, E9_3_3, E9_3_4, E9_7_2, E9_11_7 } from "../../finance/pcf/handles.ts";
import { E4_4_4 } from "../../supply-chain/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AssetDispositionDecision = owed("asset-disposition", "decision", "a decision kind with no module yet", "asset disposition");
const SaleDecision = owed("sale", "decision", "a decision kind with no module yet", "sale");
const RecordProceedsRequest = owed("record-proceeds", "request", "a request kind with no module yet", "record proceeds");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AssetSaleOrTradeDecided = owed("asset-sale-or-trade-decided", "trigger", "an event with no module yet", "a disposition decision says sell or trade");

// APQC PCF 8.0, element 10953, name: "Perform sale or trade"
// APQC PCF 8.0, element 10953, definition: "Performing the sale of assets. Achieve and complete the sale process. Deliver the end product to the customers."
// Ours, printed from the slots below, name: "Make each transaction for an asset the business sells or trades in"
// Ours, printed from the slots below, definition: "Make each transaction for an asset the business sells or trades in, so that the money for an asset the business sells or trades in moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by nothing, because the register says how an asset left, and not who took it. How much is stated by the sale decision and the fixed asset record. What entitles it is stated by the asset disposition decision and the sale decision. When it is due, and when it moved, is stated by the fixed asset record. It is approved only by the decision rights record. Where it is booked is stated by a request to record proceeds that process 10.4.3 raises. It starts when a disposition decision says sell or trade. It reads the fixed asset record. It is held to the decision rights record. The assets agent performs it. It writes the fixed asset record. It records the sale decision. It raises a request to record proceeds."
export const e10_4_3: Element = {
  id: "10.4.3", level: 3, parent: E10_4,
  pcf_id: 10953,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.69), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: FixedAsset, words: "an asset the business sells or trades in" }, {
    parties: proposed({ none: "the register says how an asset left, and not who took it" }, TEMPLATE_DRAFT),
    amount: proposed([{ decision: SaleDecision }, { record: FixedAsset }], TEMPLATE_DRAFT),
    reason: proposed([{ decision: AssetDispositionDecision }, { decision: SaleDecision }], TEMPLATE_DRAFT),
    date: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ request: RecordProceedsRequest, raised_by: E10_4_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: SaleDecision, type: "stored", place: "inside" },
    { record: RecordProceedsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: FixedAsset, place: "inside" }], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AssetSaleOrTradeDecided }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_4_4,"kind":"input"},{"to":E9_2_2,"kind":"input"},{"to":E9_2_3,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_3_3,"kind":"input"},{"to":E9_11_7,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E13_1_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
