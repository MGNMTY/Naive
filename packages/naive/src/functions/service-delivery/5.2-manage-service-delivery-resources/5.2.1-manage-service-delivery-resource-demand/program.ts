// service-delivery 5.2.1 "Manage service delivery resource demand". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { e5_2_1 } from "./element.ts";
import { activity, process, unchecked, unwritten, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import type * as T from "../../../../records/types/records.d.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { decisionNow, raising, ref, type AskFor, type Decide, type Reason } from "../../raises.ts";
import { assignedIn, daysOf, hoursOf, inOrder, jobOf, jobsOf, placesIn, quarterAhead, running, sum, touches, type Hours, type Place } from "../hours.ts";

/** The forecast of the delivery hours in a quarter. */
const expectedIn = (quarter: string) => ({ type: Forecast, id: `delivery-hours-${quarter}` });
const job = (r: Rec): string => ref(ServiceEngagement, r);
const named = (places: readonly Place[]): string => places.map((p) => `${p.place.id} on ${p.job.id}`).join(", ");

/** The hours customers expect in the quarter ahead, asked for once an engagement that runs into it ends in it or may change. */
const expected = (f: Facts): readonly AskFor[] => {
  const q = quarterAhead(f.today), into = running(f).filter((r) => touches(q, jobOf(r).start, jobOf(r).end));
  const open = (e: T.ServiceEngagement) => (e.changes ?? []).filter((c) => c.status === "requested");
  if (!into.some((r) => { const e = jobOf(r); return (e.end && e.end <= q.to) || open(e).length; })) return [];
  const line = (r: Rec): string => { const e = jobOf(r), changes = open(e); return [`${r.id} for ${e.client}, ${e.end ? `ends ${e.end}` : "no end, so it is counted for the whole quarter"}`,
    ...(e.objectives?.length ? [`wants: ${e.objectives.map((o) => o.statement).join(", ")}`] : []), ...(changes.length ? [`changes waiting for a yes: ${changes.map((c) => c.id).join(", ")}`] : [])].join("; "); };
  return [{ wants: Forecast, subject: expectedIn(q.id), about: [`the delivery hours customers expect in ${q.id}, one line for each engagement`, ...into.map(line)].join("\n"), basis: into.map(job) }];
};

/** What to plan for in the quarter ahead. The work is there whoever does it, so a place nobody holds yet counts too. */
const agreed = (f: Facts): readonly Decide[] => {
  const q = quarterAhead(f.today), places = placesIn(f, q), { hours, leftOut } = hoursOf(places);
  if (!places.length) return [];
  // The request this activity raises rests on this decision, so only one that rests on engagements holds what customers expect.
  const said = inOrder(f, Request).find((r) => { const v = r.value as unknown as T.Request; return r.id === requestIdFor(Forecast, expectedIn(q.id)) && ["requested", "approved"].includes(v.status) && (v.basis ?? []).some((b) => b.startsWith(`${ServiceEngagement.id}/`)); });
  const deals = inOrder(f, Opportunity).filter((o) => !["won", "lost"].includes(String(o.value["pipeline_stage"]))), on = (r: Rec) => (p: Place): boolean => p.job.id === r.id;
  const reasons: readonly Reason[] = [
    ...jobsOf(places).map((r): Reason => ({ claim: `${r.id} takes ${hoursOf(places.filter(on(r))).hours} hours a week in ${q.id}`, kind: "for", from: [job(r)] })),
    ...jobsOf(leftOut).map((r): Reason => ({ claim: `left out, because the hours a week are not stated: ${named(leftOut.filter(on(r)))}`, kind: "context", from: [job(r)] })),
    ...(deals.length ? deals.map((o): Reason => ({ claim: `${o.id} is still open. It states no hours, so it adds nothing to the figure`, kind: "context", from: [ref(Opportunity, o)] }))
      : [{ claim: "the figure counts running engagements alone, because no opportunity is open", kind: "context", from: [] } satisfies Reason]),
    ...(said ? [{ claim: `${said.id} holds the hours customers expect`, kind: "context", from: [ref(Request, said)] } satisfies Reason] : []),
  ];
  return [{ id: `agreed-demand-${q.id}`, question: `How many delivery hours should we plan for in ${q.id}?`, class: "set-priorities", reasons,
    options: [`the figure worked out: ${hours} hours a week`, ...(said ? ["the figure customers expect", "another figure"] as const : ["another figure"] as const)] }];
};

/** What one period of a demand forecast says, beside what is assigned in it. */
interface Period extends Hours { readonly name: string; readonly to: string; readonly forecast: number }
const planOf = (r: Rec): T.Forecast => r.value as unknown as T.Forecast;
const demand = (f: Facts): readonly Rec[] => inOrder(f, Forecast).filter((r) => planOf(r).kind === "demand" && !["superseded", "retired"].includes(String(planOf(r).status)));
/** The periods of a forecast's demand lines, in the order of the lines. Lines of one period are added up. */
const periods = (f: Facts, r: Rec): readonly Period[] => {
  const plan = planOf(r), lines = plan.lines.filter((l) => l.measure === "delivery hours a week" && l.quantity !== undefined);
  return [...new Set(lines.map((l) => l.period))].map((name) => { const days = daysOf(name) ?? { from: plan.period_start, to: plan.period_end }; return { name, to: days.to, forecast: sum(lines.filter((l) => l.period === name).map((l) => l.quantity!)), ...assignedIn(f, days) }; });
};
/** The places of several periods, each once, in the order of their engagements. */
const once = (places: readonly Place[]): readonly Place[] => [...new Map(places.map((p) => [p.place, p])).values()].toSorted((a, b) => a.job.id < b.job.id ? -1 : a.job.id > b.job.id ? 1 : 0);
const missed = (p: Period): boolean => p.hours !== p.forecast;

/** A new demand line for each forecast still running that has none, or whose line is not what is assigned. */
const revised = (f: Facts): readonly AskFor[] => demand(f).filter((r) => planOf(r).period_end >= f.today).flatMap((r) => {
  const plan = planOf(r), lines = periods(f, r), off = lines.filter((p) => p.to >= f.today && missed(p));
  if (lines.length && !off.length) return [];
  const read: readonly Hours[] = lines.length ? off : [assignedIn(f, { from: plan.period_start, to: plan.period_end })], leftOut = once(read.flatMap((h) => h.leftOut));
  const about = lines.length ? off.map((p) => `a revised demand line for ${p.name}: ${p.hours} hours are assigned against ${p.forecast} forecast`)
    : [`a demand line for ${r.id}, from ${plan.period_start} to ${plan.period_end}: it has no demand line, and ${read[0]!.hours} hours are assigned`];
  return [{ wants: Forecast, subject: { type: Forecast, id: r.id }, about: [...about, ...(leftOut.length ? [`left out, because the hours a week are not stated: ${named(leftOut)}`] : [])].join(". "),
    basis: [ref(Forecast, r), ...jobsOf(once(read.flatMap((h) => h.counted))).map(job)] }];
});

/** Whether to change the method, once a forecast whose period has ended missed the hours assigned. */
const method = (f: Facts): readonly Decide[] => {
  const reasons = demand(f).filter((r) => planOf(r).period_end < f.today).flatMap((r): readonly Reason[] => {
    const off = periods(f, r).filter(missed), assumes = planOf(r).assumptions ?? [];
    if (!off.length) return [];
    return [
      { claim: `${r.id}: ${off.map((p) => `${p.forecast} hours were forecast for ${p.name} and ${p.hours} are assigned, so it missed by ${sum([Math.abs(p.hours - p.forecast)])}`).join("; ")}`, kind: "for", from: [ref(Forecast, r), ...jobsOf(once(off.flatMap((p) => p.counted))).map(job)] },
      { claim: assumes.length ? `${r.id} assumes: ${assumes.join("; ")}` : `${r.id} states no assumptions, so it is judged on its miss alone`, kind: "context", from: [ref(Forecast, r)] },
      ...once(off.flatMap((p) => p.leftOut)).map((p): Reason => ({ claim: `${p.place.id} on ${p.job.id} is left out, because its hours a week are not stated`, kind: "context", from: [job(p.job)] })),
    ];
  });
  return reasons.length ? [{ id: "forecasting-method", question: "Should we change how we work out the demand for delivery?", options: ["keep the method", "change what it assumes", "use another method"], class: "set-priorities", reasons }] : [];
};

export const program = process(e5_2_1, {
  title: "Manage service delivery resource demand",
  activities: {
    "5.2.1.1": activity({
      title: "Monitor pipeline",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.1.2": activity({
      title: "Develop baseline forecasts",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.1.3": raising("5.2.1.3", "Collaborate with customers", [
      { raises: "requests", title: "Ask for the hours customers expect", needs: [ServiceEngagement], names: ["wants-forecast--forecast--"], wanted: expected },
    ]),
    "5.2.1.4": raising("5.2.1.4", "Develop consensus forecast", [
      { raises: "decisions", title: "Ask how many hours to plan for", needs: [ServiceEngagement], mayRead: [Opportunity, Request], names: ["agreed-demand-"], wanted: agreed },
      { raises: "requests", title: "Ask for the forecast of what is agreed", needs: [ServiceEngagement], mayRead: [Opportunity, DecisionRecord], names: ["wants-forecast--forecast--"], wanted: (f) => agreed(f).map((d) => ({ wants: Forecast, subject: expectedIn(quarterAhead(f.today).id), about: `the delivery hours to plan for in ${quarterAhead(f.today).id}`, basis: [`${DecisionRecord.id}/${decisionNow(f, d.id)}`] })) },
    ]),
    "5.2.1.5": activity({
      title: "Determine availability of skills to deliver on current and forecast customer orders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "5.2.1.6": raising("5.2.1.6", "Monitor activity against forecast and revise forecast", [
      { raises: "requests", title: "Ask for a revised demand line", needs: [Forecast, ServiceEngagement], names: ["wants-forecast--forecast--"], wanted: revised },
    ]),
    "5.2.1.7": raising("5.2.1.7", "Evaluate and revise forecasting approach", [
      { raises: "decisions", title: "Ask whether to change the method", needs: [Forecast, ServiceEngagement], names: ["forecasting-method"], wanted: method },
    ]),
    "5.2.1.8": activity({
      title: "Measure forecast accuracy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
});
