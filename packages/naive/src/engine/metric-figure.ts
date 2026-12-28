// Working out a metric's figure the way the metric itself names (B17 section 6). A metric's `computation` picks
// one of four functions, count, sum, average or share, and this module is the arithmetic of the four. It reads no file
// and asks no model: the caller hands it the definition and the source records it read.
//
// Failure: NoFigure, with the record or the field at fault. Nothing is guessed and nothing is left out in silence: a
// record without the number, two currencies in one figure, or no record to take an average or a share of gives no
// figure, never a 0.

import { BigDecimal, Data, Effect, Predicate } from "effect";
import type { Metric } from "../records/types/metric.record.ts";
import type { SourceRecord } from "./metric-reading.ts";

/** The metric's figure cannot be worked out from the records as they are. Nothing is written. */
export class NoFigure extends Data.TaggedError("NoFigure")<{ metric: string; message: string }> {}

/** The definition's own words for how its figure is worked out. */
export type Computation = NonNullable<Metric["computation"]>;

/** The part of a metric definition the arithmetic reads. */
export type FigureDefinition = Pick<Metric, "id" | "unit" | "computation">;

/** What is at a dotted path of a record, or undefined where the path ends early. */
const at = (record: unknown, path: string): unknown =>
  path.split(".").reduce<unknown>((value, name) => (Predicate.isObject(value) ? value[name] : undefined), record);

/** The currency that stands beside a number: `payable_amount.currency` for `payable_amount.value`. */
const currencyBeside = (record: unknown, path: string): string | null => {
  const found = at(record, [...path.split(".").slice(0, -1), "currency"].join("."));
  return Predicate.isString(found) ? found : null;
};

/** A computation in words, the same words for the same computation: "sum of amount, where status is paid or sent". */
export const wordsOf = (how: Computation): string =>
  [`${how.function}${how.field === undefined ? "" : ` of ${how.field}`}`, ...(how.which === undefined ? [] : [`where ${how.which.field} is ${how.which.is.map((v) => (Predicate.isString(v) ? v : JSON.stringify(v))).join(" or ")}`])].join(", ");

const chosen = (sources: readonly SourceRecord[], which: Computation["which"]): readonly SourceRecord[] =>
  (which === undefined ? sources : sources.filter((s) => which.is.some((value) => value === at(s.record, which.field))));

/**
 * The figure and how many records it rests on. A share rests on every source record, the other three on the records
 * `which` keeps. Decimals are added as decimals, so 0.1 and 0.2 make 0.3.
 */
export const workOut = Effect.fnUntraced(function* (
  definition: FigureDefinition, sources: readonly SourceRecord[],
): Effect.fn.Return<{ readonly value: number; readonly count: number }, NoFigure> {
  const no = (message: string): NoFigure => new NoFigure({ metric: definition.id, message: `${definition.id} has no figure: ${message}` });
  const how = definition.computation;
  if (how === undefined) return yield* no("it does not say how it is worked out. Give it a computation: count, sum, average or share");
  const records = chosen(sources, how.which);
  switch (how.function) {
    case "count": return { value: records.length, count: records.length };
    case "share": {
      if (how.which === undefined) return yield* no("a share needs which, the records it is the share of");
      if (sources.length === 0) return yield* no("there is no record to take a share of");
      return { value: (records.length * 100) / sources.length, count: sources.length };
    }
    case "sum":
    case "average": {
      const path = how.field;
      if (path === undefined) return yield* no(`${how.function === "sum" ? "a sum" : "an average"} needs field, the number to read from each record`);
      if (how.function === "average" && records.length === 0) return yield* no("there is no record to take an average of");
      let total = BigDecimal.fromBigInt(0n), currency: { readonly is: string; readonly from: string } | null = /^[A-Z]{3}$/.test(definition.unit) ? { is: definition.unit, from: "its unit" } : null;
      for (const { route, record } of records) {
        const value = at(record, path);
        if (!Predicate.isNumber(value) || !Number.isFinite(value)) return yield* no(`${route} holds no number at ${path}`);
        const beside = currencyBeside(record, path);
        if (beside !== null && currency !== null && beside !== currency.is) return yield* no(`${route} is in ${beside} and ${currency.from} is ${currency.is}, and code does not convert money`);
        if (beside !== null && currency === null) currency = { is: beside, from: route };
        total = BigDecimal.sum(total, BigDecimal.fromNumberUnsafe(value));
      }
      const sum = BigDecimal.toNumberUnsafe(total);
      return { value: how.function === "sum" ? sum : sum / records.length, count: records.length };
    }
  }
});
