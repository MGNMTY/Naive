// What the timesheets of a business say: how a sheet is completed for its approver, and the leave, overtime and paid
// share that follow from the hours on it. Every rule here is worked out by code from the records, and stores nothing.
import type { Facts } from "../../../../engine/program/program.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { orUnknown, rounded, total } from "../../figures-and-words.ts";
import { limitOn, numberIn, wordsOfLimit, type Limit } from "../../policies-in-force.ts";
import { groupedBy, readerOf, sortedBy, type Sorted } from "../../records-of-a-run.ts";

type Line = Timesheet["entries"][number];
type Person = People["people"][number];
type PerPerson = Readonly<Record<string, number>>;

const timesheets = readerOf(Timesheet), lists = readerOf(People), jobs = readerOf(ServiceEngagement), projects = readerOf(Project), plans = readerOf(ShiftSchedule), metrics = readerOf(Metric);
const sheets = (f: Facts): readonly Timesheet[] => timesheets(f).map((s) => s.value);
export const people = (f: Facts): readonly Person[] => lists(f).flatMap((l) => l.value.people);
const personOf = (f: Facts, id: string): Person | undefined => people(f).find((p) => p.id === id);

const AWAY: ReadonlySet<Line["pay_code"]> = new Set<Line["pay_code"]>(["holiday", "sick", "leave", "unpaid"]);
const isAway = (e: Line): boolean => AWAY.has(e.pay_code);
const isWork = (e: Line): boolean => e.pay_code === "regular" || e.pay_code === "overtime";
const hoursOf = (lines: readonly Line[]): number => total(lines, (e) => e.hours);
/** The days that add up to more hours than a day has. */
const tooLong = (lines: readonly Line[]): readonly string[] => [...groupedBy(lines, (e) => e.date)].filter(([, es]) => hoursOf(es) > 24).map(([d]) => d);
const overlaps = (a: { readonly from: string; readonly to: string }, s: Timesheet): boolean => a.from <= s.period_end && a.to >= s.period_start;

// 9.5.1.2: a sheet a person sent in, completed for the one who approves their hours.

/** Who approves a person's hours: the one they report to. The one who reports to nobody approves their own, and those of somebody who has left. */
export const approverOf = (f: Facts, person: string): string | null => {
  const all = people(f), listed = all.find((p) => p.id === person), tops = all.filter((p) => p.reports_to === null || all.length === 1);
  if (listed?.reports_to) return listed.reports_to;
  if (listed) return tops.includes(listed) ? listed.id : null;
  return tops.length === 1 ? tops[0]?.id ?? null : null;
};
/** The sheets this activity has to do with: the ones sent in, and the ones already approved, which stand. */
const sentIn = (f: Facts): readonly Timesheet[] => sheets(f).filter((s) => s.status === "submitted" || s.status === "approved");
export const sheetsToApprove = (f: Facts): Sorted<Timesheet> => sortedBy(sentIn(f), (s) => s.status === "approved" ? [] : [
  ...tooLong(s.entries).map((d) => `the timesheet ${s.id} has more than 24 hours on ${d}`),
  ...(people(f).length && approverOf(f, s.person) === null ? [`the people list does not say who approves the hours of ${s.person}`] : []),
]);

