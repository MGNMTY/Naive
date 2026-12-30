import { E13_6_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AccessRight } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21661, name: "Define content access controls"
// APQC PCF 8.0, element 21661, definition: "Defining rules and permissions that govern who can create, view, modify, and distribute content to protect sensitive information and support appropriate access."
// Ours, printed from the slots below, name: "Define the access rights to each kind of content"
// Ours, printed from the slots below, definition: "Define the access rights to each kind of content, so that only those who need each kind of content can reach it, and only while they need it. Who holds it is stated by the permission record. What they may do is stated by the access and retention decision. What they need it for is stated by the access and retention decision. They prove who they are by nothing, because the decision names groups of readers and not how they prove who they are. It is granted only by the decision rights record. When it ends is stated by nothing, because the decision does not say when a reader's access ends. It starts when a new kind of content is added, an obligation is added or a connection is added. It reads the knowledge sources and obligation records. It is held to the rule that a person chooses the system of record and the rule that a box lives only on the Naive platform. The founder performs it. It writes the request record. It records the access and retention decision."
export const e13_6_3_1: Element = {
  id: "13.6.3.1", level: 4, parent: E13_6_3,
  pcf_id: 21661,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AccessRight, { of: KnowledgeArticle, words: "each kind of content" }, {
    who: proposed({ record: Permission }, TEMPLATE_DRAFT),
    may: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    because: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    proved: proposed({ none: "the decision names groups of readers and not how they prove who they are" }, TEMPLATE_DRAFT),
    granted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    ends: proposed({ none: "the decision does not say when a reader's access ends" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: AccessAndRetentionDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to protect sensitive information and support appropriate access", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
