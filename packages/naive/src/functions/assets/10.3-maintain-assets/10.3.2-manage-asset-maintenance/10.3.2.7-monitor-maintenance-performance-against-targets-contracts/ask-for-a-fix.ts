// What 10.3.2.7 does: when a maintenance target is missed it asks Risk and Compliance, who own corrective actions, for one.
//
// Each target of each live plan is judged on the newest reading of its metric. A metric read for several parts of the
// business is judged for each part. One request is made for each reading, and it says every target that reading misses.
// A target is judged only where the records settle it: the target has a figure, the metric says which way is better, both
// are in one unit, and the reading is of what happened, was made under the metric's definition and rests on something.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/request-id.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";
import { asking, entryOf, exitOf, live, refOf, settledRequest, tasksOf, type Value, type Wants } from "../../../ask-and-decide.ts";

/** The name of the request about one reading, as every process names it (EE-609). */
const named = (id: string): string => requestIdFor(CorrectiveAction, { type: MetricReading, id });

type Target = { readonly id: string; readonly measure: string; readonly metric?: string; readonly target?: number; readonly unit?: string };
type Term = { readonly kind: string; readonly text: string; readonly on?: string };
type Aim = { readonly plan: Value; readonly line: Target; readonly figure: number };
type Judged = Aim & { readonly metric: Value; readonly reading: Value; readonly missed: boolean };

const text = (x: unknown): string => typeof x === "string" ? x : "";
const byId = (a: Value, b: Value): number => text(a["id"]) < text(b["id"]) ? -1 : 1;
const once = (xs: readonly Value[]): readonly Value[] => [...new Map(xs.map((x) => [x["id"], x])).values()].toSorted(byId);

const aims = (f: Facts): readonly Aim[] => live(f, MaintenancePlan, "retired").filter((p) => p["status"] !== "superseded").toSorted(byId)
  .flatMap((plan) => ((plan["targets"] ?? []) as unknown as readonly Target[]).flatMap((line) => line.metric !== undefined && line.target !== undefined ? [{ plan, line, figure: line.target }] : []));
const directionOf = (metric: Value): string => text((metric["target"] as Value | undefined)?.["direction"]);
const metricOf = (f: Facts, a: Aim): Value | undefined => live(f, Metric, "retired").find((m) => m["id"] === a.line.metric && directionOf(m) !== "");

/** The readings a target may be judged on: the newest for each part the metric is read for. */
const newest = (f: Facts, metric: Value): readonly Value[] => {
  const parts = new Map<string, Value[]>();
  for (const r of live(f, MetricReading)) {
    if (r["metric"] !== metric["id"] || (r["scenario"] ?? "actual") !== "actual" || r["count"] === 0 || text(r["as_of"]) > f.today) continue;
    if (r["definition_version"] !== undefined && metric["defined_on"] !== undefined && r["definition_version"] !== metric["defined_on"]) continue;
    const part = text(r["entity"]);
    parts.set(part, [...parts.get(part) ?? [], r]);
  }
  // Two readings for one day: the one written last, and then the one whose id comes last, so the answer never depends on the order they are read in.
  const age = (r: Value): string => `${text(r["as_of"])} ${text(r["updated"]).padEnd(10)} ${text(r["id"])}`;
  return [...parts.values()].filter((rs) => rs.length >= Number(metric["min_count"] ?? 1)).map((rs) => rs.reduce((a, b) => age(b) > age(a) ? b : a)).toSorted(byId);
};
const sameUnit = (a: Aim, metric: Value, reading: Value): boolean => {
  const own = text(metric["unit"]), plain = (u: string): string => u.trim().toLowerCase();
  return plain(a.line.unit ?? own) === plain(text(reading["unit"]) || own);
};
const missedBy = (direction: string, value: number, figure: number): boolean => direction === "down" ? value > figure : direction === "up" ? value < figure : value !== figure;
const judged = (f: Facts): readonly Judged[] => aims(f).flatMap((a) => {
  const metric = metricOf(f, a);
  return metric ? newest(f, metric).filter((r) => sameUnit(a, metric, r)).map((reading) => ({ ...a, metric, reading, missed: missedBy(directionOf(metric), Number(reading["value"]), a.figure) })) : [];
});
const lacks = (f: Facts): string | null => !aims(f).length ? "a maintenance-plan has a target with a figure and the metric it is read on"
  : !aims(f).some((a) => metricOf(f, a)) ? "the metric of a target says which way is better"
  : !judged(f).length ? "a metric-reading of a target, in the target's unit and resting on something that was seen, is on record" : null;

