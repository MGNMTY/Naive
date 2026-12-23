// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10_4, E10_4_3, E10_4_6, E10_4_7 } from "./handles.ts";
import { E9_3_3 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../records/types/hazardous-substance.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AssetDispositionDecision = owed("asset-disposition", "decision", "a decision kind with no module yet", "asset disposition");
const DestroyDataDecision = owed("destroy-data", "decision", "a decision kind with no module yet", "destroy data");
const PartDisposition = owed("part-disposition", "record-type", "the function views name it; its schema is not built");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AssetDismantlingDecided = owed("asset-dismantling-decided", "trigger", "an event with no module yet", "a disposition decision says dismantle");

// APQC PCF 8.0, element 21579, name: "Dismantle assets"
// APQC PCF 8.0, element 21579, definition: "Dismantling an asset into manageable parts. The parts may follow different dispositions, such as resale, reuse, recycle, etc."
// Ours, printed from the slots below, name: "Carry out the process for taking an old asset apart"
// Ours, printed from the slots below, definition: "Carry out the process for taking an old asset apart, so that taking an old asset apart comes out the same way each time, whoever does the work. What starts it is stated by the asset disposition decision. What it takes in is stated by the fixed asset record and the hazardous substance record. The steps are stated by nothing, because no record writes down the order in which the parts come out. The rules it is held to are stated by the risk record, the decision rights record and the destroy data decision. What comes out is stated by the part disposition record and the fixed asset record. Whether it goes right is seen from the part disposition record. Who answers for it is stated by the decision rights record. It starts when a disposition decision says dismantle. It reads the fixed asset, hazardous substance and risk records. It is held to the decision rights record. The assets agent performs it. It writes the part disposition and fixed asset records. It records the destroy data decision."
export const e10_4_5: Element = {
  id: "10.4.5", level: 3, parent: E10_4,
  pcf_id: 21579,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: PartDisposition, words: "taking an old asset apart" }, {
    start: proposed({ decision: AssetDispositionDecision }, TEMPLATE_DRAFT),
    uses: proposed([{ record: FixedAsset }, { record: HazardousSubstance }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record writes down the order in which the parts come out" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Risk }, { record: DecisionRights }, { decision: DestroyDataDecision }], TEMPLATE_DRAFT),
    result: proposed([{ record: PartDisposition }, { record: FixedAsset }], TEMPLATE_DRAFT),
    watched: proposed({ record: PartDisposition }, TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_6,"kind":"input"},{"to":E10_4_7,"kind":"input"},{"to":E9_3_3,"kind":"input"},{"to":E10_4_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
