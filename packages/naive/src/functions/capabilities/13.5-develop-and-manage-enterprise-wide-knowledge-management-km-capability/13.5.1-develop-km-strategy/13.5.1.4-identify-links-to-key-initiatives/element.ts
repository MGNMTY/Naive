import { E13_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmStrategyDecision } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 11104, name: "Identify links to key initiatives"
// APQC PCF 8.0, element 11104, definition: "Identifying any links that exist between the strategy for knowledge management and any other functional areas. Determine any correlations that exist between the strategic road map for the knowledge management and any other functional areas. Study each function's/unit's attributes."
// Ours, printed from the slots below, name: "Identify each need of the main initiatives that shared knowledge can meet"
// Ours, printed from the slots below, definition: "Identify each need of the main initiatives that shared knowledge can meet, so that the business can tell which needs of the main initiatives that shared knowledge can meet are worth meeting, and when one has been met. Who has it is stated by the strategic initiative record. What is lacking is stated by the KM strategy decision. Whether it is needed or wanted is stated by nothing, because an initiative does not say which knowledge it must have and which it would only like. How often it is felt, and what it costs, is stated by the strategic initiative record. How it is met today is stated by the knowledge article record. That it is real is shown by the strategic initiative record. What would count as met is stated by the strategic initiative record. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the goal and strategic initiative records. It is held to the decision rights record. The capabilities agent performs it. It writes the metric and project records."
export const e13_5_1_4: Element = {
  id: "13.5.1.4", level: 4, parent: E13_5_1,
  pcf_id: 11104,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: StrategicInitiative, words: "the main initiatives that shared knowledge can meet" }, {
    who: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    lack: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    kind: proposed({ none: "an initiative does not say which knowledge it must have and which it would only like" }, TEMPLATE_DRAFT),
    weight: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    met_today: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    evidence: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    met_when: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Metric, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
