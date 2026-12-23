import { E13_2_3_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { MetricReading } from "../../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../../records/types/metric.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 11131, name: "Evaluate impact of project management (strategy and projects) on measures and outcomes"
// APQC PCF 8.0, element 11131, definition: "Assessing the impact of business project management on the measures and outcomes of the projects. Gauge non-financial measures, frequency of measurement, action plan, etc."
// Ours, printed from the slots below, name: "Make the assessment of the gain from running work as projects"
// Ours, printed from the slots below, definition: "Make the assessment of the gain from running work as projects, so that whether the gain from running work as projects is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record. It is held against the project record and the metric record. The evidence is stated by the metric reading record. What was found is stated by the project record. Who judges is stated by the project record. What is done about it is stated by the project record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project and metric reading records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_4_1: Element = {
  id: "13.2.3.4.1", level: 5, parent: E13_2_3_4,
  pcf_id: 11131,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the gain from running work as projects" }, {
    of: proposed({ record: Project }, TEMPLATE_DRAFT),
    against: proposed([{ record: Project }, { record: Metric }], TEMPLATE_DRAFT),
    evidence: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    found: proposed({ record: Project }, TEMPLATE_DRAFT),
    by: proposed({ record: Project }, TEMPLATE_DRAFT),
    next: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
