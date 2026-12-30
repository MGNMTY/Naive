import { E13_7_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BenchmarkSourcesDecision, Founder, PublicSourcesOnlyControl } from "../../../../shared/owed.ts";
import { BenchmarkComparison } from "../../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11084, name: "Develop benchmarking capabilities"
// APQC PCF 8.0, element 11084, definition: "Improving an organization's ability to compare its performance internally or externally and maintaining benchmarking relationships with other organizations. Train staff in benchmarking. Develop technological solutions or other materials to aid benchmarking efforts. Consult with external entities to gain knowledge or tools to help benchmark."
// Ours, printed from the slots below, name: "Build the capability for comparing the business with others"
// Ours, printed from the slots below, definition: "Build the capability for comparing the business with others, so that the business can do what comparing the business with others asks of it when it is needed. What it lets the business do is stated by the benchmark sources decision. How well it can do it today is stated by nothing, because nobody has judged how well the business compares itself today. How well it needs to is stated by the metric record. It rests on the benchmark sources decision and the industry anatomy record. What the shortfall costs is stated by nothing, because nobody has put a price on not knowing how others do. Who answers for it is stated by the decision rights record. It starts when a measure has a year of readings or the benchmark review falls due. It reads the metric and industry anatomy records. It is held to the rule that only public sources are used. The founder performs it. It writes the process, metric and request records. It records the benchmark sources decision."
export const e13_7_2_2: Element = {
  id: "13.7.2.2", level: 4, parent: E13_7_2,
  pcf_id: 11084,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.67), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: BenchmarkComparison, words: "comparing the business with others" }, {
    does: proposed({ decision: BenchmarkSourcesDecision }, TEMPLATE_DRAFT),
    level: proposed({ none: "nobody has judged how well the business compares itself today" }, TEMPLATE_DRAFT),
    needed: proposed({ record: Metric }, TEMPLATE_DRAFT),
    rests_on: proposed([{ decision: BenchmarkSourcesDecision }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "nobody has put a price on not knowing how others do" }, TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: BenchmarkSourcesDecision, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicSourcesOnlyControl, source: E13_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