/** The one job a line of work belongs to: the job whose title the person wrote in the task. Two jobs that fit as well are none. */
const jobOf = (f: Facts, e: Line): ServiceEngagement | null => {
  const task = (e.task ?? "").toLowerCase(), fits = jobs(f).map((j) => j.value).filter((j) => task.includes(j.title.toLowerCase()) && (e.customer === undefined || e.customer === j.client)).toSorted((a, b) => b.title.length - a.title.length);
  const [first, second] = fits;
  return first && second?.title.length !== first.title.length ? first : null;
};
/** A line with the customer and whether it is billable copied from the job. What the person wrote themselves is kept. */
const lineWithJob = (f: Facts, e: Line): Line => {
  const job = jobOf(f, e);
  return job === null ? e : { ...e, customer: job.client, ...(e.billable === undefined && job.price_model !== undefined ? { billable: job.price_model === "time-and-materials" } : {}) };
};
/** The approved plan for the days of a sheet: the one that names this person, else one that leaves open who works. */
const planOf = (f: Facts, s: Timesheet): string | undefined => {
  const agreed = plans(f).filter((p) => p.value.status === "approved" && overlaps({ from: p.value.starts, to: p.value.ends }, s));
  return (agreed.find((p) => p.value.shifts?.some((x) => x.person === s.person)) ?? agreed.find((p) => !p.value.shifts?.length || p.value.shifts.some((x) => x.person === undefined)))?.id;
};
/** All that code settles of a sheet before its approver sees it. */
export const completed = (f: Facts, s: Timesheet): Pick<Timesheet, "entries" | "total_hours" | "approver" | "schedule"> =>
  ({ entries: s.entries.map((e) => lineWithJob(f, e)), total_hours: rounded(hoursOf(s.entries)), approver: approverOf(f, s.person) ?? undefined, schedule: planOf(f, s) });
/** Work on the sheet that belongs to a job or a project that was cancelled, which its approver has to know. */
export const cancelledWork = (f: Facts, s: Timesheet): readonly string[] => {
  const gone = [...jobs(f).filter((j) => j.value.status === "cancelled").map((j) => j.value.title), ...projects(f).filter((p) => p.value.status === "cancelled").map((p) => p.value.name)];
  return gone.filter((name) => s.entries.some((e) => (e.task ?? "").toLowerCase().includes(name.toLowerCase())));
};
/** The days up to today a person was planned to work, in the time the sheets sent in are for, with no hours written. Null when no shift names anybody. */
export const shiftsWithNoHours = (f: Facts): Readonly<Record<string, readonly string[]>> | null => {
  const sent = sentIn(f), named = plannedShifts(f).filter((x) => x.day <= f.today && sent.some((s) => overlaps({ from: x.day, to: x.day }, s)));
  const bare = named.filter((x) => !sent.some((s) => s.person === x.person && s.entries.some((e) => e.date === x.day)));
  return named.length ? Object.fromEntries([...groupedBy(bare, (x) => x.person)].map(([who, xs]) => [who, [...new Set(xs.map((x) => x.day))].toSorted()])) : null;
};
type Shift = { readonly person: string; readonly day: string; readonly hours: number };
const plannedShifts = (f: Facts): readonly Shift[] => plans(f).filter((p) => p.value.status === "approved").flatMap((p) => p.value.shifts ?? [])
  .flatMap((x) => (x.person === undefined ? [] : [{ person: x.person, day: x.starts.slice(0, 10), hours: (Date.parse(x.ends) - Date.parse(x.starts)) / 3_600_000 }]));

// 9.5.1.3: leave taken, and leave left.

/** The sheets one person's hours are read from, once each of them is good enough to read. */
type Hours = { readonly person: string; readonly lines: readonly Line[] };
const byPerson = (all: readonly Timesheet[]): readonly Hours[] => [...groupedBy(all, (s) => s.person)].map(([person, own]) => ({ person, lines: own.flatMap((s) => s.entries) }));
const noKind = (h: Hours): readonly string[] => (h.lines.some((e) => e.pay_code === undefined) ? [`a line on the timesheet of ${h.person} does not say what kind of hours it holds`] : []);
/** Why no approved sheet can be read yet, or nothing when there is one or every sheet was taken back. */
export const waitsForApproval = (f: Facts): readonly string[] =>
  sheets(f).some((s) => s.status === "approved") || !sheets(f).some((s) => s.status === "submitted" || s.status === "draft" || s.status === undefined) ? [] : ["no timesheet is approved yet"];
const approved = (f: Facts): readonly Timesheet[] => sheets(f).filter((s) => s.status === "approved");

