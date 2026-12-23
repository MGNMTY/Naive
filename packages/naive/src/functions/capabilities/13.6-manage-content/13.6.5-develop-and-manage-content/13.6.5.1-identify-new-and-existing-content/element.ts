import { E13_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 21671, name: "Identify new and existing content"
// APQC PCF 8.0, element 21671, definition: "Identifying content needs and existing content assets to support reuse, updates, and alignment with organizational requirements."
// Ours, printed from the slots below, name: "Collect each idea for an article to write or bring up to date"
// Ours, printed from the slots below, definition: "Collect each idea for an article to write or bring up to date, so that a good idea for an article to write or bring up to date is not lost, and a weak one is dropped early. The thing itself is stated by the support case record, the project record and the postmortem record. Who had it is stated by the support case record. The need it would meet is stated by the support case record. What it could be worth is stated by the knowledge article record. The cheapest way to find out is stated by nothing, because an article is short enough to write without a test first. Whether it is taken up, kept or dropped is stated by the knowledge article record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article, support case, project and postmortem records. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article record."
export const e13_6_5_1: Element = {
  id: "13.6.5.1", level: 4, parent: E13_6_5,
  pcf_id: 21671,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("collect", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: KnowledgeArticle, words: "an article to write or bring up to date" }, {
    what: proposed([{ record: SupportCase }, { record: Project }, { record: Postmortem }], TEMPLATE_DRAFT),
    from: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    need: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    worth: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    test: proposed({ none: "an article is short enough to write without a test first" }, TEMPLATE_DRAFT),
    fate: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Project, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support reuse", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
