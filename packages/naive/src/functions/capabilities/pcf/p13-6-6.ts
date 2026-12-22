// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_6, E13_6_6, E13_6_7 } from "./handles.ts";
import { E12_5_5 } from "../../external-relationships/pcf/handles.ts";
import { E7_8_3 } from "../../human-capital/pcf/handles.ts";
import { E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, DecisionTemplate, InformationTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../records/types/knowledge-sources.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../records/types/publications.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ArticleDrafted = owed("article-drafted", "trigger", "an event with no module yet", "an article is drafted");

// APQC PCF 8.0, element 21679, name: "Deliver approved content"
// APQC PCF 8.0, element 21679, definition: "Delivering approved content to intended audiences through appropriate channels, repositories, or platforms in accordance with defined standards and controls."
// Ours, printed from the slots below, name: "Run the process for getting a finished article to its readers"
// Ours, printed from the slots below, definition: "Run the process for getting a finished article to its readers, so that getting a finished article to its readers comes out the same way each time, whoever does the work. What starts it is stated by the knowledge article record. What it takes in is stated by the knowledge article record and the knowledge sources record. The steps are stated by the publication policy record. The rules it is held to are stated by the publication policy record and the access and retention decision. What comes out is stated by the publications record. Whether it goes right is seen from the publications record. Who answers for it is stated by the publication policy record. It starts when an article is drafted. It reads the knowledge article and knowledge sources records. It is held to the publication policy and access and retention records. The founder performs it. It writes the knowledge article and publications records."
export const e13_6_6: Element = {
  id: "13.6.6", level: 3, parent: E13_6,
  pcf_id: 21679,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: KnowledgeArticle, words: "getting a finished article to its readers" }, {
    start: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    uses: proposed([{ record: KnowledgeArticle }, { record: KnowledgeSources }], TEMPLATE_DRAFT),
    steps: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    rules: proposed([{ record: PublicationPolicy }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    result: proposed({ record: Publications }, TEMPLATE_DRAFT),
    watched: proposed({ record: Publications }, TEMPLATE_DRAFT),
    owner: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Publications, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: AccessAndRetentionDecision, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ArticleDrafted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_7,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E7_8_3,"kind":"input"},{"to":E12_5_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21680, name: "Assess and approve content"
// APQC PCF 8.0, element 21680, definition: "Reviewing content to confirm accuracy, quality, compliance, and readiness prior to approval for distribution or use."
// Ours, printed from the slots below, name: "Make the decision about whether an article may be used"
// Ours, printed from the slots below, definition: "Make the decision about whether an article may be used, so that the choice about whether an article may be used is made once, by the one who may make it, for reasons that can be read later. The question is stated by the knowledge article record. What could be chosen is stated by the knowledge article record. The options are judged by the publication policy record. What is known about each option is stated by the knowledge article record. Who may decide is stated by the decision rights record. What follows from it is stated by the publications record. It starts when an article is drafted. It reads the knowledge article record. It is held to the publication policy record. The founder performs it. It writes the knowledge article record."
export const e13_6_6_1: Element = {
  id: "13.6.6.1", level: 4, parent: E13_6_6,
  pcf_id: 21680,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: KnowledgeArticle, words: "whether an article may be used" }, {
    question: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    options: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    criteria: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Publications }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_6_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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