/** This year's hours of each person, from the approved sheets. */
export const yearSoFar = (f: Facts): Sorted<Hours> => sortedBy(byPerson(approved(f).map((s) => ({ ...s, entries: s.entries.filter((e) => e.date.slice(0, 4) === f.today.slice(0, 4)) }))), noKind);
/** The rule for paid leave in a year. Other leave, such as sick or parental leave, has its own rules. */
const isPaidLeave = (l: Limit): boolean => /\b(leave|holidays?|vacation)\b/i.test(wordsOfLimit(l)) && !/\b(sick|unpaid|parental|maternity|paternity|carr(y|ied))\b/i.test(wordsOfLimit(l));
export const leaveRule = (f: Facts): Limit | undefined => limitOn(f, "labour", isPaidLeave);
/** The days of paid leave the rule gives, where a week is five days. */
export const daysAllowed = (l: Limit): number | null => { const weeks = numberIn(l, "weeks?\\b"); return numberIn(l, "days?\\b") ?? (weeks === null ? null : weeks * 5); };
/** Each person's hours away, by kind. */
export const leaveTaken = (all: readonly Hours[]): Readonly<Record<string, Readonly<Record<string, number>>>> =>
  Object.fromEntries(all.flatMap((h) => { const away = groupedBy(h.lines.filter(isAway), (e) => e.pay_code ?? ""); return away.size ? [[h.person, Object.fromEntries([...away].map(([k, es]) => [k, rounded(hoursOf(es))]))]] : []; }));
/** The days of paid leave each person has left. Nobody's day has a length while their weekly hours are not known. */
export const leaveLeft = (f: Facts, all: readonly Hours[]): PerPerson | null => {
  const rule = leaveRule(f), days = rule ? daysAllowed(rule) : null;
  return days === null ? null : orUnknown(Object.fromEntries(all.flatMap((h) => {
    const week = personOf(f, h.person)?.hours_per_week;
    return week ? [[h.person, rounded(days - hoursOf(h.lines.filter((e) => e.pay_code === "leave")) / (week / 5))]] : [];
  })));
};

// 9.5.1.4: hours for each day, against the plan and the weekly limit.

const isLive = (s: Timesheet): boolean => s.status !== "cancelled" && s.status !== "rejected";
/** The sheets to watch: every one still open, because a long week is best caught before it ends, and those of the newest period. */
const watched = (f: Facts): readonly Timesheet[] => {
  const live = sheets(f).filter(isLive), newest = live.map((s) => s.period_end).toSorted().at(-1);
  return live.filter((s) => s.status !== "approved" && s.status !== "fulfilled" || s.period_end === newest);
};
export const hoursToWatch = (f: Facts): Sorted<Hours> => sortedBy(byPerson(watched(f)), (h) => tooLong(h.lines).map((d) => `the timesheet of ${h.person} has more than 24 hours on ${d}`));
/** Each person's hours by day and kind. */
export const dayByDay = (all: readonly Hours[]): Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, number>>>>>> =>
  Object.fromEntries(all.map((h) => [h.person, Object.fromEntries([...groupedBy(h.lines, (e) => e.date)].map(([d, es]) => [d, Object.fromEntries([...groupedBy(es, (e) => e.pay_code ?? "other")].map(([k, own]) => [k, rounded(hoursOf(own))]))]))]));
/** Hours worked against the hours planned up to today in the same time, for everyone a shift names. */
export const againstPlan = (f: Facts, all: readonly Hours[]): Readonly<Record<string, { readonly worked: number; readonly planned: number }>> | null => orUnknown(Object.fromEntries(all.flatMap((h) => {
  const own = watched(f).filter((s) => s.person === h.person), planned = plannedShifts(f).filter((x) => x.person === h.person && x.day <= f.today && own.some((s) => overlaps({ from: x.day, to: x.day }, s)));
  return planned.length ? [[h.person, { worked: rounded(hoursOf(h.lines.filter(isWork))), planned: rounded(total(planned, (x) => x.hours)) }]] : [];
})));
const mondayOf = (day: string): string => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
const isWeekly = (l: Limit): boolean => /\bweek/i.test(wordsOfLimit(l)) && /\bhours?\b/i.test(wordsOfLimit(l)) && !/\b(leave|holidays?|vacation|notice|rest)\b/i.test(l.name);
export const weeklyLimit = (f: Facts, day = f.today): Limit | undefined => limitOn(f, "labour", isWeekly, day);
/**
 * How many hours each person worked over the weekly limit. A week is judged by the limit in force when it began, over
 * all the sheets it falls on. Null when there is no limit to judge a week by.
 */
