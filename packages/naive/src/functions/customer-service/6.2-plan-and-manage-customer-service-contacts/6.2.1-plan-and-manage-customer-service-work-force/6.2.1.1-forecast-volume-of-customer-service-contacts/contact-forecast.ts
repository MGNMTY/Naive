// 6.2.1.1 "Forecast volume of customer service contacts". How many contacts the month after the last full one brings, the
// hours they take and the people those hours need, drawn from the last three full months. A line nothing supports is left
// out and the forecast says so, because a guess would look like a figure.

import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, record, type Due } from "../../../activity-tasks.ts";
import { firstDay, hoursWorked, inMonth, lastDay, monthBack, rounded } from "../../month-figures.ts";

/** What the line for people is called, which the schedule is asked for by. */
export const PEOPLE = "people";
const cases = (n: number): string => `${n} case${n === 1 ? "" : "s"}`;

/** The forecast, or none while no case was opened in the three months it is drawn from. */
export const contactForecast: Due = (f) => {
  const period = monthBack(f.today, 0), last = monthBack(f.today, 1);
  const months = [3, 2, 1].map((back) => monthBack(f.today, back)).map((month) => ({ month, opened: held(f, SupportCase).filter((c) => inMonth(c.opened, month)) }));
  const opened = months.flatMap((m) => m.opened), timed = opened.flatMap((c) => c.handling_minutes ?? []);
  if (!opened.length) return [];
  const contacts = opened.length / months.length, minutes = timed.length ? timed.reduce((n, m) => n + m, 0) / timed.length : null;
  const hours = minutes === null ? null : (contacts * minutes) / 60, worked = hoursWorked(f, last), each = worked.people ? worked.hours / worked.people : null;
  // Rounded first, so that a sum that comes to a whole number of people does not ask for one more.
  const people = hours === null || each === null ? null : Math.ceil(rounded(hours / each, 6));
  const line = (measure: string, quantity: number | null) => (quantity === null ? [] : [{ period, measure, quantity }]);
  return [record({
    id: `contacts-${period}`, status: "draft", kind: "demand", scenario: "base", period_start: firstDay(period), period_end: lastDay(period), granularity: "month",
    lines: [...line("contacts", rounded(contacts, 1)), ...line("hours", hours === null ? null : rounded(hours, 1)), ...line(PEOPLE, people)],
    assumptions: [
      `Contacts are the mean of the last three full months: ${months.map((m) => `${m.month} had ${cases(m.opened.length)}`).join(", ")}.`,
      ...(minutes === null ? ["There is no line for hours and none for people, because no case of those months says how long it took."] : [
        `A contact takes ${rounded(minutes, 1)} minutes, the mean of the ${cases(timed.length)} that say how long they took.`,
        each === null ? `There is no line for people, because no hours worked in ${last} are approved.` : `One person works ${rounded(each, 1)} hours a month, as in ${last}.`,
      ]),
    ],
  })];
};

/** The forecast worked out again, while it is a draft. What a person added to the draft stays. */
export const contactForecastAgain: Due = (f) => contactForecast(f).flatMap((r) => {
  const draft = held(f, Forecast).find((x) => x.id === r.id && x.status === "draft");
  return draft ? [record({ ...draft, lines: r.value["lines"], assumptions: r.value["assumptions"] })] : [];
});
