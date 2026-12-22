// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_6, E13_6_1_8, E13_6_4_5, E13_6_7 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, InformationTemplate, PerformanceTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Publications } from "../../../records/types/publications.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContentAuditComputation = owed("content-audit", "computation", "a computation with no module yet");
const ContentIntelligenceComputation = owed("content-intelligence", "computation", "a computation with no module yet");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const DeleteContentDecision = owed("delete-content", "decision", "a decision kind with no module yet", "delete content");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ArticleRetentionEnded = owed("article-retention-ended", "trigger", "a schedule with no module yet", "an article's retention ends");
const ArticleReviewDue = owed("article-review-due", "trigger", "a schedule with no module yet", "an article's review date falls due");

// APQC PCF 8.0, element 21683, name: "Control delivered content"
// APQC PCF 8.0, element 21683, definition: "Controlling the use, evaluation, retention, and disposition of delivered content to ensure continued relevance, compliance, and value over time. Includes monitoring content quality and semantic coherence."
// Ours, printed from the slots below, name: "Run the process for reviewing articles in use and retiring old ones"
// Ours, printed from the slots below, definition: "Run the process for reviewing articles in use and retiring old ones, so that reviewing articles in use and retiring old ones comes out the same way each time, whoever does the work. What starts it is stated by the knowledge article record. What it takes in is stated by the knowledge article record, the publications record and the obligation record. The steps are stated by the access and retention decision. The rules it is held to are stated by the access and retention decision and the obligation record. What comes out is stated by the knowledge article record and the publications record. Whether it goes right is seen from content audit, which activity 13.6.4.5 computes. Who answers for it is stated by the knowledge article record. It starts when an article's review date falls due or an article's retention ends. It reads the knowledge article, publications and obligation records. It is held to the access and retention record. The capabilities agent performs it. It writes the knowledge article and publications records. It records the delete content decision."
export const e13_6_7: Element = {
  id: "13.6.7", level: 3, parent: E13_6,
  pcf_id: 21683,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: KnowledgeArticle, words: "reviewing articles in use and retiring old ones" }, {
    start: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    uses: proposed([{ record: KnowledgeArticle }, { record: Publications }, { record: Obligation }], TEMPLATE_DRAFT),
    steps: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    rules: proposed([{ decision: AccessAndRetentionDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    result: proposed([{ record: KnowledgeArticle }, { record: Publications }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Publications, type: "stored", place: "inside" },
    { record: DeleteContentDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ArticleReviewDue },
    { kind: "schedule", ref: ArticleRetentionEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure continued relevance", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21686, name: "Evaluate content"
// APQC PCF 8.0, element 21686, definition: "Evaluating content usage, effectiveness, and relevance to inform updates, improvements, or retirement decisions."
// Ours, printed from the slots below, name: "Evaluate the performance of each article in use"
// Ours, printed from the slots below, definition: "Evaluate the performance of each article in use, so that where each article in use falls short is seen while there is still time to act. What was expected is stated by nothing, because nobody has set how often an article should be used. What happened is stated by the knowledge article record and the publications record. How far apart the two are is content intelligence, which activity 13.6.1.8 computes. Why they differ is stated by nothing, because the article counts its use and not why it is used or passed over. What is done about it is stated by the knowledge article record. It starts when an article's review date falls due or an article's retention ends. It reads the knowledge article and publications records. It is held to the access and retention record. The capabilities agent performs it. It writes the knowledge article record."
export const e13_6_7_1: Element = {
  id: "13.6.7.1", level: 4, parent: E13_6_7,
  pcf_id: 21686,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: KnowledgeArticle, words: "each article in use" }, {
    expected: proposed({ none: "nobody has set how often an article should be used" }, TEMPLATE_DRAFT),
    happened: proposed([{ record: KnowledgeArticle }, { record: Publications }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "the article counts its use and not why it is used or passed over" }, TEMPLATE_DRAFT),
    answer: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to inform updates , improvements , or retirement decisions", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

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
