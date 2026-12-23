import { E13_2_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../../records/types/metric.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 11121, name: "Develop project measures and indicators"
// APQC PCF 8.0, element 11121, definition: "Developing procedures and indicators to assess performance of business projects. Design and develop metrics and indicators--such as cost, schedule, resources, risk, and quality--that exhibit the performance of the business projects."
// Ours, printed from the slots below, name: "Define each metric of a project"
// Ours, printed from the slots below, definition: "Define each metric of a project, so that how a project is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record and the project record. Who answers for it is stated by the metric record. It starts when the project record is written. It reads the project and goal records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the metric record."
export const e13_2_3_1_5: Element = {
  id: "13.2.3.1.5", level: 5, parent: E13_2_3_1,
  pcf_id: 11121,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Project, words: "a project" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed([{ record: Metric }, { record: Project }], TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess performance of business projects", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
