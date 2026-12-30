// What more than one activity of 13.3.4 works out from the records: what is in use, which figures were counted, and which month is over.

import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { addDays } from "../../../../platform/clock.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { all } from "../../activity-parts.ts";

/** The named fields of each record, with its id, as a worker is shown them. Pure. */
export const show = (rs: readonly Rec[], ...fields: readonly string[]) => rs.map((r) => Object.fromEntries(["id", ...fields].flatMap((k) => (r.value[k] === undefined ? [] : [[k, r.value[k]]]))));
/** A field that holds a list, or an empty list when it is not there. Pure. */
export const listOf = <T>(r: Rec, field: string): readonly T[] => (Array.isArray(r.value[field]) ? r.value[field] as readonly T[] : []);
/** The words of a field, or nothing. Pure. */
export const textOf = (r: Rec, field: string): string | undefined => (typeof r.value[field] === "string" ? r.value[field] : undefined);

/** The processes people work by today. */
export const inUse = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "active");
/** The goals a person said stand. */
export const goals = (f: Facts): readonly Rec[] => all(f, Goal).filter((r) => r.value["status"] === "active");

/** The first and the last day of the last month that is over. Pure. */
export const lastMonth = (today: string): { readonly first: string; readonly last: string } => {
  const last = addDays(`${today.slice(0, 8)}01`, -1);
  return { first: `${last.slice(0, 8)}01`, last };
};

/** The readings that were counted, and not planned or forecast. */
export const counted = (f: Facts): readonly Rec[] => all(f, MetricReading).filter((r) => (r.value["scenario"] ?? "actual") === "actual");
/** The newest counted readings of each measure, as many as asked for, the newest first. */
export const newest = (f: Facts, most: number): readonly Rec[] => {
  const byDay = counted(f).toSorted((a, b) => String(b.value["as_of"]).localeCompare(String(a.value["as_of"])));
  return byDay.filter((r) => byDay.filter((x) => x.value["metric"] === r.value["metric"]).indexOf(r) < most);
};

/** How the id of a review's decision begins. 13.3.4.5 writes it, and an improvement that came out of a review names it. */
export const REVIEW = "quality-review-";
