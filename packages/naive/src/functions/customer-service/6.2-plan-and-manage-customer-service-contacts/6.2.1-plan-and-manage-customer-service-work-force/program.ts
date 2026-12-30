// customer-service 6.2.1 "Plan and manage customer service work force". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_2_1 } from "./element.ts";
import { create, modify } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, changed, process, task } from "../../../../engine/program/program.ts";
import { ContactReview } from "../../../../records/types/contact-review.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { keeps, raises } from "../../activity-tasks.ts";
import { eachStands, whenDue } from "../when-due.ts";
import { contactForecast, contactForecastAgain } from "./6.2.1.1-forecast-volume-of-customer-service-contacts/contact-forecast.ts";
import { scheduleUnwanted, scheduleWanted } from "./6.2.1.2-schedule-customer-service-workforce/schedule-wanted.ts";
import { timeOnCases } from "./6.2.1.3-track-work-force-utilization/time-on-cases.ts";
import { contactShown, contactsToReview, isUnread, reviewedBy, reviewRefused, reviewsAskedFor } from "./6.2.1.4-monitor-and-evaluate-quality-of-customer-interactions-with-customer-service-representatives/contacts-to-review.ts";

/** What a person is asked about each contact. A list is typed at the terminal as data, so the question shows one. */
const READ_AGAIN = `Has somebody read or listened to this contact again? Say yes once they have, and give in marks one mark for each question below: the question word for word, met, partly, not-met or does-not-apply, and why, which is what in the contact shows it. Say no if nobody has done it yet, and you are asked again later.
You may also give in teaches what the business can learn from it, in told what the person who handled it was told, in recording what was read or listened to, and in worker who that person is on your list of workers. Leave out what you do not know. The review is kept as yours and as of today, unless you give another person in marked_by or another day in reviewed_on.
Typed at the terminal, marks is a list such as [{"question":"The first question","mark":"met","why":"What shows it"},{"question":"The second question","mark":"not-met","why":"What shows it"}]. teaches is a list such as ["What it teaches"], and marked_by one such as [{"kind":"person","id":"who read it"}]. told is one such as {"what":"What they were told","on":"2026-12-01"}, and recording one such as {"source":"text"}.`;

export const program = process(e6_2_1, {
  title: "Plan and manage customer service work force",
  activities: {
    "6.2.1.1": activity({
      title: "Forecast volume of customer service contacts",
      entry: whenDue("a case was opened in the last three full months", [SupportCase], contactForecast),
      exit: eachStands("the forecast of the month stands", Forecast, [SupportCase, Timesheet], contactForecast),
      tasks: {
        "6.2.1.1.N1": task.code.compute({ title: "Forecast the month's contacts", act: create(Forecast), reads: [SupportCase], mayRead: [Timesheet], compute: contactForecast }),
        "6.2.1.1.N2": task.code.compute({ title: "Forecast the month's contacts, corrected", act: modify(Forecast, ["lines", "assumptions"]), reads: [SupportCase], mayRead: [Timesheet, Forecast], compute: contactForecastAgain }),
      },
    }),
    "6.2.1.2": activity({
      title: "Schedule customer service workforce",
      entry: whenDue("a forecast whose period is not over says how many people it takes", [Forecast, TeamPlan], scheduleWanted, { by: "6.2.1.2", gone: scheduleUnwanted }),
      exit: eachStands("a schedule is asked for each such forecast", Request, [Forecast, TeamPlan], scheduleWanted),
      tasks: raises("6.2.1.2", { title: "Ask for the schedule", reads: [Forecast, TeamPlan], due: scheduleWanted, gone: scheduleUnwanted }),
    }),
    "6.2.1.3": activity({
      title: "Track work force utilization",
      entry: whenDue("the measure is in use, a case of last month says how long it took and hours worked in it are approved", [SupportCase, Timesheet, Metric], timeOnCases),
      exit: eachStands("the reading of last month stands", MetricReading, [SupportCase, Timesheet, Metric], timeOnCases),
      tasks: keeps("6.2.1.3", { measure: "support-utilization", title: "Read the share of the hours that went into cases", reads: [SupportCase, Timesheet, Metric], due: timeOnCases }),
    }),
    "6.2.1.4": activity({
      title: "Monitor and evaluate quality of customer interactions with customer service representatives",
      // A contact is not named as a record that is needed, or a person would be asked to write one down that never happened.
      entry: whenDue("the policy names its questions and a contact with a customer last month is still to be read again", [SupportPolicy], contactsToReview),
      exit: reviewsAskedFor,
      tasks: {
        "6.2.1.4.N1": leaving(task.code.compute({ title: "Pick the contacts to read again", act: create(ContactReview), reads: [SupportPolicy], mayRead: [Interaction, ContactReview], compute: contactsToReview }), ["marks", "marked_by", "reviewed_on"]),
        "6.2.1.4.N2": task.person({
          title: "Say what reading each contact again showed", act: create(ContactReview), reads: [SupportPolicy], mayRead: [Interaction, ContactReview],
          asks: { id: "6.2.1.4-review", text: READ_AGAIN },
          confirm: reviewedBy, fill: ["marks"], mayFill: ["teaches", "told", "recording", "worker", "marked_by", "reviewed_on"], only: isUnread, shows: contactShown, refuses: reviewRefused,
        }),
      },
    }),
  },
  // A month ends whether or not a record changed, and its figures are due then.
  triggers: [
    { kind: "schedule", every: "monthly" }, { kind: "request" },
    changed(SupportCase, ["opened", "handling_minutes"]), changed(Timesheet, ["entries", "status", "person"]), changed(TeamPlan, ["roles"]),
    changed(Forecast, ["kind", "period_end", "lines", "status"]), changed(Metric, ["status"], { ids: ["support-utilization"] }),
    changed(Interaction, ["happened_at", "customer", "by"]), changed(SupportPolicy, ["quality_checks"]),
  ],
});
