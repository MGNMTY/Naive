// human-capital 7.5.4 "Administer payroll". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_5_4 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { E7_1_1, E7_5_4 } from "../../handles.ts";
import { asksFor } from "../../asks.ts";
import { dutyThatApplies } from "../../good-enough.ts";
import { helps, needs, type Given } from "../../writes-one-record.ts";

const hoursApproved = { says: "hours that were approved", good: (t: Timesheet): boolean => t.status === "approved" };
/** The last day of the latest period whose hours were approved. */
const payPeriod = (g: Given): string => String(g.of(Timesheet).map((t) => t.value.period_end).toSorted().at(-1));

export const program = process(e7_5_4, {
  title: "Administer payroll",
  activities: {
    "7.5.4.N1": asksFor(E7_5_4, {
      title: "Administer payroll", wants: PayRun, which: payPeriod,
      from: [needs(Timesheet, hoursApproved), needs(People), helps(Obligation, dutyThatApplies)],
      told: "Ask Finance for the pay run of one period. The period is the one of the approved timesheets that end last. In `about`, give its first and its last day as those timesheets hold them, and say whose hours are approved for it, by name and role. Name everybody else who works here as having no approved hours for the period, so nobody is left out unseen. Name by its title each duty that bears on paying people, such as a report or a tax, with its due date. Leave out the timesheets of earlier periods. State no wage, rate, tax or total, because the records shown hold none, and do not work one out.",
    }),
  },
  triggers: [{ kind: "request" }, changed(Timesheet, ["period_start", "period_end", "status"]), changed(People, ["people"]), changed(Obligation, ["title", "status"])],
  requires: { meetings: [E7_1_1] },
});
