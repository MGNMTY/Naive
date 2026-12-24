import { E13_6_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../../../records/types/publications.record.ts";

// APQC PCF 8.0, element 21681, name: "Publish approved content"
// APQC PCF 8.0, element 21681, definition: "Publishing approved content to designated locations or channels to make it available to intended users."
// Ours, printed from the slots below, name: "Send out the communication about an approved article"
// Ours, printed from the slots below, definition: "Send out the communication about an approved article, so that the people an approved article matters to know what they need to know, in time to use it. Whom it is for is stated by the knowledge article record and the publication policy record. What it says is stated by the knowledge article record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the publications record. What it changed is seen from the knowledge article record. It goes out only once approved by the publications record. It starts when the knowledge article record is written. It reads the knowledge article record. It is held to the publication policy record. The founder performs it. It writes the publications record."
export const e13_6_6_2: Element = {
  id: "13.6.6.2", level: 4, parent: E13_6_6,
  pcf_id: 21681,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.45), content: proposed("send out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Publications, words: "an approved article" }, {
    audience: proposed([{ record: KnowledgeArticle }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    message: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: Publications }, TEMPLATE_DRAFT),
    effect: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: Publications }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Publications, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_6_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make it available to intended users", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
