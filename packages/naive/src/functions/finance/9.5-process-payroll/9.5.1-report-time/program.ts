// finance 9.5.1 "Report time". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// A person approves each sheet (9.5.1.2). The other three only read approved or open sheets and say what follows from
// them, so they hold no task: their figures are the words of their exit checks (./hours.ts works them out).

import { e9_5_1 } from "./element.ts";
import { modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, changed, process, reaches, task, unchecked, unwritten, type Check, type Facts } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { metWith, rounded } from "../../figures-and-words.ts";
import { numberIn } from "../../policies-in-force.ts";
import { lacksNothing, nobodyMade, readerOf, whileNoneIsReady } from "../../records-of-a-run.ts";
import {
  againstPlan, approverOf, cancelledWork, completed, dayByDay, daysAllowed, hoursToWatch, leaveLeft, leaveRule, leaveTaken, overTheLimit, paidShareRule, paidShares, people, rateOf, sheetsToApprove, shiftsWithNoHours, targetShare,
  waitsForApproval, weeklyLimit, yearSoFar,
} from "./hours.ts";

/** What the program says to a person, and what its activities say they worked out. */
export const prompts = {
  approveHours: { id: "approve-hours", text: "These hours were sent in for your approval. Read the days and what each hour was for, and say yes only if this person worked them and you are the one who approves their hours. A yes makes the sheet final and it can be paid. Say no to send it back, and say what is wrong." },
};

const timesheets = readerOf(Timesheet);
const sheetOf = (f: Facts, id: string): Timesheet | undefined => timesheets(f).find((s) => s.id === id)?.value;
const nobodyListed = (f: Facts): readonly string[] => { const none = nobodyMade(f, People); return none.length || people(f).length ? none : ["the people list names nobody"]; };
/** An exit check that only says figures: there is nothing it could have left undone. */
const says = (what: string, reads: readonly RecordHandle[], check: Check["check"]): Check => ({ says: what, reads: reads.map(placeOf), check });

