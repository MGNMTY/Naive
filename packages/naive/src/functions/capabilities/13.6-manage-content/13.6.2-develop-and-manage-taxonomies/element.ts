import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, EstablishedTermFirstControl, NamingAndTaggingStandardDecision, TermEngineControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ContentGroup } from "../../../../records/types/content-group.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Glossary } from "../../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ContentTermAppeared = owed("content-term-appeared", "trigger", "an event with no module yet", "a new term appears in content");
const ContentStrategyChanged = owed("content-strategy-changed", "trigger", "an event with no module yet", "the content strategy changes");

// APQC PCF 8.0, element 21656, name: "Develop and manage taxonomies"
// APQC PCF 8.0, element 21656, definition: "Developing and managing taxonomies, ontologies, and related semantic structures to classify, enrich, and relate enterprise content and knowledge assets, supporting consistent interpretation, discoverability, reuse, and advanced capabilities such as automated classification and semantic processing."
// Ours, printed from the slots below, name: "Keep the classification of content and the files that hold it"
// Ours, printed from the slots below, definition: "Keep the classification of content and the files that hold it, so that two people put the same content and the files that hold it in the same group. The groups are stated by the glossary record. Which group is part of which is stated by nothing, because the glossary lists terms and not which one sits under which. What puts a thing in a group is stated by the glossary record and the naming and tagging standard decision. Who relies on it is stated by the knowledge article record. It is changed only by the decision rights record. It starts when a new term appears in content or the content strategy changes. It reads the glossary, knowledge article and marketing brand records. It is held to the term engine (EE-095) for classification terms record and the rule that an established term comes before a coined one. The capabilities agent performs it. It writes the glossary, content group and request records. It records the naming and tagging standard decision."
export const e13_6_2: Element = {
  id: "13.6.2", level: 3, parent: E13_6,
  pcf_id: 21656,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Glossary, words: "content and the files that hold it" }, {
    groups: proposed({ record: Glossary }, TEMPLATE_DRAFT),
    order: proposed({ none: "the glossary lists terms and not which one sits under which" }, TEMPLATE_DRAFT),
    test: proposed([{ record: Glossary }, { decision: NamingAndTaggingStandardDecision }], TEMPLATE_DRAFT),
    used_by: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Glossary, type: "stored", place: "inside" },
    { record: NamingAndTaggingStandardDecision, type: "stored", place: "inside" },
    { record: ContentGroup, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Glossary, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: TermEngineControl, source: BUSINESS },
    { ref: EstablishedTermFirstControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ContentTermAppeared },
    { kind: "event", ref: ContentStrategyChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
