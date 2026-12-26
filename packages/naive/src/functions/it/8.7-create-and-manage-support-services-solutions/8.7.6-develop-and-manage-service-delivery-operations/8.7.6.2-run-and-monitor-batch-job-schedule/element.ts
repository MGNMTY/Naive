import { E8_7_6, E8_7_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, OperationsHealth, OperationsHealthComputation, OperationsPlanDecision } from "../../../../shared/owed.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { JobRun } from "../../../../../records/types/job-run.record.ts";

// APQC PCF 8.0, element 20907, name: "Run and monitor batch job schedule"
// APQC PCF 8.0, element 20907, definition: "Operate and monitor the application of scheduling batch jobs to be run in the background at a certain date and time."
// Ours, printed from the slots below, name: "Run and watch the performance of each job that runs without a person"
// Ours, printed from the slots below, definition: "Run and watch the performance of each job that runs without a person, so that where each job that runs without a person falls short is seen while there is still time to act. What was expected is stated by the operations plan decision. What happened is stated by nothing, because no record keeps each run of a job. How far apart the two are is operations health, which activity 8.7.6.2 computes. Why they differ is stated by the incident record. What is done about it is stated by the incident record. It starts when a probe fails, a check fails or a job misses. It reads the service record. The IT agent performs it. It writes the job run record. It computes operations health."
export const e8_7_6_2: Element = {
  id: "8.7.6.2", level: 4, parent: E8_7_6,
  pcf_id: 20907,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run and watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Process, words: "each job that runs without a person" }, {
    expected: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    happened: proposed({ none: "no record keeps each run of a job" }, TEMPLATE_DRAFT),
    gap: proposed({ computed: OperationsHealthComputation, from: E8_7_6_2 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }, { record: JobRun, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Service, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
