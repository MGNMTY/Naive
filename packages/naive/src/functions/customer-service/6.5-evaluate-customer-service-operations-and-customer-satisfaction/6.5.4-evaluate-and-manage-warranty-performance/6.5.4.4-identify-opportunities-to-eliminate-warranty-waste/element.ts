import { E6_5_4, E6_5_4_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, WarrantyChangeDecision, WarrantyPerformance, WarrantyPerformanceComputation, WarrantyPolicy } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 12674, name: "Identify opportunities to eliminate warranty waste"
// APQC PCF 8.0, element 12674, definition: "Finding ways to phase out unused or seldom used warranties."
// Ours, printed from the slots below, name: "Propose each change to any warranty that customers seldom use"
// Ours, printed from the slots below, definition: "Propose each change to any warranty that customers seldom use, so that any warranty that customers seldom use is altered on purpose, and what depended on the old way still works. What is altered is stated by the warranty change decision. Why it is made is stated by warranty performance, which activity 6.5.4.2 computes and the support case record. Whom and what it touches is stated by the product record, the warranty policy record and the support policy record. What could go wrong is stated by nothing, because no record says what dropping a warranty could upset. How it is undone is stated by nothing, because no record says how a dropped warranty is brought back. It is approved only by the decision rights record. That it took hold is shown by warranty performance, which activity 6.5.4.2 computes. It starts when the warranty performance record is written or the metric reading record is written. It reads the warranty performance, support case, product and metric reading records. It is held to the decision rights record. The founder performs it. It writes the decision record record. It records the warranty change decision."
export const e6_5_4_4: Element = {
  id: "6.5.4.4", level: 4, parent: E6_5_4,
  pcf_id: 12674,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.47), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: WarrantyChangeDecision, words: "any warranty that customers seldom use" }, {
    from_to: proposed({ decision: WarrantyChangeDecision }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, { record: SupportCase }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Product }, { record: WarrantyPolicy }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what dropping a warranty could upset" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a dropped warranty is brought back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: WarrantyPerformanceComputation, from: E6_5_4_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WarrantyChangeDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPerformance, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
