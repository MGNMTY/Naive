// What the business expects to come in and go out, read from its approved cash forecasts by the treasury activities that
// look ahead (9.7.2.5, 9.7.4.3, 9.7.5.2 and 9.7.5.3).
import type { Facts } from "../../../engine/program/program.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { periodOf, type Period } from "./treasury-records.ts";
import { rounded, sum, type Money } from "../figures-and-words.ts";
import { kept, todayOf } from "../records-of-a-run.ts";

export interface Line { readonly period: Period; readonly measure: string; readonly amount?: Money | undefined; readonly assumptions: readonly string[] }

/**
 * The lines of the approved cash forecasts that are not past, in the scenario the business expects. Where two forecasts
 * give one period and measure, the newer one counts, so nothing is counted twice.
 */
export const forecastLines = (f: Facts): readonly Line[] => {
  const approved = kept(f, Forecast).map((x) => x.value).filter((x) => x.status === "approved" && x.kind === "cash")
    .toSorted((a, b) => (b.updated ?? b.period_start).localeCompare(a.updated ?? a.period_start) || a.id.localeCompare(b.id));
  const expected = approved.filter((x) => /^(expected|base|most likely)/i.test(x.scenario)), used = expected.length ? expected : approved.filter((x) => x.scenario === approved[0]?.scenario);
  const taken = new Map<string, string>(), today = todayOf(f);
  return used.flatMap((x) => x.lines.flatMap((l): readonly Line[] => {
    const period = periodOf(l.period), key = `${l.period} ${l.measure} ${l.amount?.currency ?? ""}`;
    if (!period || period.end < today || (taken.get(key) ?? x.id) !== x.id) return [];
    taken.set(key, x.id);
    return [{ period, measure: l.measure, amount: l.amount, assumptions: x.assumptions ?? [] }];
  }));
};

/** Which way a line moves cash: 1 in, -1 out, and 0 for a line such as a closing balance, which moves none. */
export const flowOf = (measure: string): 1 | -1 | 0 => /\b(cash|money) in\b|inflow|receipt/i.test(measure) ? 1 : /\b(cash|money) out\b|outflow|payment/i.test(measure) ? -1 : 0;

/** One movement of cash in a period. No amount means the forecast leaves it open. */
export interface Flow { readonly period: Period; readonly amount: number | null }
/** The forecast's movements in one currency. A forecast by week and one by month cover the same days, so the finer one is used. */
export const flowsIn = (f: Facts, currency: string): readonly Flow[] => {
  const moves = forecastLines(f).filter((l) => flowOf(l.measure) !== 0 && (!l.amount || l.amount.currency === currency));
  const finest = (["day", "week", "month", "quarter"] as const).find((w) => moves.some((l) => l.period.word === w));
  return moves.filter((l) => l.period.word === finest).map((l) => ({ period: l.period, amount: l.amount ? flowOf(l.measure) * l.amount.value : null }));
};

/** The cash there is at the end of each period, up to the first one with an amount nobody gave. */
export const cashAfter = (opening: number, flows: readonly Flow[]): readonly { readonly period: Period; readonly cash: number }[] => {
  const periods = [...new Map(flows.map((x) => [x.period.name, x.period])).values()].toSorted((a, b) => a.start.localeCompare(b.start)), out: { period: Period; cash: number }[] = [];
  for (const period of periods) {
    const moves = flows.filter((x) => x.period.name === period.name).map((x) => x.amount);
    if (moves.includes(null)) break;
    out.push({ period, cash: rounded((out.at(-1)?.cash ?? opening) + sum(moves.map((n) => n ?? 0))) });
  }
  return out;
};
