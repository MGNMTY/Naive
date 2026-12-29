import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_1, E8_1_1_2, E8_1_3_5, E8_1_5_2, E8_1_7_1 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CommunicationTemplate, PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CommunicateItServicesRequest, ItAgent, ItCustomerCapabilityComputation, ItDemandForecastComputation, ItServiceCatalogDocument, ItServicePerformanceComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../records/types/employee-communication.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ItServiceCatalogChanged = owed("it-service-catalog-changed", "trigger", "an event with no module yet", "the IT service catalog changes");
const ItServiceLevelChanged = owed("it-service-level-changed", "trigger", "an event with no module yet", "an IT service level changes");

// APQC PCF 8.0, element 20617, name: "Plan and communicate IT services"
// APQC PCF 8.0, element 20617, definition: "Create and design an organized and curated collection of all IT-related services that can be performed by, for, or within the organization. Maintain and convey information about deliverables, prices, contact points, and processes for requesting an information technology service."
// Ours, printed from the slots below, name: "Make the plan for the services IT offers the business's own people"
// Ours, printed from the slots below, definition: "Make the plan for the services IT offers the business's own people, so that those who work on the services IT offers the business's own people reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the service record. Who does each part is stated by the service record and the team plan record. By when each part is done is stated by nothing, because the service record has no date for when a planned service is to start. The money and hours it may use are stated by the budget record and the spend register record. What it takes for granted is stated by it demand forecast, which activity 8.1.5.2 computes. Whether it is on course is seen from it service performance, which activity 8.1.7.1 computes. It is approved only by the decision rights record. Its other object is the communication about the IT service catalog, so that the people the IT service catalog matters to know what they need to know, in time to use it. Whom it is for is stated by the people record and the service record. What it says is stated by the IT service catalog record. In whose name it is sent is stated by nothing, because no record says in whose name IT writes to the business's own people. Where and when it reaches them is stated by a request to communicate IT services that activity 8.1.3.5 raises. What it changed is seen from it customer capability, which activity 8.1.1.2 computes. It goes out only once approved by the publication policy record. It starts when the IT service catalog changes or an IT service level changes. It reads the service, goal, team plan and spend register records. It is held to the publication policy record. The IT agent performs it. It writes the service, service level, metric, request and employee communication records. It raises a request to communicate IT services. It compiles IT service catalog."
export const e8_1_3: Element = {
  id: "8.1.3", level: 3, parent: E8_1,
  pcf_id: 20617,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Service, words: "the services IT offers the business's own people" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: Service }, TEMPLATE_DRAFT),
    who: proposed([{ record: Service }, { record: TeamPlan }], TEMPLATE_DRAFT),
    dates: proposed({ none: "the service record has no date for when a planned service is to start" }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { record: SpendRegister }], TEMPLATE_DRAFT),
    assumptions: proposed({ computed: ItDemandForecastComputation, from: E8_1_5_2 }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(CommunicationTemplate, { of: ItServiceCatalogDocument, words: "the IT service catalog" }, {
      audience: proposed([{ record: People }, { record: Service }], TEMPLATE_DRAFT),
      message: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
      sender: proposed({ none: "no record says in whose name IT writes to the business's own people" }, TEMPLATE_DRAFT),
      channel: proposed({ request: CommunicateItServicesRequest, raised_by: E8_1_3_5 }, TEMPLATE_DRAFT),
      effect: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
      approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Service, type: "stored", place: "inside" },
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: ItServiceCatalogDocument, type: "compiled", place: "inside" },
    { record: CommunicateItServicesRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ItServiceCatalogChanged },
    { kind: "event", ref: ItServiceLevelChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
