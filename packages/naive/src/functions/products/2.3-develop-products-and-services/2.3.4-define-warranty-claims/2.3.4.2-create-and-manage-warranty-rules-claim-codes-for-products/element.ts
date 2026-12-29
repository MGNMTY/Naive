import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate, PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_4 } from "../../../handles.ts";
import { ProductsAgent, WarrantyPerformanceComputation, WarrantyPolicy } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { WarrantyClaimCode } from "../../../../../records/types/warranty-claim-code.record.ts";

// APQC PCF 8.0, element 16890, name: "Create and manage warranty rules/claim codes for products"
// APQC PCF 8.0, element 16890, definition: "Establishing and maintaining claims processing and routing rules. Establish and maintain claims processing and routing rules for product warranties, coverage lists, repair, fault, trouble codes, repair time setup, and warranty policy registration. This also includes rolling out the codes and rules, and the improvements/updates to these rules and codes via systematic updates."
// Ours, printed from the slots below, name: "Write and keep up the policy on how a warranty claim is handled"
// Ours, printed from the slots below, definition: "Write and keep up the policy on how a warranty claim is handled, so that every case of how a warranty claim is handled is decided the same way, without asking each time. The rules are stated by the warranty policy record. Whom and what they bind is stated by the warranty policy record and the support policy record. The figures it fixes are stated by the warranty policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from warranty performance, which activity 6.5.4.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the warranty policy is opened again when claims cross a line, and no date is set. Its other object is the classification of faults that customers claim for, so that two people put the same faults that customers claim for in the same group. The groups are stated by the warranty policy record. Which group is part of which is stated by nothing, because no record says whether one claim code sits under another. What puts a thing in a group is stated by the warranty policy record. Who relies on it is stated by the support case record. It is changed only by the decision rights record. It starts when a capability is about to launch or warranty claims cross a line. It reads the warranty policy, product, support policy, support case and bug records. It is held to the obligation and publication policy records. The products agent performs it. It writes the warranty policy and warranty claim code records."
export const e2_3_4_2: Element = {
  id: "2.3.4.2", level: 4, parent: E2_3_4,
  pcf_id: 16890,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("write and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: SupportCase, words: "how a warranty claim is handled" }, {
    rules: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    binds: proposed([{ record: WarrantyPolicy }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    limits: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: WarrantyPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the warranty policy is opened again when claims cross a line, and no date is set" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ClassificationTemplate, { of: WarrantyPolicy, words: "faults that customers claim for" }, {
      groups: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
      order: proposed({ none: "no record says whether one claim code sits under another" }, TEMPLATE_DRAFT),
      test: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
      used_by: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  // Declared, not proposed: that this activity writes warranty-claim-code was agreed on 2026-12-26 (docs/master/builds/products-record-types.json).
  outputs: [
    { record: WarrantyPolicy, type: "stored", place: "inside" },
    { record: WarrantyClaimCode, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
