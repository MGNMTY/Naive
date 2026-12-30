import { E9_3_3, E9_3_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetRegisterRequest, FinanceAgent } from "../../../../shared/owed.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10835, name: "Track fixed-assets including physical inventory"
// APQC PCF 8.0, element 10835, definition: "Checking and updating the record of all raw materials and fixed assets. Track all fixes asset. Maintain a record of all inventory items."
// Ours, printed from the slots below, name: "Raise each request for a physical count of assets"
// Ours, printed from the slots below, definition: "Raise each request for a physical count of assets, so that whoever asks for a physical count of assets gets a fair answer in time. Who asks is stated by an asset register request that activity 9.3.3.8 raises. What is asked is stated by an asset register request that activity 9.3.3.8 raises. What entitles them to it is stated by nothing, because no record says how often assets must be counted. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the fixed asset record. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset record. It is held to the fixed-asset policy record. The finance agent performs it. It writes the request record."
export const e9_3_3_8: Element = {
  id: "9.3.3.8", level: 4, parent: E9_3_3,
  pcf_id: 10835,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FixedAsset, words: "a physical count of assets" }, {
    asker: proposed({ request: AssetRegisterRequest, raised_by: E9_3_3_8 }, TEMPLATE_DRAFT),
    asked: proposed({ request: AssetRegisterRequest, raised_by: E9_3_3_8 }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "no record says how often assets must be counted" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FixedAsset, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
