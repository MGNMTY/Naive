import { E13_6_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EstablishedTermFirstControl, TermEngineControl } from "../../../../shared/owed.ts";
import { ContentGroup } from "../../../../../records/types/content-group.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Glossary } from "../../../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";

// APQC PCF 8.0, element 21658, name: "Define content taxonomies"
// APQC PCF 8.0, element 21658, definition: "Establishing content metadata structures that function as a common classification language by defining hierarchical categories and attributes used to organize and relate content, ensuring consistency across formats, business areas, and locations and supporting discoverability and semantic enrichment."
// Ours, printed from the slots below, name: "Define the classification of content topics"
// Ours, printed from the slots below, definition: "Define the classification of content topics, so that two people put the same content topics in the same group. The groups are stated by the glossary record. Which group is part of which is stated by nothing, because the glossary lists terms and not which one sits under which. What puts a thing in a group is stated by the glossary record. Who relies on it is stated by the knowledge article record. It is changed only by the decision rights record. It starts when a new term appears in content or the content strategy changes. It reads the glossary and knowledge article records. It is held to the term engine (EE-095) for classification terms record and the rule that an established term comes before a coined one. The capabilities agent performs it. It writes the glossary and content group records."
export const e13_6_2_2: Element = {
  id: "13.6.2.2", level: 4, parent: E13_6_2,
  pcf_id: 21658,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ClassificationTemplate, { of: Glossary, words: "content topics" }, {
    groups: proposed({ record: Glossary }, TEMPLATE_DRAFT),
    order: proposed({ none: "the glossary lists terms and not which one sits under which" }, TEMPLATE_DRAFT),
    test: proposed({ record: Glossary }, TEMPLATE_DRAFT),
    used_by: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: Glossary, type: "stored", place: "inside" }, { record: ContentGroup, type: "stored", place: "inside" }],
  output_types: ["stored"],
  inputs: proposed([
    { record: Glossary, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: TermEngineControl, source: E13_6_2 },
    { ref: EstablishedTermFirstControl, source: E13_6_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to organize and relate content , ensuring consistency across formats , business areas , and locations and supporting discoverability and semantic enrichment", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
