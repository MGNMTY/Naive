// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_1_5, E13_4_1, E13_7, E13_7_1, E13_7_2, E13_7_2_5, E13_8_6, E13_8_10, E13_8_11 } from "./handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_2, E1_2_3, E1_2_6, E1_2_7, E1_3_1, E1_3_3, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, CapabilityTemplate, InformationTemplate, NeedTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { BenchmarkComparison } from "../../../records/types/benchmark-comparison.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PublicSourcesOnlyControl = owed("public-sources-only", "control", "a rule the function views name, with no module yet", "rule that only public sources are used");
const BenchmarkSourcesDecision = owed("benchmark-sources", "decision", "a decision kind with no module yet", "benchmark sources");
const ChangeAsked = owed("change", "request", "a request kind with no module yet", "change");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BenchmarkReviewDue = owed("benchmark-review-due", "trigger", "a schedule with no module yet", "the benchmark review falls due");
const MeasureReachedYearOfReadings = owed("measure-reached-year-of-readings", "trigger", "an event with no module yet", "a measure has a year of readings");

// APQC PCF 8.0, element 11072, name: "Benchmark performance"
// APQC PCF 8.0, element 11072, definition: "Comparing organizational performance internally or externally with other organizations."
// Ours, printed from the slots below, name: "Make the assessment of the business beside its peers"
// Ours, printed from the slots below, definition: "Make the assessment of the business beside its peers, so that whether the business beside its peers is good enough is known from evidence, and something is done about it. What is looked at is stated by the metric reading record. It is held against the benchmark comparison record. The evidence is stated by the benchmark comparison record. What was found is stated by the benchmark comparison record. Who judges is stated by nothing, because nobody is named to judge what the comparison means. What is done about it is stated by a change request that activity 13.7.2.5 raises. It starts when a measure has a year of readings or the benchmark review falls due. It reads the metric, metric reading and industry anatomy records. It is held to the rule that only public sources are used. The capabilities agent performs it. It writes the benchmark comparison record. It records the benchmark sources decision. It raises a change request."
export const e13_7_2: Element = {
  id: "13.7.2", level: 3, parent: E13_7,
  pcf_id: 11072,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: BenchmarkComparison, words: "the business beside its peers" }, {
    of: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    against: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    evidence: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    found: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    by: proposed({ none: "nobody is named to judge what the comparison means" }, TEMPLATE_DRAFT),
    next: proposed({ request: ChangeAsked, raised_by: E13_7_2_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BenchmarkComparison, type: "stored", place: "inside" },
    { record: BenchmarkSourcesDecision, type: "stored", place: "inside" },
    { record: ChangeAsked, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicSourcesOnlyControl, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MeasureReachedYearOfReadings },
    { kind: "schedule", ref: BenchmarkReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_7_1,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_6,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11083, name: "Conduct performance assessments"
// APQC PCF 8.0, element 11083, definition: "Measuring, researching, and recording the performance of people, processes, mechanisms, or other areas of the business that the organization wants to benchmark or track."
// Ours, printed from the slots below, name: "Make the assessment of each area of work the business wants to compare"
// Ours, printed from the slots below, definition: "Make the assessment of each area of work the business wants to compare, so that whether each area of work the business wants to compare is good enough is known from evidence, and something is done about it. What is looked at is stated by the metric record. It is held against the metric record. The evidence is stated by the metric reading record. What was found is stated by the benchmark comparison record. Who judges is stated by nothing, because code takes the figure from the readings and nobody is named to judge it. What is done about it is stated by the benchmark sources decision. It starts when a measure has a year of readings or the benchmark review falls due. It reads the metric and metric reading records. It is held to the rule that only public sources are used. The capabilities agent performs it. It writes the benchmark comparison record."
export const e13_7_2_1: Element = {
  id: "13.7.2.1", level: 4, parent: E13_7_2,
  pcf_id: 11083,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.41), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Metric, words: "each area of work the business wants to compare" }, {
    of: proposed({ record: Metric }, TEMPLATE_DRAFT),
    against: proposed({ record: Metric }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    found: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    by: proposed({ none: "code takes the figure from the readings and nobody is named to judge it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: BenchmarkSourcesDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BenchmarkComparison, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to benchmark or track", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11084, name: "Develop benchmarking capabilities"
// APQC PCF 8.0, element 11084, definition: "Improving an organization's ability to compare its performance internally or externally and maintaining benchmarking relationships with other organizations. Train staff in benchmarking. Develop technological solutions or other materials to aid benchmarking efforts. Consult with external entities to gain knowledge or tools to help benchmark."
// Ours, printed from the slots below, name: "Build the capability for comparing the business with others"
// Ours, printed from the slots below, definition: "Build the capability for comparing the business with others, so that the business can do what comparing the business with others asks of it when it is needed. What it lets the business do is stated by the benchmark sources decision. How well it can do it today is stated by nothing, because nobody has judged how well the business compares itself today. How well it needs to is stated by the metric record. It rests on the benchmark sources decision and the industry anatomy record. What the shortfall costs is stated by nothing, because nobody has put a price on not knowing how others do. Who answers for it is stated by the decision rights record. It starts when a measure has a year of readings or the benchmark review falls due. It reads the metric and industry anatomy records. It is held to the rule that only public sources are used. The founder performs it. It records the benchmark sources decision."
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
  outputs: proposed([{ record: BenchmarkSourcesDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 11085, name: "Conduct internal and external benchmarking"
// APQC PCF 8.0, element 11085, definition: "Benchmarking internal processes and against external competitors."
// Ours, printed from the slots below, name: "Gather the information about how other teams and businesses do on the same figures"
// Ours, printed from the slots below, definition: "Gather the information about how other teams and businesses do on the same figures, so that anyone who may see it can rely on what is on record about how other teams and businesses do on the same figures. What it says is stated by the benchmark comparison record. Where it comes from is stated by the benchmark comparison record. What it is used for is stated by the metric record. That it is right is shown by the benchmark comparison record. Who may see and change it is stated by nothing, because the figures come from public sources and nothing limits who may read them. How long it is kept is stated by nothing, because a comparison is kept for good and carries no end date. It starts when the benchmark sources decision is taken. It reads the metric, metric reading and benchmark sources records. It is held to the rule that only public sources are used. The capabilities agent performs it. It writes the benchmark comparison record."
export const e13_7_2_3: Element = {
  id: "13.7.2.3", level: 4, parent: E13_7_2,
  pcf_id: 11085,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.43), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: BenchmarkComparison, words: "how other teams and businesses do on the same figures" }, {
    holds: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    source: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Metric }, TEMPLATE_DRAFT),
    correct: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    access: proposed({ none: "the figures come from public sources and nothing limits who may read them" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "a comparison is kept for good and carries no end date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BenchmarkComparison, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: BenchmarkSourcesDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicSourcesOnlyControl, source: E13_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11087, name: "Conduct gap analysis"
// APQC PCF 8.0, element 11087, definition: "Examining performance against benchmarked organizations or entities. Determine how much performance needs to change to meet expectations. Reach strategic goals."
// Ours, printed from the slots below, name: "Analyze the performance of work that others do better"
// Ours, printed from the slots below, definition: "Analyze the performance of work that others do better, so that where work that others do better falls short is seen while there is still time to act. What was expected is stated by the benchmark comparison record. What happened is stated by the benchmark comparison record. How far apart the two are is the benchmark comparison record. Why they differ is stated by nothing, because the comparison shows how large the gap is and not why it is there. What is done about it is stated by a change request that activity 13.7.2.5 raises. It starts when a measure has a year of readings or the benchmark review falls due. It reads the benchmark comparison record. It is held to the rule that only public sources are used. The capabilities agent performs it. It writes the benchmark comparison record."
export const e13_7_2_4: Element = {
  id: "13.7.2.4", level: 4, parent: E13_7_2,
  pcf_id: 11087,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: BenchmarkComparison, words: "work that others do better" }, {
    expected: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    happened: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    gap: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    causes: proposed({ none: "the comparison shows how large the gap is and not why it is there" }, TEMPLATE_DRAFT),
    answer: proposed({ request: ChangeAsked, raised_by: E13_7_2_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BenchmarkComparison, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BenchmarkComparison, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet expectations", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11088, name: "Establish need for change"
// APQC PCF 8.0, element 11088, definition: "Establishing a need for changing the performance of the organization. Make use of the gap analysis results in order to define the need for change."
// Ours, printed from the slots below, name: "Establish each need of work that has fallen behind others"
// Ours, printed from the slots below, definition: "Establish each need of work that has fallen behind others, so that the business can tell which needs of work that has fallen behind others are worth meeting, and when one has been met. Who has it is stated by the process record. What is lacking is stated by a change request that activity 13.7.2.5 raises. Whether it is needed or wanted is stated by nothing, because a comparison does not say whether catching up is needed or only wanted. How often it is felt, and what it costs, is stated by the benchmark comparison record. How it is met today is stated by the process record. That it is real is shown by the benchmark comparison record. What would count as met is stated by the metric record. It starts when the benchmark comparison record is written. It reads the benchmark comparison record. It is held to the rule that only public sources are used. The capabilities agent performs it. It raises a change request."
export const e13_7_2_5: Element = {
  id: "13.7.2.5", level: 4, parent: E13_7_2,
  pcf_id: 11088,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: BenchmarkComparison, words: "work that has fallen behind others" }, {
    who: proposed({ record: Process }, TEMPLATE_DRAFT),
    lack: proposed({ request: ChangeAsked, raised_by: E13_7_2_5 }, TEMPLATE_DRAFT),
    kind: proposed({ none: "a comparison does not say whether catching up is needed or only wanted" }, TEMPLATE_DRAFT),
    weight: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    met_today: proposed({ record: Process }, TEMPLATE_DRAFT),
    evidence: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    met_when: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BenchmarkComparison, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
