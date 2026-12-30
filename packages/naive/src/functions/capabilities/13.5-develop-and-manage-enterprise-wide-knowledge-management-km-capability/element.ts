import { E13, E13_5_2_1 } from "../handles.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { CapabilityTemplate } from "../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { KmAssessmentComputation, KmStrategyDecision } from "../../shared/owed.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../records/types/knowledge-sources.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { People } from "../../../records/types/people.record.ts";

// APQC PCF 8.0, element 11073, name: "Develop and manage enterprise-wide knowledge management (KM) capability"
// APQC PCF 8.0, element 11073, definition: "Creating and administering the capability of the organization's knowledge management function. Develop a strategy for knowledge management. Assess capabilities of the knowledge management function. Suggested KPI"
// Ours, printed from the slots below, name: "Build the capability for keeping and reusing what the business knows"
// Ours, printed from the slots below, definition: "Build the capability for keeping and reusing what the business knows, so that the business can do what keeping and reusing what the business knows asks of it when it is needed. What it lets the business do is stated by the KM strategy decision. How well it can do it today is stated by km assessment, which activity 13.5.2.1 computes. How well it needs to is stated by the metric record. It rests on the knowledge sources record, the connection record and the people record. What the shortfall costs is stated by nothing, because nobody has put a price on answers that are missing or lost. Who answers for it is stated by the KM strategy decision. It starts when the intake of a new business is finished, the KM assessment shows a gap, the KM review falls due, support cases repeat a question, the KM strategy is decided, the KM assessment names a gap an approach must close, the KM assessment falls below a line or use of the knowledge base outgrows its infrastructure. It reads the goal, strategic initiative, support case, where used, glossary, knowledge article and connection records. It is held to the decision rights and KM strategy records. The capabilities agent performs it. It writes the project, performance assessment, metric, organizational change, employee communication, process improvement and project step records. It records the KM strategy, KM approaches and KM approach change decisions. It raises a KM funding request, a KM training request, an article gap request, a KM change request, a KM engagement request and a KM IT needs request."
export const e13_5: Element = {
  id: "13.5", level: 2, parent: E13,
  pcf_id: 11073,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.67), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: KnowledgeArticle, words: "keeping and reusing what the business knows" }, {
    does: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    level: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    needed: proposed({ record: Metric }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: KnowledgeSources }, { record: Connection }, { record: People }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "nobody has put a price on answers that are missing or lost" }, TEMPLATE_DRAFT),
    owner: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
