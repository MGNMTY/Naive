import { E13_8_10 } from "../../../capabilities/handles.ts";
import { E8_2, E8_2_5_4, E8_2_6_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ItAgent, ItPortfolioValue, ItPortfolioValueComputation, ItSpend, ItSpendComputation, ItValueCriteriaDecision, PeriodEnded, PortfolioAdjustmentDecision } from "../../../shared/owed.ts";
import { E1_3_3 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ProjectClosed = owed("project-closed", "trigger", "an event with no module yet", "a project closes");

// APQC PCF 8.0, element 20693, name: "Manage IT value portfolio"
// APQC PCF 8.0, element 20693, definition: "Creating and establishing the value portfolio. Defining, analyzing, and examining the value of projects, investments, and activities of the IT function."
// Ours, printed from the slots below, name: "Review the performance of the money put into IT"
// Ours, printed from the slots below, definition: "Review the performance of the money put into IT, so that where the money put into IT falls short is seen while there is still time to act. What was expected is stated by the IT value criteria decision and the project record. What happened is stated by it spend, which activity 8.2.5.4 computes and the project record. How far apart the two are is it portfolio value, which activity 8.2.6.2 computes. Why they differ is stated by nothing, because no record says why a project brought less than it promised. What is done about it is stated by the portfolio adjustment decision. It starts when a period ends or a project closes. It reads the project, it spend, budget, goal, service and metric reading records. The IT agent performs it. It writes the artifact, decision record, project, request and ranking records. It records the portfolio adjustment decision. It computes it portfolio value."
export const e8_2_6: Element = {
  id: "8.2.6", level: 3, parent: E8_2,
  pcf_id: 20693,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Project, words: "the money put into IT" }, {
    expected: proposed([{ decision: ItValueCriteriaDecision }, { record: Project }], TEMPLATE_DRAFT),
    happened: proposed([{ computed: ItSpendComputation, from: E8_2_5_4 }, { record: Project }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ItPortfolioValueComputation, from: E8_2_6_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a project brought less than it promised" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation },
    { record: PortfolioAdjustmentDecision, type: "stored", place: "inside" },
    { record: Artifact, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: ItSpend, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Service, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: ProjectClosed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
