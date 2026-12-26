import { E3_3_3, E3_3_3_10 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, RegulatoryApprovalRequest } from "../../../../shared/owed.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 17684, name: "Achieve regulatory approval for pricing"
// APQC PCF 8.0, element 17684, definition: "Obtaining internal price approvals and governmental approvals that are required for licensed products and for products that can be reimbursed by the government."
// Ours, printed from the slots below, name: "Raise each request for approval of a price the law controls"
// Ours, printed from the slots below, definition: "Raise each request for approval of a price the law controls, so that whoever asks for approval of a price the law controls gets a fair answer in time. Who asks is stated by a regulatory approval request that activity 3.3.3.10 raises. What is asked is stated by a regulatory approval request that activity 3.3.3.10 raises and the price list record. What entitles them to it is stated by nothing, because no record says which law lets the business charge a controlled price. Who may answer it is stated by nothing, because the request does not name the authority that approves the price. By when it is answered is stated by nothing, because the request has no date by which it must be answered. The answer, and why, is stated by a regulatory approval request that activity 3.3.3.10 raises. It starts when the price list record is written. It reads the price list and product records. It is held to the decision record and decision rights records. The marketing and sales agent performs it. It writes the request record. It raises a regulatory approval request."
export const e3_3_3_10: Element = {
  id: "3.3.3.10", level: 4, parent: E3_3_3,
  pcf_id: 17684,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.63), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: E3_3_3_10, words: "approval of a price the law controls" }, {
    asker: proposed({ request: RegulatoryApprovalRequest, raised_by: E3_3_3_10 }, TEMPLATE_DRAFT),
    asked: proposed([{ request: RegulatoryApprovalRequest, raised_by: E3_3_3_10 }, { record: PriceList }], TEMPLATE_DRAFT),
    entitled: proposed({ none: "no record says which law lets the business charge a controlled price" }, TEMPLATE_DRAFT),
    answered_by: proposed({ none: "the request does not name the authority that approves the price" }, TEMPLATE_DRAFT),
    due: proposed({ none: "the request has no date by which it must be answered" }, TEMPLATE_DRAFT),
    answer: proposed({ request: RegulatoryApprovalRequest, raised_by: E3_3_3_10 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RegulatoryApprovalRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
