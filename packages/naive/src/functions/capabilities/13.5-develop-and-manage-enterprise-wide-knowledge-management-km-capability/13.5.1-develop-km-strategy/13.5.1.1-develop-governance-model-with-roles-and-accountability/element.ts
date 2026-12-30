import { E13_5_1, E13_5_2_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { Governance } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, KmAssessmentComputation, KmStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11100, name: "Develop governance model with roles and accountability"
// APQC PCF 8.0, element 11100, definition: "Developing a structure for the governance of the organization's collective knowledge. Gather, maintain, and make accessible the collective knowledge base. Develop a standard procedure for the conservation and perpetuation of the organization's knowledge. Create policies for the usage and maintenance of this knowledge. Establish specialized roles."
// Ours, printed from the slots below, name: "Set up the governance of what the business knows"
// Ours, printed from the slots below, definition: "Set up the governance of what the business knows, so that decisions about what the business knows are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the KM strategy decision. Who holds each decision is stated by the decision rights record. Each decision is held to the KM strategy decision. Whether the rules are kept is seen from km assessment, which activity 13.5.2.1 computes. A broken rule is answered by nothing, because nothing written says what happens when someone keeps an answer to themselves. The governance itself changes only by the decision rights record. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the goal and knowledge article records. It is held to the decision rights record. The founder performs it. It writes the process and request records. It records the KM strategy decision."
export const e13_5_1_1: Element = {
  id: "13.5.1.1", level: 4, parent: E13_5_1,
  pcf_id: 11100,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: KnowledgeArticle, words: "what the business knows" }, {
    decisions: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    watching: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    remedy: proposed({ none: "nothing written says what happens when someone keeps an answer to themselves" }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: KmStrategyDecision, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
