// How each promise was kept, over the last window of it that closed. It is counted from the runs and the deliverables on
// every read and never stored.
//
// A target says what it measures in words a customer reads, so code cannot tell which count is the one it is about. The
// counts are given and whether a target was met is not said.
import type { Facts } from "../../../../engine/program/program.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { all, ref } from "../../raises.ts";
import { closedWithItsOrder, dayOf, runsIn } from "../5.3.3-operate-service-delivery-system/what-a-run-says.ts";
import { engagementsIn, promisesFor } from "./promises.ts";

type Window = NonNullable<ServiceLevel["targets"][number]["window"]>;
const day = (y: number, m: number, d: number): string => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

/** The first and the last day of the last whole window before a day. A week begins on Monday (ISO 8601). */
export const windowBefore = (w: Window, today: string): readonly [string, string] => {
  const at = new Date(`${today}T00:00:00Z`), y = at.getUTCFullYear(), m = at.getUTCMonth(), d = at.getUTCDate();
  if (w === "day") return [day(y, m, d - 1), day(y, m, d - 1)];
  if (w === "week") { const monday = d - ((at.getUTCDay() + 6) % 7); return [day(y, m, monday - 7), day(y, m, monday - 1)]; }
  if (w === "month") return [day(y, m - 1, 1), day(y, m, 0)];
  if (w === "quarter") { const first = m - (m % 3); return [day(y, first - 3, 1), day(y, first, 0)]; }
  return [day(y - 1, 0, 1), day(y - 1, 11, 31)];
};

const count = (n: number, words: string): readonly string[] => n ? [`${n} ${words}`] : [];

/** What was done of all that was due under each promise in force today, one line for each window its targets are read over. */
export const performanceIn = (f: Facts): readonly string[] => {
  const levels = all(f, ServiceLevel).map((r) => r.value as unknown as ServiceLevel).filter((l) => promisesFor(f, l.offer, l.customer ?? "", f.today).some((x) => x.id === l.id));
  return levels.flatMap((l) => [...new Set(l.targets.map((t) => t.window))].map((w) => {
    const [from, to] = w ? windowBefore(w, f.today) : [l.effective_from ?? "", windowBefore("day", f.today)[1]];
    const under = (offer: string | undefined, customer: string, due: string): boolean => from <= due && due <= to && promisesFor(f, offer, customer, due).some((x) => x.id === l.id);
    const runs = runsIn(f).filter((r) => !closedWithItsOrder(r) && under(r.offer, r.customer, dayOf(r.due))), is = (s: string) => runs.filter((r) => (r.status ?? "due") === s);
    const pieces = engagementsIn(f).flatMap((e) => e.deliverables.filter((d) => d.due && under(e.offer, e.client, d.due)));
    const done = is("done"), inTime = done.filter((r) => r.started_at && Date.parse(r.started_at) <= Date.parse(r.due)), came = pieces.filter((d) => d.delivered_on), late = came.filter((d) => d.delivered_on! > d.due!);
    const says = [
      ...(runs.length ? [[`${done.length} of ${runs.length} runs done`, ...(done.length ? [`${inTime.length} of them on time`] : []), ...count(is("missed").length, "missed"), ...count(is("interrupted").length, "stopped part way"), ...count(is("due").length, "nobody has spoken for")].join(", ")] : []),
      ...(pieces.length ? [[`${came.length - late.length} of ${pieces.length} deliverables on time`, ...count(late.length, "late"), ...count(pieces.length - came.length, "not delivered")].join(", ")] : []),
    ];
    return `${ref(ServiceLevel, l)}, ${w ? `the ${w} ${from === to ? from : `${from} to ${to}`}` : `up to ${to}`}: ${says.join("; ") || "nothing was due"}`;
  }));
};
