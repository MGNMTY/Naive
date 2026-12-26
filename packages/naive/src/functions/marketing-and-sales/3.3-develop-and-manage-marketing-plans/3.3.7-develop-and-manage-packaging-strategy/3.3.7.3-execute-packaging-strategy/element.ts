import { E3_3_7, E3_3_7_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PackagingOnProductRequest, PackagingStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10180, name: "Execute packaging strategy"
// APQC PCF 8.0, element 10180, definition: "Implementing the final packaging. Put into action the packaging strategy in light of the insights accumulated from testing various options."
// Ours, printed from the slots below, name: "Put in place each change to a product's package"
// Ours, printed from the slots below, definition: "Put in place each change to a product's package, so that a product's package is altered on purpose, and what depended on the old way still works. What is altered is stated by the packaging strategy decision and a packaging on product request that activity 3.3.7.3 raises. Why it is made is stated by the packaging strategy decision. Whom and what it touches is stated by the product record. What could go wrong is stated by nothing, because no record says what could go wrong when a product gets a new package. How it is undone is stated by nothing, because no record says how the old package would be brought back. It is approved only by the decision rights record. That it took hold is shown by a packaging on product request that activity 3.3.7.3 raises. It starts when the packaging strategy decision is taken or the decision record record is written. It reads the packaging strategy, decision record and product records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the request record. It raises a packaging on product request."
export const e3_3_7_3: Element = {
  id: "3.3.7.3", level: 4, parent: E3_3_7,
  pcf_id: 10180,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.49), content: proposed("put in place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Product, words: "a product's package" }, {
    from_to: proposed([{ decision: PackagingStrategyDecision }, { request: PackagingOnProductRequest, raised_by: E3_3_7_3 }], TEMPLATE_DRAFT),
    reason: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    touches: proposed({ record: Product }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a product gets a new package" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how the old package would be brought back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ request: PackagingOnProductRequest, raised_by: E3_3_7_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PackagingOnProductRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PackagingStrategyDecision, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
