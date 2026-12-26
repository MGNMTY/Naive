// The sums the demand for delivery rests on: the quarter ahead, the days a forecast line covers, and the hours a week the
// engagements take in them. Worked out on every read and never stored.
import type { Facts, Rec } from "../../../engine/program/program.ts";
import { addDays } from "../../../platform/clock.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import type * as T from "../../../records/types/records.d.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { all } from "../raises.ts";

/** A run of days, the first and the last included. */
export interface Days { readonly from: string; readonly to: string }
export type Assignment = NonNullable<T.ServiceEngagement["assignments"]>[number];
/** An assignment and the engagement it is on. */
export interface Place { readonly job: Rec; readonly place: Assignment }
/** The hours a week of some places, with the ones that state none left out and named. */
export interface Hours { readonly hours: number; readonly counted: readonly Place[]; readonly leftOut: readonly Place[] }

/** The live records of a type, by id. */
export const inOrder = (f: Facts, type: RecordHandle): readonly Rec[] => all(f, type).toSorted((a, b) => a.id < b.id ? -1 : 1);
export const jobOf = (r: Rec): T.ServiceEngagement => r.value as unknown as T.ServiceEngagement;
/** The engagements the places are on, each once, in the order given. */
export const jobsOf = (places: readonly Place[]): readonly Rec[] => [...new Map(places.map((p) => [p.job.id, p.job])).values()];
/** A sum of hours, without the sliver that adding fractions leaves. */
export const sum = (hours: readonly number[]): number => Math.round(hours.reduce((a, b) => a + b, 0) * 1e6) / 1e6;

const quarter = (year: number, n: number): Days => ({ from: `${year}-${String(n * 3 - 2).padStart(2, "0")}-01`, to: `${year}-${["03-31", "06-30", "09-30", "12-31"][n - 1]!}` });
/** The calendar quarter after the one a day is in, and its name. */
export const quarterAhead = (today: string): Days & { readonly id: string } => {
  const now = Math.ceil(Number(today.slice(5, 7)) / 3), [year, n] = now === 4 ? [Number(today.slice(0, 4)) + 1, 1] : [Number(today.slice(0, 4)), now + 1];
  return { id: `${year}-q${n}`, ...quarter(year, n) };
};
/** The Monday to the Sunday of the week a day is in. */
export const weekOf = (day: string): Days => { const from = addDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7)); return { from, to: addDays(from, 6) }; };
/** The days a forecast line's period names: a quarter, a month or an ISO week. Null when it is written any other way. */
export const daysOf = (period: string): Days | null => {
  const [, year, kind, digits] = /^(\d{4})-([qQ](?=[1-4]$)|[wW](?=\d\d$)|(?=(?:0[1-9]|1[0-2])$))(\d+)$/.exec(period) ?? [];
  if (!year || !digits) return null;
  if (/q/i.test(kind!)) return quarter(Number(year), Number(digits));
  if (/w/i.test(kind!)) {
    // The fourth of January is always in week 1.
    return weekOf(addDays(`${year}-01-04`, (Number(digits) - 1) * 7));
  }
  const from = `${year}-${digits}-01`;
  return { from, to: addDays(`${addDays(from, 31).slice(0, 7)}-01`, -1) };
};

/** Whether something that starts and ends on these days touches the period. A side with no day is open. */
export const touches = (days: Days, starts: string | null | undefined, ends: string | null | undefined): boolean => (!starts || starts <= days.to) && (!ends || ends >= days.from);
/** Whether an engagement's hours count in a period: a running one always, and one closed since for a period that is over. */
const worked = (f: Facts, days: Days, e: T.ServiceEngagement): boolean => e.status === "active" || (e.status === "closed" && days.to < f.today && (!e.closed_on || e.closed_on >= days.from));
export const running = (f: Facts): readonly Rec[] => inOrder(f, ServiceEngagement).filter((r) => jobOf(r).status === "active");
/** Every place on an engagement that counts in the period and whose days, or else the engagement's, touch the period. */
export const placesIn = (f: Facts, days: Days): readonly Place[] => inOrder(f, ServiceEngagement).filter((r) => worked(f, days, jobOf(r))).flatMap((job) => { const e = jobOf(job); return (e.assignments ?? []).filter((a) => touches(days, a.starts ?? e.start, a.ends ?? e.end)).map((place) => ({ job, place })); });
export const hoursOf = (places: readonly Place[]): Hours => {
  const counted = places.filter((p) => p.place.hours_per_week !== undefined);
  return { hours: sum(counted.map((p) => p.place.hours_per_week!)), counted, leftOut: places.filter((p) => p.place.hours_per_week === undefined) };
};
/** The hours assigned: the places somebody holds. */
export const assignedIn = (f: Facts, days: Days): Hours => hoursOf(placesIn(f, days).filter((p) => p.place.holder));
