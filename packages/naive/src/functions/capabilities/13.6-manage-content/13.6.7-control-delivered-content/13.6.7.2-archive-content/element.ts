import { E13_6_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CapabilitiesAgent } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Publications } from "../../../../../records/types/publications.record.ts";

// APQC PCF 8.0, element 21687, name: "Archive content"
// APQC PCF 8.0, element 21687, definition: "Archiving content that is no longer actively used but must be retained to meet governance, legal, or historical requirements."
// Ours, printed from the slots below, name: "Archive the information about what each retired article answered"
// Ours, printed from the slots below, definition: "Archive the information about what each retired article answered, so that anyone who may see it can rely on what is on record about what each retired article answered. What it says is stated by the knowledge article record. Where it comes from is stated by the knowledge article record. What it is used for is stated by the obligation record. That it is right is shown by the knowledge article record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision and the obligation record. It starts when an article's review date falls due or an article's retention ends. It reads the knowledge article, publications and obligation records. It is held to the access and retention record. The capabilities agent performs it. It writes the knowledge article and publications records."
export const e13_6_7_2: Element = {
  id: "13.6.7.2", level: 4, parent: E13_6_7,
  pcf_id: 21687,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("archive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: KnowledgeArticle, words: "what each retired article answered" }, {
    holds: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    source: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    correct: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed([{ decision: AccessAndRetentionDecision }, { record: Obligation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Publications, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet governance", DEFINITION_CUE, 0.8, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
