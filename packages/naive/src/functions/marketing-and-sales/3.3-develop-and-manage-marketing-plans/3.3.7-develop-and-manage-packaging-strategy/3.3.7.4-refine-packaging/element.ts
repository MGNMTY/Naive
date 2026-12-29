import { E3_3_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PackagingStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10181, name: "Refine packaging"
// APQC PCF 8.0, element 10181, definition: "Fine-tuning the packaging that has been developed and tested using insights gleaned from feedback."
// Ours, printed from the slots below, name: "Make each change to a package that customers have already used"
// Ours, printed from the slots below, definition: "Make each change to a package that customers have already used, so that a package that customers have already used is altered on purpose, and what depended on the old way still works. What is altered is stated by the packaging strategy decision. Why it is made is stated by the support case record. Whom and what it touches is stated by the product record. What could go wrong is stated by nothing, because no record says what could go wrong when a known package is altered. How it is undone is stated by the packaging strategy decision. It is approved only by the decision rights record. That it took hold is shown by the support case record. It starts when a product is added, a test says the packaging fails or feedback says the packaging fails. It reads the packaging strategy, decision record and support case records. It is held to the decision rights record. The founder performs it. It writes the decision record record. It records the packaging strategy decision."
export const e3_3_7_4: Element = {
  id: "3.3.7.4", level: 4, parent: E3_3_7,
  pcf_id: 10181,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Product, words: "a package that customers have already used" }, {
    from_to: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    reason: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    touches: proposed({ record: Product }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a known package is altered" }, TEMPLATE_DRAFT),
    back: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PackagingStrategyDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PackagingStrategyDecision, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_3_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
