// 6.2.1.3 "Track work force utilization". The share of the hours worked last month that went into the month's cases. It is
// one figure for everybody and never one for a person.

import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, type Due } from "../../../activity-tasks.ts";
import { hoursWorked, inMonth, monthBack, monthReading, rounded } from "../../month-figures.ts";

/** The month's reading, or none while no case says how long it took or no hours are approved. */
export const timeOnCases: Due = (f) => {
  const month = monthBack(f.today, 1), { hours } = hoursWorked(f, month);
  const minutes = held(f, SupportCase).filter((c) => inMonth(c.opened, month)).flatMap((c) => c.handling_minutes ?? []);
  return minutes.length && hours ? monthReading(f, "support-utilization", month, { value: rounded(minutes.reduce((n, m) => n + m, 0) / 60 / hours, 2), count: minutes.length }) : [];
};
