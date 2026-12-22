// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_4, E10_4_3, E10_4_6, E10_4_7 } from "./handles.ts";
import { E9_3_3 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { DestroyDataDecision } from "../../metamodel/owed-decisions.ts";
import { PartDisposition } from "../../metamodel/owed-records.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { AssetDismantlingDecided } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../records/types/hazardous-substance.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 21579, name: "Dismantle assets"
// APQC PCF 8.0, element 21579, definition: "Dismantling an asset into manageable parts. The parts may follow different dispositions, such as resale, reuse, recycle, etc."
export const e10_4_5: Element = {
  id: "10.4.5", level: 3, parent: E10_4,
  pcf_id: 21579,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("dismantle", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: PartDisposition, type: "stored", place: "inside" },
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: DestroyDataDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: HazardousSubstance, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AssetDismantlingDecided }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E10_4_6,"kind":"input"},{"to":E10_4_7,"kind":"input"},{"to":E9_3_3,"kind":"input"},{"to":E10_4_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
