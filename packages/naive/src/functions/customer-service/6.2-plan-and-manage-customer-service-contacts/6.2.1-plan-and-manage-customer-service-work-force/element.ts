import { E6, E6_2, E6_2_1_1, E6_2_1_2, E6_2_1_3 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ContactForecast, ContactForecastComputation, CustomerServiceAgent, PeriodStarted, StaffScheduleRequest, WorkforceUtilization, WorkforceUtilizationComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ContactReview } from "../../../../records/types/contact-review.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";

const ContactForecastPassedCapacity = owed("contact-forecast-passed-capacity", "trigger", "an event with no module yet", "the contact forecast moves past capacity");

// APQC PCF 8.0, element 10387, name: "Plan and manage customer service work force"
// APQC PCF 8.0, element 10387, definition: "Planning and administering workforce operations for customer service provision by taking care of customer services requests/inquiries, as well as the complaints."
// Ours, printed from the slots below, name: "Manage the plan for staffing customer service"
// Ours, printed from the slots below, definition: "Manage the plan for staffing customer service, so that those who work on staffing customer service reach one result by a date, and each knows their part. The result it is meant to reach is stated by the support policy record. The work that gets there is stated by contact forecast, which activity 6.2.1.1 computes. Who does each part is stated by the team plan record. By when each part is done is stated by a staff schedule request that activity 6.2.1.2 raises and the shift schedule record. The money and hours it may use are stated by nothing, because the team plan holds roles and tasks and no cost for customer service. What it takes for granted is stated by contact forecast, which activity 6.2.1.1 computes. Whether it is on course is seen from workforce utilization, which activity 6.2.1.3 computes and the support case record. It is approved only by the decision rights record. It starts when a period starts or the contact forecast moves past capacity. It reads the support case, support policy, team plan, product, timesheet, metric, interaction and contact review records. It is held to the support policy record. The customer service agent performs it. It writes the contact review, forecast, request and metric reading records. It raises a staff schedule request. It computes contact forecast and workforce utilization."
export const e6_2_1: Element = {
  id: "6.2.1", level: 3, parent: E6_2,
  pcf_id: 10387,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TeamPlan, words: "staffing customer service" }, {
    result: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    work: proposed({ computed: ContactForecastComputation, from: E6_2_1_1 }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed([{ request: StaffScheduleRequest, raised_by: E6_2_1_2 }, { record: ShiftSchedule }], TEMPLATE_DRAFT),
    cost: proposed({ none: "the team plan holds roles and tasks and no cost for customer service" }, TEMPLATE_DRAFT),
    assumptions: proposed({ computed: ContactForecastComputation, from: E6_2_1_1 }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: WorkforceUtilizationComputation, from: E6_2_1_3 }, { record: SupportCase }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContactForecast, type: "computed", place: "inside", by: ContactForecastComputation },
    { record: WorkforceUtilization, type: "computed", place: "inside", by: WorkforceUtilizationComputation },
    { record: StaffScheduleRequest, type: "stored", place: "inside" },
    { record: ContactReview, type: "stored", place: "inside" },
    { record: Forecast, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Product, place: "inside" },
    { record: Timesheet, place: "inside" },
    { record: Metric, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: ContactReview, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: SupportPolicy, source: E6 }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodStarted },
    { kind: "event", ref: ContactForecastPassedCapacity },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
