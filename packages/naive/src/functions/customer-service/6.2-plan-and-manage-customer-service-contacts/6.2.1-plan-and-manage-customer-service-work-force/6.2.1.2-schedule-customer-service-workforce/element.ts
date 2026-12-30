import { E6_2_1, E6_2_1_1, E6_2_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContactForecast, ContactForecastComputation, CustomerServiceAgent, StaffScheduleRequest } from "../../../../shared/owed.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10391, name: "Schedule customer service workforce"
// APQC PCF 8.0, element 10391, definition: "Deploying the workforce to manage customer service contracts. Create a systematic summary of the operations and service required, as well as the specific amount of workforce that is to be deployed to the customer service operations. Ensure workforce is directly proportional to the estimated forecast of customer service contracts."
// Ours, printed from the slots below, name: "Request the schedule for answering customers"
// Ours, printed from the slots below, definition: "Request the schedule for answering customers, so that everyone and everything answering customers needs is there at the right time, and nothing is booked twice. What is scheduled is stated by a staff schedule request that activity 6.2.1.2 raises and the shift schedule record. When each item starts and ends is stated by the shift schedule record. Who and what each item needs is stated by the shift schedule record, the team plan record and contact forecast, which activity 6.2.1.1 computes. What must come before what is stated by nothing, because one shift does not wait on another. What gives way when two collide is stated by nothing, because the shift schedule does not say which shift gives way. An item is moved only by the shift schedule record. It starts when the contact forecast record is written or the forecast record is written. It reads the contact forecast, forecast and team plan records. It is held to the support policy record. The customer service agent performs it. It writes the request record. It raises a staff schedule request."
export const e6_2_1_2: Element = {
  id: "6.2.1.2", level: 4, parent: E6_2_1,
  pcf_id: 10391,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("request", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ShiftSchedule, words: "answering customers" }, {
    items: proposed([{ request: StaffScheduleRequest, raised_by: E6_2_1_2 }, { record: ShiftSchedule }], TEMPLATE_DRAFT),
    times: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ShiftSchedule }, { record: TeamPlan }, { computed: ContactForecastComputation, from: E6_2_1_1 }], TEMPLATE_DRAFT),
    order: proposed({ none: "one shift does not wait on another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "the shift schedule does not say which shift gives way" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StaffScheduleRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContactForecast, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage customer service contracts", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
