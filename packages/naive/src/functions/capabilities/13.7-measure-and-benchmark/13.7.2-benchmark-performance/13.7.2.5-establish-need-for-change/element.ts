import { E13_7_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { BenchmarkComparison } from "../../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 11088, name: "Establish need for change"
// APQC PCF 8.0, element 11088, definition: "Establishing a need for changing the performance of the organization. Make use of the gap analysis results in order to define the need for change."
// Ours, printed from the slots below, name: "Establish each need of work that has fallen behind others"
// Ours, printed from the slots below, definition: "Establish each need of work that has fallen behind others, so that the business can tell which needs of work that has fallen behind others are worth meeting, and when one has been met. Who has it is stated by the process record. What is lacking is stated by the organizational change record. Whether it is needed or wanted is stated by nothing, because a comparison does not say whether catching up is needed or only wanted. How often it is felt, and what it costs, is stated by the benchmark comparison record. How it is met today is stated by the process record. That it is real is shown by the benchmark comparison record. What would count as met is stated by the metric record. It starts when the benchmark comparison record is written. It reads the benchmark comparison record. It is held to the rule that only public sources are used. The capabilities agent performs it. It writes the decision record, project, organizational change and project stakeholder register records."
export const e13_7_2_5: Element = {
  id: "13.7.2.5", level: 4, parent: E13_7_2,
  pcf_id: 11088,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: BenchmarkComparison, words: "work that has fallen behind others" }, {
    who: proposed({ record: Process }, TEMPLATE_DRAFT),
    lack: proposed({ record: OrganizationalChange }, TEMPLATE_DRAFT),
    kind: proposed({ none: "a comparison does not say whether catching up is needed or only wanted" }, TEMPLATE_DRAFT),
    weight: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    met_today: proposed({ record: Process }, TEMPLATE_DRAFT),
    evidence: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    met_when: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: BenchmarkComparison, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
