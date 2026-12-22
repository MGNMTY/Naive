// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_4 } from "./handles.ts";
import { E13_1_4, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E9_1_5, E9_2_2, E9_2_3, E9_2_4, E9_3_2, E9_3_3, E9_3_4, E9_7_2, E9_11_7 } from "../../finance/pcf/handles.ts";
import { E4_4_4 } from "../../supply-chain/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SaleDecision } from "../../metamodel/owed-decisions.ts";
import { RecordProceedsRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { AssetSaleOrTradeDecided } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";

// APQC PCF 8.0, element 10953, name: "Perform sale or trade"
// APQC PCF 8.0, element 10953, definition: "Performing the sale of assets. Achieve and complete the sale process. Deliver the end product to the customers."
export const e10_4_3: Element = {
  id: "10.4.3", level: 3, parent: E10_4,
  pcf_id: 10953,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.69), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E4_4_4,"kind":"input"},{"to":E9_2_2,"kind":"input"},{"to":E9_2_3,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_3_3,"kind":"input"},{"to":E9_11_7,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E13_1_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
