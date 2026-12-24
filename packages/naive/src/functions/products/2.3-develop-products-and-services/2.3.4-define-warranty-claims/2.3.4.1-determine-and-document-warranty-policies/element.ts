import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_4 } from "../../../handles.ts";
import { ProductsAgent, WarrantyPerformanceComputation, WarrantyPolicy, WarrantyPromiseDecision } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 16893, name: "Determine and document warranty policies"
// APQC PCF 8.0, element 16893, definition: "Establishing warranty policies to assure customers that the company will guarantee its warranties that it issues."
// Ours, printed from the slots below, name: "Write the policy on what a warranty covers and for how long"
// Ours, printed from the slots below, definition: "Write the policy on what a warranty covers and for how long, so that every case of what a warranty covers and for how long is decided the same way, without asking each time. The rules are stated by the warranty policy record and the warranty promise decision. Whom and what they bind is stated by the warranty policy record and the product record. The figures it fixes are stated by the warranty policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from warranty performance, which activity 6.5.4.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the warranty policy is opened again when claims cross a line, and no date is set. It starts when a capability is about to launch or warranty claims cross a line. It reads the warranty policy, product, product capability, bug, obligation, risk, support policy and money summary records. It is held to the obligation record. The products agent performs it. It writes the warranty policy record. It records the warranty promise decision."
export const e2_3_4_1: Element = {
  id: "2.3.4.1", level: 4, parent: E2_3_4,
  pcf_id: 16893,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: WarrantyPolicy, words: "what a warranty covers and for how long" }, {
    rules: proposed([{ record: WarrantyPolicy }, { decision: WarrantyPromiseDecision }], TEMPLATE_DRAFT),
    binds: proposed([{ record: WarrantyPolicy }, { record: Product }], TEMPLATE_DRAFT),
    limits: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: WarrantyPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the warranty policy is opened again when claims cross a line, and no date is set" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WarrantyPolicy, type: "stored", place: "inside" },
    { record: WarrantyPromiseDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E2_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
