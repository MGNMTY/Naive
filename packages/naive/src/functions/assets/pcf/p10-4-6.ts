// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E10_4, E10_4_11 } from "./handles.ts";
import { E13_7_3, E13_8_5, E13_8_6, E13_8_10, E13_10_2 } from "../../capabilities/pcf/handles.ts";
import { E12_3_2, E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PartDisposition } from "../../metamodel/owed-records.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { PartMoved, PartRecorded, PartUsed } from "../../metamodel/owed-triggers.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";

// APQC PCF 8.0, element 21580, name: "Track parts"
// APQC PCF 8.0, element 21580, definition: "Tracking the disposition of all parts from end-of-life assets. Tracking should provide an audit trail to include source, rational for disposition, and destination."
export const e10_4_6: Element = {
  id: "10.4.6", level: 3, parent: E10_4,
  pcf_id: 21580,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PartDisposition, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: PartDisposition, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PartRecorded },
    { kind: "event", ref: PartUsed },
    { kind: "event", ref: PartMoved },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_10_2,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E10_4_11,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