export const program = process(e9_5_1, {
  title: "Report time",
  activities: {
    "9.5.1.1": activity({
      title: "Establish policies and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.5.1.2": activity({
      title: "Collect and record employee time worked",
      entry: lacksNothing("a person sent in a sheet, no day on it is longer than a day, and it is known who approves it", [Timesheet, People],
        (f) => { const none = [...nobodyMade(f, Timesheet), ...nobodyListed(f)]; return none.length ? none : whileNoneIsReady(sheetsToApprove(f), "nobody sent in a timesheet"); }),
      exit: says("the one who approves their hours answered every sheet that was sent in", [Timesheet, People, ShiftSchedule], (f) => {
        const { ready, waits } = sheetsToApprove(f), open = ready.filter((s) => s.status === "submitted");
        if (open.length) return { ok: false, why: open.map((s) => `${s.id} still waits for ${approverOf(f, s.person)}`).join("; ") };
        return metWith({ "Shifts that were planned but have no hours recorded, so the person can be asked": shiftsWithNoHours(f) }, waits);
      }),
      tasks: {
        "9.5.1.2.N1": task.person({
          title: "Approve the hours", act: modify(Timesheet, ["entries", "total_hours", "approver", "schedule", "status", "approved_on"]),
          reads: [Timesheet, People], mayRead: [ServiceEngagement, Project, ShiftSchedule], asks: prompts.approveHours,
          only: (r, f) => sheetsToApprove(f).ready.some((s) => s.id === r.id && s.status === "submitted"),
          // Only the yes of the one who approves this person's hours counts. Anybody else's leaves the sheet waiting.
          confirm: (r, f, by) => { const s = sheetOf(f, r.id), full = s && completed(f, s); return full === undefined ? {} : by === full.approver ? { ...full, status: "approved", approved_on: f.today } : full; },
          reject: () => ({ status: "rejected" }),
          restsOn: (r, f) => { const s = sheetOf(f, r.id); return s ? JSON.stringify(completed(f, s)) : ""; },
          shows: (r, f) => {
            const s = sheetOf(f, r.id);
            if (!s) return "";
            const full = completed(f, s), gone = cancelledWork(f, s);
            return [`${s.person} worked ${full.total_hours} hours from ${s.period_start} to ${s.period_end}, and ${full.approver} approves them.`,
              ...full.entries.map((e) => `${e.date}: ${e.hours} hours ${e.pay_code ?? "of no kind"}${e.task ? `, ${e.task}` : ""}${e.customer ? `, for ${e.customer}` : ""}${e.billable === undefined ? "" : e.billable ? ", charged to the customer" : ", not charged"}`),
              ...(s.note ? [`They wrote: ${s.note}`] : []), ...(gone.length ? [`Cancelled since: ${gone.join(", ")}.`] : [])].join("\n");
          },
        }),
      },
    }),
    "9.5.1.3": activity({
      title: "Analyze and report paid and unpaid leave",
      entry: lacksNothing("the sheets are approved, each line says what kind of hours it holds, and the leave rule gives its days", [Timesheet, People, Policy], (f) => {
        const rule = leaveRule(f), waits = waitsForApproval(f), sheets = yearSoFar(f);
        return [...nobodyMade(f, Timesheet), ...nobodyListed(f), ...waits, ...(sheets.ready.length ? [] : sheets.waits), ...(rule && daysAllowed(rule) === null ? [`the policy limit "${rule.name}" gives no number of days`] : [])];
      }),
      exit: says("each person's leave is set against what they are allowed", [Timesheet, People, Policy], (f) => {
        const { ready, waits } = yearSoFar(f);
        return metWith({ "Paid and unpaid leave each person took in the period, by kind": leaveTaken(ready), "How many days of paid leave each person has left": leaveLeft(f, ready) }, waits);
      }),
      tasks: {},
    }),
    "9.5.1.4": activity({
      title: "Monitor regular, overtime, and other hours",
      entry: lacksNothing("somebody's hours are written, no day is longer than a day, and the weekly limit gives its hours", [Timesheet, People, Policy], (f) => {
        const limit = weeklyLimit(f), sheets = hoursToWatch(f);
        return [...nobodyMade(f, Timesheet), ...nobodyListed(f), ...(sheets.ready.length ? [] : sheets.waits), ...(limit && numberIn(limit, "hours?\\b") === null ? [`the policy limit "${limit.name}" gives no number of hours`] : [])];
      }),
      exit: says("each person's hours are set against the plan and the weekly limit", [Timesheet, People, Policy, ShiftSchedule], (f) => {
        const { ready, waits } = hoursToWatch(f);
        return metWith({ "Regular, overtime and other hours for each person and day": dayByDay(ready), "Hours worked against hours planned": againstPlan(f, ready), "How many hours each person worked over the weekly limit": overTheLimit(f, ready) }, waits);
      }),
      tasks: {},
    }),
    "9.5.1.5": activity({
      title: "Analyze and report employee utilization",
      entry: lacksNothing("a sheet is approved, the business has a rule for the share of time that is paid for, and weekly hours are known", [Timesheet, Metric, People], (f) => {
        const shares = paidShares(f);
        return [...nobodyMade(f, Timesheet, Metric), ...nobodyListed(f), ...waitsForApproval(f), ...(nobodyMade(f, Metric).length || paidShareRule(f) ? [] : ["no active metric says how the share of paid work is worked out"]), ...(shares.ready.length ? [] : shares.waits)];
      }),
      exit: says("the share of each person's time that was paid for is set against the target", [Timesheet, Metric, People], (f) => {
        const { ready, waits } = paidShares(f), target = targetShare(paidShareRule(f)), each = (of: (_s: (typeof ready)[number]) => number): Readonly<Record<string, number>> => Object.fromEntries(ready.map((s) => [s.person, of(s)]));
        return metWith({
          "Hours each person could have worked, after leave, sickness and holidays": each((s) => s.could), "The share of the hours each person could have worked that went to paid work": each(rateOf),
          "How far each rate is from the target": target === null ? null : each((s) => rounded(rateOf(s) - target, 4)),
        }, waits);
      }),
      tasks: {},
    }),
  },
  triggers: [
    { kind: "request" }, reaches(Timesheet, "submitted", {}), reaches(Timesheet, "approved", {}), reaches(Timesheet, "cancelled", {}), reaches(Policy, "approved", { topic: ["labour"] }), reaches(ShiftSchedule, "approved", {}),
    changed(Timesheet, ["entries"]), changed(People, ["people"]), changed(Policy, ["limits"]), changed(ShiftSchedule, ["shifts"]), changed(Metric, ["status", "measurement_function", "target"]),
  ],
  requires: { meetings: [E9_1_1] },
  writes: [],
});
