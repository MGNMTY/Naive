import { E13_6_2, E13_6_4_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ContentAuditComputation, NamingAndTaggingStandardDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 21657, name: "Determine content management requirements"
// APQC PCF 8.0, element 21657, definition: "Identifying functional, operational, governance, and compliance requirements that content management practices and solutions must satisfy across the organization."
// Ours, printed from the slots below, name: "Work out each requirement of content made for use across the business"
// Ours, printed from the slots below, definition: "Work out each requirement of content made for use across the business, so that whoever makes content made for use across the business, and whoever checks it, mean the same thing by done. What must hold is stated by the naming and tagging standard decision. Where it comes from is stated by the publication policy record. What must meet it is stated by the knowledge article record. By when it must hold is stated by nothing, because the decision gives no date by which content must meet it. That it holds is shown by content audit, which activity 13.6.4.5 computes. It is changed or dropped only by the decision rights record. It starts when a new term appears in content or the content strategy changes. It reads the knowledge article record. It is held to the term engine (EE-095) for classification terms record and the rule that an established term comes before a coined one. The capabilities agent performs it. It records the naming and tagging standard decision."
export const e13_6_2_1: Element = {
  id: "13.6.2.1", level: 4, parent: E13_6_2,
  pcf_id: 21657,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.39), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: KnowledgeArticle, words: "content made for use across the business" }, {
    must_hold: proposed({ decision: NamingAndTaggingStandardDecision }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    met_by: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    due: proposed({ none: "the decision gives no date by which content must meet it" }, TEMPLATE_DRAFT),
    check: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: NamingAndTaggingStandardDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
