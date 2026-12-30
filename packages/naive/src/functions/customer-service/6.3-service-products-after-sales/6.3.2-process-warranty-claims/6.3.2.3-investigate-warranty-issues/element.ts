import { E6_3_2, E6_3_2_3_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CorrectiveActionRequest, CustomerServiceAgent, FieldServiceAndPartRequest } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../../records/types/returned-item.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";

// APQC PCF 8.0, element 20097, name: "Investigate warranty issues"
// APQC PCF 8.0, element 20097, definition: "Executing investigational and analysis of warranty claims. This involves notification and definition of a warranty issue, includes the scheduling of a field service agent to perform further investigation; the request and receipt of defective parts; and diagnosis/root cause analysis. This concludes with the receipt of the result and recommendation for corrective action."
// Ours, printed from the slots below, name: "Investigate each issue with a product claimed under warranty"
// Ours, printed from the slots below, definition: "Investigate each issue with a product claimed under warranty, so that what has gone wrong with a product claimed under warranty is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record and the bug record. What puts it right is stated by a corrective action request that task 6.3.2.3.5 raises. Who answers for it is stated by the support case record. That it is over is shown by the support case record. It starts when a warranty claim arrives on a support channel. It reads the support case, support policy, product, bug, return authorisation and decision record records. It is held to the support policy record. The customer service agent performs it. It writes the support case, warranty claim and returned item records. It raises a field service and part request and a corrective action request."
export const e6_3_2_3: Element = {
  id: "6.3.2.3", level: 4, parent: E6_3_2,
  pcf_id: 20097,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: Product, words: "a product claimed under warranty" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    fix: proposed({ request: CorrectiveActionRequest, raised_by: E6_3_2_3_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: FieldServiceAndPartRequest, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
    { record: WarrantyClaim, type: "stored", place: "inside" },
    { record: ReturnedItem, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
