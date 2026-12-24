import { E6_3_2_3, E6_3_2_3_5 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ApproveOrRejectClaimDecision, CorrectiveActionRequest, CustomerServiceAgent } from "../../../../../shared/owed.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 20098, name: "Define issue"
// APQC PCF 8.0, element 20098, definition: "Defining the issue of the claim. The warranty team will look into the issue and understand whether it is covered by the claim code or if more detail is required. Field service will be scheduled to further qualify the definition of the issue and to collect more evidence."
// Ours, printed from the slots below, name: "Define each issue with the part or function a warranty claim says failed"
// Ours, printed from the slots below, definition: "Define each issue with the part or function a warranty claim says failed, so that what has gone wrong with the part or function a warranty claim says failed is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record. What puts it right is stated by the approve or reject claim decision and a corrective action request that task 6.3.2.3.5 raises. Who answers for it is stated by the support case record. That it is over is shown by the support case record. It starts when a warranty claim arrives on a support channel. It reads the support case, support policy and product records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_3_2_3_1: Element = {
  id: "6.3.2.3.1", level: 5, parent: E6_3_2_3,
  pcf_id: 20098,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.28), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "the part or function a warranty claim says failed" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed([{ decision: ApproveOrRejectClaimDecision }, { request: CorrectiveActionRequest, raised_by: E6_3_2_3_5 }], TEMPLATE_DRAFT),
    owner: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_3_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to further qualify the definition of the issue and to collect more evidence", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
