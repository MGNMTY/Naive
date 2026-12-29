import { E13_6_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContentIntelligence, ContentStrategyDecision, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 21648, name: "Establish content management objectives"
// APQC PCF 8.0, element 21648, definition: "Establishing objectives for content management that enhance the organization and accessibility of enterprise content. Objectives can include curation, findability, consistency, user-centric design, lifecycle management, governance and roles, quality assurance, and measurement and evaluation."
// Ours, printed from the slots below, name: "Set each goal for the content the business keeps"
// Ours, printed from the slots below, definition: "Set each goal for the content the business keeps, so that everyone working on the content the business keeps can tell what is meant to become true, and whether it has. What is true once it is met is stated by the content strategy decision. The figure that shows it is stated by the metric record. The date it is meant for is stated by nothing, because the content strategy gives no date for each goal. Who answers for it is stated by the content strategy decision. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the intake of a new business is finished or content intelligence shows a gap. It reads the content intelligence and knowledge article records. It is held to the decision rights record. The founder performs it. It writes the project and request records. It records the content strategy decision."
export const e13_6_1_1: Element = {
  id: "13.6.1.1", level: 4, parent: E13_6_1,
  pcf_id: 21648,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: KnowledgeArticle, words: "the content the business keeps" }, {
    true_when: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    measure: proposed({ record: Metric }, TEMPLATE_DRAFT),
    due: proposed({ none: "the content strategy gives no date for each goal" }, TEMPLATE_DRAFT),
    owner: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ContentStrategyDecision, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: ContentIntelligence, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_6_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
