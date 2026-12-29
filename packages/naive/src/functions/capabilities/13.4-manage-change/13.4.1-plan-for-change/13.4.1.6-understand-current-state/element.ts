import { E13_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { DataModel } from "../../../../../records/types/data-model.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11144, name: "Understand current state"
// APQC PCF 8.0, element 11144, definition: "Using graphical and statistical tools such as pareto diagrams, process flow diagrams, cause-and-effect diagrams, check sheets, histograms, run charts, and scatter diagrams."
// Ours, printed from the slots below, name: "Gather the information about the way the work is done before a change"
// Ours, printed from the slots below, definition: "Gather the information about the way the work is done before a change, so that anyone who may see it can rely on what is on record about the way the work is done before a change. What it says is stated by the change plan record. Where it comes from is stated by the process record and the project record. What it is used for is stated by the change plan record. That it is right is shown by the process record. Who may see and change it is stated by the data model record. How long it is kept is stated by nothing, because no record says how long a change plan is kept. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project and process records. It is held to the decision rights record. The capabilities agent performs it. It writes the performance assessment, process, project, metric, metric reading and request records."
export const e13_4_1_6: Element = {
  id: "13.4.1.6", level: 4, parent: E13_4_1,
  pcf_id: 11144,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.43), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ChangePlan, words: "the way the work is done before a change" }, {
    holds: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    source: proposed([{ record: Process }, { record: Project }], TEMPLATE_DRAFT),
    used_for: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    correct: proposed({ record: Process }, TEMPLATE_DRAFT),
    access: proposed({ record: DataModel }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long a change plan is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
