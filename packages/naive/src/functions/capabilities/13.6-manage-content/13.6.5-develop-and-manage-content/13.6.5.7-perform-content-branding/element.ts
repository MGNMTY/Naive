import { E13_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { ContentReview } from "../../../../../records/types/content-review.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";

// APQC PCF 8.0, element 21677, name: "Perform content branding"
// APQC PCF 8.0, element 21677, definition: "Applying branding elements and standards to content to ensure consistent identity, presentation, and alignment with organizational guidelines."
// Ours, printed from the slots below, name: "Make each change to an article's look and voice"
// Ours, printed from the slots below, definition: "Make each change to an article's look and voice, so that an article's look and voice is altered on purpose, and what depended on the old way still works. What is altered is stated by the knowledge article record. Why it is made is stated by the marketing brand record. Whom and what it touches is stated by the knowledge article record. What could go wrong is stated by nothing, because no risk is written down for a change of look or voice. How it is undone is stated by nothing, because the article has no field that says how an edit is undone. It is approved only by the decision rights record. That it took hold is shown by nothing, because the article has no field that says it was checked against the brand. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article and marketing brand records. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article and content review records."
export const e13_6_5_7: Element = {
  id: "13.6.5.7", level: 4, parent: E13_6_5,
  pcf_id: 21677,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: KnowledgeArticle, words: "an article's look and voice" }, {
    from_to: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reason: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
    touches: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no risk is written down for a change of look or voice" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the article has no field that says how an edit is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ none: "the article has no field that says it was checked against the brand" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }, { record: ContentReview, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure consistent identity", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