export const overTheLimit = (f: Facts, all: readonly Hours[]): PerPerson | null => {
  const every = byPerson(sheets(f).filter(isLive)), limitAt = (monday: string): number | null => { const l = weeklyLimit(f, monday); return l ? numberIn(l, "hours?\\b") : null; };
  const weeks = all.flatMap((h) => {
    const mine = groupedBy((every.find((x) => x.person === h.person)?.lines ?? []).filter(isWork), (e) => mondayOf(e.date));
    return [...new Set(h.lines.map((e) => mondayOf(e.date)))].flatMap((monday) => { const limit = limitAt(monday); return limit === null ? [] : [{ person: h.person, over: Math.max(0, hoursOf(mine.get(monday) ?? []) - limit) }]; });
  });
  if (!weeks.length && (all.length || limitAt(f.today) === null)) return null;
  return Object.fromEntries([...groupedBy(weeks.filter((w) => w.over > 0), (w) => w.person)].map(([who, own]) => [who, rounded(total(own, (w) => w.over))]));
};

// 9.5.1.5: the share of each person's time that went to paid work.

/** The business's own rule for the share of time that is paid for. Without one there is no share to say. */
export const paidShareRule = (f: Facts): Metric | undefined => metrics(f).map((m) => m.value)
  .find((m) => m.status === "active" && !!m.measurement_function && /utili[sz]ation|billable|\bpa(id|ys?) (for|work|share|time|hours)|share of (paid|time)/i.test(`${m.name} ${m.information_need} ${m.attribute} ${m.measurement_function}`));
/** One person's newest approved hours, and the hours they could have worked. */
export type Share = { readonly person: string; readonly could: number; readonly paid: number };
/** The newest period with an approved sheet, for each person whose weekly hours are known and whose work says whether it is paid for. */
export const paidShares = (f: Facts): Sorted<Share> => {
  const all = approved(f), newest = all.toSorted((a, b) => a.period_end.localeCompare(b.period_end)).at(-1), own = newest ? all.filter((s) => overlaps({ from: newest.period_start, to: newest.period_end }, s)) : [];
  const read = [...groupedBy(own, (s) => s.person)].map(([person, theirs]) => {
    const lines = theirs.flatMap((s) => s.entries), days = total(theirs, (s) => (Date.parse(s.period_end) - Date.parse(s.period_start)) / 86_400_000 + 1), week = personOf(f, person)?.hours_per_week ?? 0;
    return { person, lines, week, could: rounded(week * days / 7 - hoursOf(lines.filter(isAway))), paid: hoursOf(lines.filter((e) => isWork(e) && e.billable === true)) };
  });
  return sortedBy(read, (r) => [
    ...(!personOf(f, r.person) ? [`${r.person} is not on the people list, so their weekly hours are not known`] : r.week <= 0 ? [`the people list gives no weekly hours for ${r.person}`] : r.could <= 0 ? [`${r.person} was away the whole time`] : []),
    ...(r.lines.some((e) => !isAway(e) && (e.pay_code === undefined || e.billable === undefined)) ? [`a line of work on the timesheet of ${r.person} does not say whether it is billable`] : []),
  ]);
};
export const rateOf = (s: Share): number => rounded(s.paid / s.could, 4);
/** The share the business aims for, as a share even where it is written in percent. */
export const targetShare = (m: Metric | undefined): number | null => m?.target === undefined ? null : /percent|%/i.test(m.unit) ? m.target.value / 100 : m.target.value;