/** The figure beside its target, without the noise a computer adds when it subtracts decimals. */
const gap = (j: Judged): string => {
  const value = Number(j.reading["value"]), apart = Number(Math.abs(value - j.figure).toPrecision(12));
  return `${j.line.measure}: ${value} against a target of ${j.figure}, ${apart} too ${value > j.figure ? "many" : "few"}`;
};
/** The day a repair was on: the day the fault was seen, or the nearest day the order holds. */
const dayOf = (w: Value): string => { const did = w["performed"] as Value | undefined; return text((w["failure"] as Value | undefined)?.["detected"]) || text(did?.["started"]) || text(did?.["finished"]) || text(w["requested_on"]); };
const failureOf = (w: Value): string => { const x = w["failure"] as Value | undefined; return text(x?.["cause"]) || text(x?.["mode"]); };
const orders = (f: Facts): readonly Value[] => live(f, WorkOrder, "cancelled").filter((w) => w["status"] !== "rejected").toSorted(byId);
/** The repairs that may explain a reading: of its plans or of no plan, and inside the days the reading covers. One with no day is kept. */
const repairsBehind = (f: Facts, reading: Value, plans: readonly Value[]): readonly Value[] => orders(f).filter((w) => {
  const did = w["performed"] as Value | undefined, ended = text(did?.["finished"]) || dayOf(w), from = text(reading["period_start"]);
  const repair = failureOf(w) !== "" || (w["kind"] === "corrective" && (w["status"] === "fulfilled" || text(did?.["finished"]) !== ""));
  return repair && (w["plan"] === undefined || plans.some((p) => p["id"] === w["plan"])) && dayOf(w) <= text(reading["as_of"]) && (ended === "" || ended >= from);
});
/**
 * The service contracts in force on the day of the reading. A contract does not say that it is for maintenance, so where a
 * work order names the other side of one, only such contracts count.
 */
const contractsBehind = (f: Facts, reading: Value): readonly Value[] => {
  const day = text(reading["as_of"]), from = text(reading["period_start"]) || day, repairers = new Set(orders(f).map((w) => w["supplier"]).filter((s) => s !== undefined));
  const held = live(f, Contract, "void").filter((c) => c["contract_type"] === "service" && (c["status"] ?? "draft") !== "draft" && (text(c["starts"]) || day) <= day && (text(c["ends"]) || day) >= from).toSorted(byId);
  const theirs = held.filter((c) => repairers.has(c["counterparty"] ?? ""));
  return theirs.length ? theirs : held;
};
/** What the other side promised. A term that binds this business is not the supplier's. */
const promises = (c: Value): readonly Term[] => ((c["terms"] ?? []) as unknown as readonly Term[]).filter((t) => t.kind === "obligation" && t.on !== "us");

const wants: Wants = (f) => {
  const missed = judged(f).filter((j) => j.missed);
  return once(missed.map((j) => j.reading)).map((reading) => {
    const mine = missed.filter((j) => j.reading["id"] === reading["id"]), plans = once(mine.map((j) => j.plan));
    const repairs = repairsBehind(f, reading, plans), silent = repairs.filter((w) => failureOf(w) === "").length, contracts = contractsBehind(f, reading), part = text(reading["entity"]);
    // A target on the same reading that is met now is no longer spoken of.
    const met = judged(f).filter((j) => !j.missed && j.reading["id"] === reading["id"]).map((j) => `${j.line.measure}:`);
    const mustSay = [
      ...mine.map(gap), ...(part ? [part] : []),
      ...(repairs.length ? repairs.map(failureOf).filter((x) => x !== "") : ["No repair on record explains it"]),
      ...(silent ? [silent === 1 ? "A repair on record does not say what failed" : `${silent} repairs on record do not say what failed`] : []),
      ...(contracts.length ? contracts.flatMap((c) => promises(c).length ? promises(c).map((t) => t.text) : [`${contracts.length === 1 ? "The service contract" : text(c["title"])} holds no promise`]) : ["The miss is the business's own"]),
    ];
    return {
      id: named(text(reading["id"])),
      settled: settledRequest("10.3.2.7", "corrective-action", f.today, [...plans.map((p) => refOf(MaintenancePlan, p)), refOf(MetricReading, reading), ...repairs.map((w) => refOf(WorkOrder, w)), ...contracts.map((c) => refOf(Contract, c))]),
      shows: {
        missed: mine.map((j) => ({ target: j.line, better: directionOf(j.metric), unit: j.line.unit ?? j.metric["unit"], says: gap(j) })),
        reading: { value: reading["value"], as_of: reading["as_of"], from: reading["period_start"] ?? "not on record", of: part || "all of it", note: reading["note"] ?? "none" },
        repairs: repairs.length ? repairs.map((w) => ({ summary: w["summary"], failure: w["failure"] ?? "it does not say what failed" })) : "no repair on record explains the figure",
        contracts: contracts.length ? contracts.map((c) => ({ title: c["title"], with: c["counterparty"], promised: promises(c).length ? promises(c) : "no promise" })) : "no service contract is on record, so the miss is the business's own",
      },
      mustSay: [...new Set(mustSay)],
      onlyWhile: [...met, "No repair on record explains it", "A repair on record does not say what failed", /\d+ repairs on record do not say what failed/, "holds no promise", "The miss is the business's own"],
    };
  });
};
const ask = asking({
  title: "Ask for a corrective action where a target is missed", reads: [MaintenancePlan, Metric, MetricReading], mayRead: [WorkOrder, Contract], wants, ids: named(""),
  words: "Say in `about` what has to be put right, in plain sentences: each target that was missed, with the figure and how far apart they are, then what the repairs show, then what the service supplier promised. Use each entry of `must_say` word for word. Do not say that a repair caused the miss, only what the repairs show. Do not say what the corrective action should be. Add nothing that is not shown.",
});

export const askForAFix = activity({
  title: "Monitor maintenance performance against targets/contracts",
  entry: entryOf("a target, the metric that says which way is better and a reading of it are on record", [MaintenancePlan, Metric, MetricReading], lacks),
  exit: exitOf("a corrective action is asked for wherever a target is missed, in words that hold today", [MaintenancePlan, Metric, MetricReading, WorkOrder, Contract], ask),
  tasks: tasksOf("10.3.2.7", ask),
});
