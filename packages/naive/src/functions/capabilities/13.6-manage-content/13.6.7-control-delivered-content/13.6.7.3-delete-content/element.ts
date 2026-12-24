import { E13_6_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, DeleteContentDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";

// APQC PCF 8.0, element 21688, name: "Delete content"
// APQC PCF 8.0, element 21688, definition: "Deleting content that has reached the end of its retention period and is no longer required, in accordance with defined policies and controls."
// Ours, printed from the slots below, name: "Make the decision about deleting an article for good"
// Ours, printed from the slots below, definition: "Make the decision about deleting an article for good, so that the choice about deleting an article for good is made once, by the one who may make it, for reasons that can be read later. The question is stated by the delete content decision. What could be chosen is stated by the delete content decision. The options are judged by the access and retention decision and the obligation record. What is known about each option is stated by the knowledge article record. Who may decide is stated by the decision rights record. What follows from it is stated by the knowledge article record and the delete content decision. It starts when an article's review date falls due or an article's retention ends. It reads the knowledge article and obligation records. It is held to the access and retention record. The founder performs it. It writes the knowledge article record. It records the delete content decision."
export const e13_6_7_3: Element = {
  id: "13.6.7.3", level: 4, parent: E13_6_7,
  pcf_id: 21688,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: KnowledgeArticle, words: "deleting an article for good" }, {
    question: proposed({ decision: DeleteContentDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: DeleteContentDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ decision: AccessAndRetentionDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: KnowledgeArticle }, { decision: DeleteContentDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: DeleteContentDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
