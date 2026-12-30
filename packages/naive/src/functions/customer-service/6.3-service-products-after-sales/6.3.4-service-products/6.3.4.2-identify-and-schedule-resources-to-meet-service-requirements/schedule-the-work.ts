// The request for a schedule for each piece of service work that is still to do. It says by when, and which role of the
// team plan does it, or that no day is agreed or nobody is named.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { held, request } from "../../../activity-tasks.ts";
import { isOpenCase } from "../../../support-records.ts";

/** The roles of the team plan that serve customers: the filled ones, or the open ones when none is filled. No field of the plan says what a role works on, so it is read from what the role is called. */
const seatsOf = (f: Facts) => {
  const seats = held(f, TeamPlan).flatMap((plan) => plan.roles.filter((r) => /\b(support|service)\b/i.test(`${r.id} ${r.name ?? ""}`)).map((r) => ({ plan: plan.id, name: r.name ?? r.id, status: r.status })));
  const filled = seats.filter((s) => s.status === "filled");
  return filled.length ? filled : seats.filter((s) => s.status === "open");
};

export const workToSchedule = (f: Facts): readonly Rec[] => {
  const seats = seatsOf(f), who = seats.length ? `for ${seats.map((s) => `${s.name}${s.status === "filled" ? "" : ", whose seat is open"}`).join(" or ")}` : "and nobody is named for it";
  return held(f, SupportCase).filter((c) => c.reason === "service" && isOpenCase(c)).map((c) => request(f, "6.3.4.2", ShiftSchedule, { type: SupportCase, id: c.id }, [...new Set(seats.map((s) => `team-plan/${s.plan}`))],
    `Schedule the work on ${c.id}${c.order ? `, order ${c.order}` : ""}: ${c.summary}, ${c.due ? `by ${c.due.slice(0, 10)}` : "no day is agreed"}, ${who}`));
};
