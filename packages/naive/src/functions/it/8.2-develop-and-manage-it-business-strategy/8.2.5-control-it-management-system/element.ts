import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_8_10 } from "../../../capabilities/handles.ts";
import { E8_2, E8_2_5_3, E8_2_5_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { Governance } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ItAgent, ItMeasuresAndAllocationDecision, ItPerformance, ItPerformanceComputation, ItPerformanceReportDocument, ItServicePerformance, ItSpend, ItSpendComputation, PeriodEnded } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ItSpendCrossedLine = owed("it-spend-crossed-line", "trigger", "an event with no module yet", "IT spend crosses a line");

// APQC PCF 8.0, element 20682, name: "Control IT management system"
// APQC PCF 8.0, element 20682, definition: "Regulating the IT management system through performance measures, governance, analysis, and monitoring through a variety of analytic tools. Evaluate IT finances, resource, services, projects, and value for report out."
// Ours, printed from the slots below, name: "Run the governance of IT as a whole"
// Ours, printed from the slots below, definition: "Run the governance of IT as a whole, so that decisions about IT as a whole are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the IT measures and allocation decision. Who holds each decision is stated by the decision rights record. Each decision is held to the control record and the IT measures and allocation decision. Whether the rules are kept is seen from it performance, which activity 8.2.5.3 computes and it spend, which activity 8.2.5.4 computes. A broken rule is answered by the IT measures and allocation decision. The governance itself changes only by the decision rights record. It starts when a period ends or IT spend crosses a line. It reads the spend register, budget, goal, project, service, it service performance, connection, control, metric reading and people records. It is held to the decision rights record. The IT agent performs it. It writes the control, metric, decision record, change request, request and ranking records. It records the IT measures and allocation decision. It computes it performance and it spend. It compiles IT performance report."
export const e8_2_5: Element = {
  id: "8.2.5", level: 3, parent: E8_2,
  pcf_id: 20682,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: ItMeasuresAndAllocationDecision, words: "IT as a whole" }, {
    decisions: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Control }, { decision: ItMeasuresAndAllocationDecision }], TEMPLATE_DRAFT),
    watching: proposed([{ computed: ItPerformanceComputation, from: E8_2_5_3 }, { computed: ItSpendComputation, from: E8_2_5_4 }], TEMPLATE_DRAFT),
    remedy: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation },
    { record: ItSpend, type: "computed", place: "inside", by: ItSpendComputation },
    { record: ItMeasuresAndAllocationDecision, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: ItPerformanceReportDocument, type: "compiled", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored","compiled", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Project, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItServicePerformance, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Control, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: ItSpendCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
