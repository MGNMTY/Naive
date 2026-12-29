import { E6_2_2 } from "../../../customer-service/handles.ts";
import { E8_5_5, E8_7, E8_7_5_1, E8_7_5_10, E8_7_5_3, E8_7_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../../service-delivery/handles.ts";
import { EscalationDecision, ItAgent, KnowledgeArticleRequest, PeriodEnded, SupportDemand, SupportDemandComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { ItCustomerNeed } from "../../../../records/types/it-customer-need.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { People } from "../../../../records/types/people.record.ts";

const SupportCaseMayHaveRunLong = owed("support-case-may-have-run-long", "trigger", "a schedule with no module yet", "a support case could have run long since the last run");

// APQC PCF 8.0, element 20895, name: "Define service support planning"
// APQC PCF 8.0, element 20895, definition: "Develop strategies and methodologies to provide service support. Examine service levels, support complexity, stakeholder requirements to offer service support."
// Ours, printed from the slots below, name: "Make the plan for giving IT support"
// Ours, printed from the slots below, definition: "Make the plan for giving IT support, so that those who work on giving IT support reach one result by a date, and each knows their part. The result it is meant to reach is stated by the support policy record. The work that gets there is stated by a knowledge article request that activity 8.7.5.3 raises, the escalation decision and the incident record. Who does each part is stated by the team plan record. By when each part is done is stated by nothing, because no record gives each part of the support plan a date. The money and hours it may use are stated by the budget record. What it takes for granted is stated by support demand, which activity 8.7.5.1 computes. Whether it is on course is seen from support demand, which activity 8.7.5.10 computes. It is approved only by the decision rights record. It starts when a period ends or a support case could have run long since the last run. It reads the support case, support policy, bug, service request, supplier, postmortem, team plan, skill, change request and people records. The IT agent performs it. It writes the incident, request, training plan, it customer need, shift schedule, service and metric records. It records the escalation decision. It raises a knowledge article request. It computes support demand."
export const e8_7_5: Element = {
  id: "8.7.5", level: 3, parent: E8_7,
  pcf_id: 20895,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: SupportPolicy, words: "giving IT support" }, {
    result: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    work: proposed([{ request: KnowledgeArticleRequest, raised_by: E8_7_5_3 }, { decision: EscalationDecision }, { record: Incident }], TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ none: "no record gives each part of the support plan a date" }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ computed: SupportDemandComputation, from: E8_7_5_1 }, TEMPLATE_DRAFT),
    progress: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation },
    { record: Incident, type: "stored", place: "inside" },
    { record: EscalationDecision, type: "stored", place: "inside" },
    { record: KnowledgeArticleRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: ItCustomerNeed, type: "stored", place: "inside" },
    { record: ShiftSchedule, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Skill, place: "inside" },
    { record: ChangeRequest, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "schedule", ref: SupportCaseMayHaveRunLong },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to offer service support", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_3_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
