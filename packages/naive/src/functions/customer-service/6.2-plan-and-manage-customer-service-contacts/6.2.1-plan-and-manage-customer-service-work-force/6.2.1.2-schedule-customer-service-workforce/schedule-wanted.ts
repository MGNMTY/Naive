// 6.2.1.2 "Schedule customer service workforce". Human Capital owns the schedule, so this asks for one for each forecast
// that says how many people the month takes, and names the seats of the team plan that answer customers.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import type { TeamPlan as TeamPlanRecord } from "../../../../../records/types/records.d.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { held, request, type Due } from "../../../activity-tasks.ts";
import { raisedFrom } from "../../when-due.ts";
import { PEOPLE } from "../6.2.1.1-forecast-volume-of-customer-service-contacts/contact-forecast.ts";

type Role = TeamPlanRecord["roles"][number];
/** A person's seat that answers customers, by its id: one of the role library's customer service roles, or one the business named for support. An agent works no shift. */
const answersCustomers = (r: Role): boolean => r.occupant === "person" && /^customer-service(-|$)|(^|-)support(-|$)/.test(r.id);
const seat = (r: Role): string => `${r.name ?? r.id.replaceAll("-", " ")}${r.status === "filled" ? "" : r.status === "open" ? ", the seat is open" : ", the seat is only planned"}`;

/** The forecasts that call for a schedule, each with the lines that say how many people it takes. */
const calling = (f: Facts) => held(f, Forecast).filter((x) => x.kind === "demand" && x.status !== "retired" && x.status !== "superseded")
  .map((x) => ({ ...x, people: x.lines.filter((l) => l.measure === PEOPLE && (l.quantity ?? 0) > 0) })).filter((x) => x.people.length);

/** One request for each such forecast whose period is not over. */
export const scheduleWanted: Due = (f) => held(f, TeamPlan).flatMap((plan) => {
  const seats = plan.roles.filter(answersCustomers).map(seat);
  return calling(f).filter((x) => x.period_end >= f.today).map((x) => request(f, "6.2.1.2", ShiftSchedule, { type: Forecast, id: x.id }, [`team-plan/${plan.id}`],
    `A schedule for answering customers: ${x.people.map((l) => `${l.quantity} ${l.quantity === 1 ? "person" : "people"} for ${l.period}`).join(", ")}. ${seats.length ? `Who answers customers: ${seats.join("; ")}.` : "The team plan names no person who answers customers."}`));
});

/** Whether the plan or the forecast a request for a schedule rests on is gone, or the forecast calls for nobody any more. The runner asks for a missing record in the activity's name too, and that request is not this one's to withdraw. */
export const scheduleUnwanted = (r: Rec, f: Facts): boolean => r.value["wants"] === ShiftSchedule.id && (!held(f, TeamPlan).length || !calling(f).some((x) => raisedFrom(r, Forecast).includes(x.id)));
