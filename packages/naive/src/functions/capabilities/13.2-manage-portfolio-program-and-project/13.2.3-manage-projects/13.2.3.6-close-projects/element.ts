import { E13_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PortfolioGovernanceDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16418, name: "Close projects"
// APQC PCF 8.0, element 16418, definition: "Settling each contract. Close each contract applicable to the project or project phase. Finalize all activities across all of the process groups in order to formally close the project or a project phase."
// Ours, printed from the slots below, name: "Close the project for work that has reached its end"
// Ours, printed from the slots below, definition: "Close the project for work that has reached its end, so that work that has reached its end is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the metric reading record is written or the performance assessment record is written. It reads the project, metric reading and performance assessment records. It is held to the portfolio governance and decision rights records. The founder performs it. It writes the project record."
export const e13_2_3_6: Element = {
  id: "13.2.3.6", level: 4, parent: E13_2_3,
  pcf_id: 16418,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("close", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "work that has reached its end" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: PerformanceAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PortfolioGovernanceDecision, source: E13_2_3 },
    { ref: DecisionRights, source: E13_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("formally close the project", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
