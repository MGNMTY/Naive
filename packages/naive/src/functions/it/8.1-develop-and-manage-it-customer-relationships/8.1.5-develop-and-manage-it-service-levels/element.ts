import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_1, E8_1_7_1 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { BreachActionDecision, ContractRequest, ItAgent, ItDemandForecast, ItDemandForecastComputation, ItServicePerformanceComputation, ServiceBecameActive } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { ItCustomerNeed } from "../../../../records/types/it-customer-need.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ItServiceLevelReviewDue = owed("it-service-level-review-due", "trigger", "a schedule with no module yet", "an IT service level review falls due");

// APQC PCF 8.0, element 20632, name: "Develop and manage IT service levels"
// APQC PCF 8.0, element 20632, definition: "Establishing and maintaining service levels for the provision of IT services and solutions. Design and maintain the IT services and solution catalogue, as well as service level agreements. Evaluate the performance of IT service level agreements. Communicate the results to the management."
// Ours, printed from the slots below, name: "Keep the agreement on how well each IT service runs"
// Ours, printed from the slots below, definition: "Keep the agreement on how well each IT service runs, so that each side knows what it promised about how well each IT service runs, and can hold the other to it. Who is bound is stated by the service record. What each side must do is stated by the service level record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the service level record. Whether it is kept is seen from it service performance, which activity 8.1.7.1 computes. What follows when it is not kept is stated by the breach action decision. It starts when a service becomes active or an IT service level review falls due. It reads the service, spend register, service request, incident, obligation, supplier, team plan, goal and metric reading records. It is held to the decision rights record. The IT agent performs it. It writes the service level, service, it customer need, requirement, forecast, change request, request and ranking records. It raises a contract request. It computes it demand forecast."
export const e8_1_5: Element = {
  id: "8.1.5", level: 3, parent: E8_1,
  pcf_id: 20632,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: ServiceLevel, words: "how well each IT service runs" }, {
    parties: proposed({ record: Service }, TEMPLATE_DRAFT),
    promises: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    kept: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    broken: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: ItDemandForecast, type: "computed", place: "inside", by: ItDemandForecastComputation },
    { record: ContractRequest, type: "stored", place: "inside" },
    { record: ItCustomerNeed, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: Forecast, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Incident, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceBecameActive },
    { kind: "schedule", ref: ItServiceLevelReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
