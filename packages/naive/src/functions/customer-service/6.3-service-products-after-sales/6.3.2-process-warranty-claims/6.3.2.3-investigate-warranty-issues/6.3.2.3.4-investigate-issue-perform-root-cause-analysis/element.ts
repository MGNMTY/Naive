import { E6_3_2_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerServiceAgent } from "../../../../../shared/owed.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { DecisionRecord } from "../../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { ReturnAuthorisation } from "../../../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../../../records/types/returned-item.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../../../records/types/warranty-claim.record.ts";

// APQC PCF 8.0, element 20099, name: "Investigate issue/perform root cause analysis"
// APQC PCF 8.0, element 20099, definition: "Investigating claims by an appropriate functional representative. Once the issue has been clearly defined and diagnosed and a recommendation for corrective action is determined, it will be provided to the warranty management team."
// Ours, printed from the slots below, name: "Find the knowledge about why a product claimed under warranty failed"
// Ours, printed from the slots below, definition: "Find the knowledge about why a product claimed under warranty failed, so that what was learned about why a product claimed under warranty failed is used by those who were not there. What was learned is stated by the support case record and the bug record. That it is so is shown by the support case record. When it applies is stated by the product record and the bug record. Who knows it is stated by nothing, because the case holds the finding and not who made it. Others find it through the support case record and the bug record. When it stops being true is stated by the bug record. It starts when a warranty claim arrives on a support channel. It reads the support case, product, bug, warranty claim, return authorisation and decision record records. It is held to the support policy record. The customer service agent performs it. It writes the support case and returned item records."
export const e6_3_2_3_4: Element = {
  id: "6.3.2.3.4", level: 5, parent: E6_3_2_3,
  pcf_id: 20099,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: Bug, words: "why a product claimed under warranty failed" }, {
    learned: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    shown_by: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    applies: proposed([{ record: Product }, { record: Bug }], TEMPLATE_DRAFT),
    holder: proposed({ none: "the case holds the finding and not who made it" }, TEMPLATE_DRAFT),
    reached: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    stale_when: proposed({ record: Bug }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: ReturnedItem, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: WarrantyClaim, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
