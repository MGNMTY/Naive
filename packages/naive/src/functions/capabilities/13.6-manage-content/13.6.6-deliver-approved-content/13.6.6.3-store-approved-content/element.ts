import { E13_6_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, Founder } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";

// APQC PCF 8.0, element 21682, name: "Store approved content"
// APQC PCF 8.0, element 21682, definition: "Storing approved content in designated repositories to support controlled access, retrieval, and lifecycle management."
// Ours, printed from the slots below, name: "Store the information about what each approved article answers"
// Ours, printed from the slots below, definition: "Store the information about what each approved article answers, so that anyone who may see it can rely on what is on record about what each approved article answers. What it says is stated by the knowledge article record. Where it comes from is stated by the knowledge article record. What it is used for is stated by the knowledge article record. That it is right is shown by the knowledge article record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when an article is drafted. It reads the knowledge article and knowledge sources records. It is held to the access and retention record. The founder performs it. It writes the knowledge article record."
export const e13_6_6_3: Element = {
  id: "13.6.6.3", level: 4, parent: E13_6_6,
  pcf_id: 21682,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("store", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: KnowledgeArticle, words: "what each approved article answers" }, {
    holds: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    source: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    used_for: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    correct: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support controlled access", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
