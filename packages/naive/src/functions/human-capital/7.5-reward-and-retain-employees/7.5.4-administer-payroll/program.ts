// human-capital 7.5.4 "Administer payroll". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_5_4 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { E7_5_4 } from "../../handles.ts";
import { asksFor } from "../../asks.ts";
import { dutyThatApplies } from "../../good-enough.ts";
import { helps, needs, seatsOf, type Given } from "../../writes-one-record.ts";

/** A worker is shown the periods and nobody's name: who has no approved hours may be on leave, and a request is read by everybody (EE-612). */
const hoursApproved = { says: "hours that were approved", good: (t: Timesheet): boolean => t.status === "approved", shows: (t: Timesheet) => ({ period_start: t.period_start, period_end: t.period_end }) };
/** The last day of the latest period whose hours were approved. */
const payPeriod = (g: Given): string => String(g.of(Timesheet).map((t) => t.value.period_end).toSorted().at(-1));

export const program = process(e7_5_4, {
  title: "Administer payroll",
  activities: {
    "7.5.4.N1": asksFor(E7_5_4, {
      title: "Administer payroll", wants: PayRun, which: payPeriod,
      from: [needs(Timesheet, hoursApproved), needs(People, { shows: seatsOf }), helps(Obligation, { ...dutyThatApplies, shows: (o) => ({ title: o.title, due_date: o.due_date }) })],
      told: "Ask Finance for the pay run of one period. The period is the one of the approved timesheets that end last. In `about`, give its first and its last day as those timesheets hold them, and say that the approved hours are in the timesheets this request names, and that anybody who works here and is in none of them has to be asked about before the run. Name nobody, and say nothing about why somebody has no approved hours. Name by its title each duty that bears on paying people, such as a report or a tax, with its due date. Leave out the timesheets of earlier periods. State no wage, rate, tax or total, because the records shown hold none, and do not work one out.",
    }),
  },
  behind: true,
  triggers: [{ kind: "request" }, changed(Timesheet, ["period_start", "period_end", "status"]), changed(People, ["people"]), changed(Obligation, ["title", "status"])],
});
