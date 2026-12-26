import { E3_3_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PackagingStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PreRegistration } from "../../../../../records/types/pre-registration.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 10179, name: "Test packaging options"
// APQC PCF 8.0, element 10179, definition: "Piloting the packaged products/services in the market with a test audience. Create trial runs using techniques such as focus groups of the final product, wrapped and bundled."
// Ours, printed from the slots below, name: "Carry out the assessment of each package option"
// Ours, printed from the slots below, definition: "Carry out the assessment of each package option, so that whether each package option is good enough is known from evidence, and something is done about it. What is looked at is stated by the packaging strategy decision. It is held against the segment record and the product record. The evidence is stated by the packaging strategy decision. What was found is stated by the packaging strategy decision. Who judges is stated by the decision rights record. What is done about it is stated by the packaging strategy decision. It starts when a product is added, a test says the packaging fails or feedback says the packaging fails. It reads the packaging strategy, decision record, pre registration, product and segment records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the decision record record. It records the packaging strategy decision."
export const e3_3_7_2: Element = {
  id: "3.3.7.2", level: 4, parent: E3_3_7,
  pcf_id: 10179,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: PackagingStrategyDecision, words: "each package option" }, {
    of: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    against: proposed([{ record: Segment }, { record: Product }], TEMPLATE_DRAFT),
    evidence: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    found: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: PackagingStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PackagingStrategyDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PackagingStrategyDecision, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: PreRegistration, place: "inside" },
    { record: Product, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
