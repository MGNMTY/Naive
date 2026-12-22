// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E10_4, E10_4_11 } from "./handles.ts";
import { E13_7_3, E13_8_5, E13_8_6, E13_8_10, E13_10_2 } from "../../capabilities/pcf/handles.ts";
import { E12_3_2, E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { InformationTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AssetReturnDocument = owed("asset-return", "document-kind", "a document kind with no module yet", "asset return");
const PartDisposition = owed("part-disposition", "record-type", "the function views name it; its schema is not built");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PartMoved = owed("part-moved", "trigger", "an event with no module yet", "a part is moved");
const PartRecorded = owed("part-recorded", "trigger", "an event with no module yet", "a part is recorded");
const PartUsed = owed("part-used", "trigger", "an event with no module yet", "a part is used");

// APQC PCF 8.0, element 21580, name: "Track parts"
// APQC PCF 8.0, element 21580, definition: "Tracking the disposition of all parts from end-of-life assets. Tracking should provide an audit trail to include source, rational for disposition, and destination."
// Ours, printed from the slots below, name: "Keep the information about where each part of an old asset came from and went"
// Ours, printed from the slots below, definition: "Keep the information about where each part of an old asset came from and went, so that anyone who may see it can rely on what is on record about where each part of an old asset came from and went. What it says is stated by the part disposition record. Where it comes from is stated by the fixed asset record. What it is used for is stated by the asset return record. That it is right is shown by the part disposition record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because no record says how long the trail of a part is kept. It starts when a part is recorded, a part is used or a part is moved. It reads the part disposition and fixed asset records. The assets agent performs it. It writes the part disposition record."
export const e10_4_6: Element = {
  id: "10.4.6", level: 3, parent: E10_4,
  pcf_id: 21580,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: PartDisposition, words: "where each part of an old asset came from and went" }, {
    holds: proposed({ record: PartDisposition }, TEMPLATE_DRAFT),
    source: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    used_for: proposed({ record: AssetReturnDocument }, TEMPLATE_DRAFT),
    correct: proposed({ record: PartDisposition }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long the trail of a part is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_10_2,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E10_4_11,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
