import { E13_6_2, E13_6_4_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContentAuditComputation, Founder, NamingAndTaggingStandardDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Glossary } from "../../../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21659, name: "Define file naming standards and tagging requirements"
// APQC PCF 8.0, element 21659, definition: "Defining standardized conventions for naming, versioning, and tagging digital files and content assets to support consistency, findability, and compliance across the organization. Establish required metadata elements and tagging structures aligned with enterprise taxonomies, information architecture, and regulatory or operational needs."
// Ours, printed from the slots below, name: "Write the policy on naming and tagging files"
// Ours, printed from the slots below, definition: "Write the policy on naming and tagging files, so that every case of naming and tagging files is decided the same way, without asking each time. The rules are stated by the naming and tagging standard decision. Whom and what they bind is stated by the knowledge article record and the marketing brand record. The figures it fixes are stated by nothing, because a rule about names and tags fixes no figures. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from content audit, which activity 13.6.4.5 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the decision gives no date for reading it again. It starts when the glossary record is written. It reads the glossary, knowledge article and marketing brand records. It is held to the term engine (EE-095) for classification terms record and the rule that an established term comes before a coined one. The founder performs it. It writes the request record. It records the naming and tagging standard decision."
export const e13_6_2_3: Element = {
  id: "13.6.2.3", level: 4, parent: E13_6_2,
  pcf_id: 21659,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: KnowledgeArticle, words: "naming and tagging files" }, {
    rules: proposed({ decision: NamingAndTaggingStandardDecision }, TEMPLATE_DRAFT),
    binds: proposed([{ record: KnowledgeArticle }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    limits: proposed({ none: "a rule about names and tags fixes no figures" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the decision gives no date for reading it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: NamingAndTaggingStandardDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Glossary, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support consistency", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
