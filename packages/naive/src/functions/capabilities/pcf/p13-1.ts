// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_1_1_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { Process } from "../../../records/types/process.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ProcessGovernanceReviewComputation = owed("process-governance-review", "computation", "a computation with no module yet");
const GovernanceApproachDecision = owed("governance-approach", "decision", "a decision kind with no module yet", "governance approach");
const ProcessPerformanceReportDocument = owed("process-performance-report", "document-kind", "a document kind with no module yet", "process performance report");
const QualityPlan = owed("quality-plan", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 16378, name: "Manage business processes"
// APQC PCF 8.0, element 16378, definition: "Establishing and administering governance for management of the processes. Outline and manage the frameworks for management of the processes. Define the business processes. Administer the performance of the processes. Enhance the business processes."
// Ours, printed from the slots below, name: "Manage the process for all the work the business repeats"
// Ours, printed from the slots below, definition: "Manage the process for all the work the business repeats, so that all the work the business repeats comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the governance approach decision and the quality plan record. What comes out is stated by the process record. Whether it goes right is seen from the process performance report record and process governance review, which activity 13.1.1.4 computes. Who answers for it is stated by the process record. It starts when the intake of a new business is finished, a process has no owner, the process governance review falls due, a need reaches a proposal, a person asks to retire an element, Improve processes finds an improvement that changes the framework, a process is adopted, an amendment to the process framework is accepted, a request to revise a process arrives, the weekly process review falls due, a reading crosses its measure's decision criteria, a reading misses its target, a postmortem names a process condition or a benchmark shows a gap. It reads the people, team plan, need, quality plan, knowledge article, metric reading, postmortem, benchmark comparison and goal records. It is held to the delegation, values, shipped element modules, membership test, quality plan, governance approach and decision rights records. The capabilities agent performs it. It writes the element retirement, metric and process records. It records the governance approach, amendment to the process framework and improvement method decisions. It raises a process training request and an improvement project request. It computes process governance review and improvement opportunities. It compiles process framework and process performance report."
export const e13_1: Element = {
  id: "13.1", level: 2, parent: E13,
  pcf_id: 16378,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "all the work the business repeats" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed({ record: Process }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ decision: GovernanceApproachDecision }, { record: QualityPlan }], TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    watched: proposed([{ record: ProcessPerformanceReportDocument }, { computed: ProcessGovernanceReviewComputation, from: E13_1_1_4 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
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
