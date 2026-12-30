import { E9_3_3, E9_3_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetRegisterRequest, FinanceAgent } from "../../../../shared/owed.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10829, name: "Maintain fixed-asset master data files"
// APQC PCF 8.0, element 10829, definition: "Keeping reports up-to-date regarding fixed assets. Create a fixed assets database detailing price, life cycle, depreciation rate, resale value, installation information, usage information, etc."
// Ours, printed from the slots below, name: "Raise each request for a correction to the asset register"
// Ours, printed from the slots below, definition: "Raise each request for a correction to the asset register, so that whoever asks for a correction to the asset register gets a fair answer in time. Who asks is stated by an asset register request that activity 9.3.3.2 raises. What is asked is stated by an asset register request that activity 9.3.3.2 raises. What entitles them to it is stated by the purchase order record, the invoice record and the lease record. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the fixed asset record. It starts when an asset is added to Assets' register, an asset is changed in Assets' register, an asset is disposed of in Assets' register or a period ends. It reads the fixed asset, lease, purchase order and invoice records. It is held to the fixed-asset policy record. The finance agent performs it. It writes the request record."
export const e9_3_3_2: Element = {
  id: "9.3.3.2", level: 4, parent: E9_3_3,
  pcf_id: 10829,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.67), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: FixedAsset, words: "a correction to the asset register" }, {
    asker: proposed({ request: AssetRegisterRequest, raised_by: E9_3_3_2 }, TEMPLATE_DRAFT),
    asked: proposed({ request: AssetRegisterRequest, raised_by: E9_3_3_2 }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: PurchaseOrder }, { record: Invoice }, { record: Lease }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
