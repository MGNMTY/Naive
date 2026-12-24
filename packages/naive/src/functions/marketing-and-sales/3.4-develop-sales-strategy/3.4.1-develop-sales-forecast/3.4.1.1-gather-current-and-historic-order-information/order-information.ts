import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import type { Opportunity } from "../../../../../records/types/records.d.ts";
import { closed, opportunities } from "../../../what-the-rules-read.ts";

/** The month an opportunity belongs to, by the day it was created. */
const month = (o: Opportunity): string => o.created.slice(0, 7);

/** One opportunity on one line: its stage, value, source and the dates the records actually hold. */
const line = (o: Opportunity): string => {
  const at = [`created ${o.created.slice(0, 10)}`];
  if (o.first_response) at.push(`first answered ${o.first_response.slice(0, 10)}`);
  if (o.expected_close) at.push(`expected to close ${o.expected_close}`);
  const value = o.value ? `${o.value.amount} ${o.value.currency} ${o.value.cadence}` : "no value recorded";
  return `${o.id} ${o.pipeline_stage}, ${value}, ${o.source ?? "no source"}${o.channel ? ` through ${o.channel}` : ""}, ${at.join(", ")}`;
};

/** Every month from `first` to `last` inclusive, as `YYYY-MM`. Pure. */
const monthsFrom = (first: string, last: string): string[] => {
  const out: string[] = [];
  let [year, m] = first.split("-").map(Number);
  for (let key = first; key <= last; key = `${year}-${String(m).padStart(2, "0")}`) {
    out.push(key);
    if (m === 12) [year, m] = [year + 1, 1];
    else m += 1;
  }
  return out;
};

/** Every closed and open opportunity, the months the records cover, and the gaps in them. */
export const orderInformation = Effect.fn("orderInformation")(function* (ctx: StepContext) {
  const all = yield* opportunities(ctx.dir);
  if (!all.length) return { ok: false, why: "the business holds no opportunity, so there is no order history to forecast from" };
  const done = all.filter(closed);
  const months = [...new Set(all.map(month))].toSorted();
  const first = months[0] ?? "";
  const last = months.at(-1) ?? "";
  const empty = monthsFrom(first, last).filter((key) => !months.includes(key));
  const valueless = all.filter((o) => !o.value);
  const gaps = [
    "an opportunity keeps no history of the stages it moved through, so the only dates are created, first answered and expected to close",
    ...(empty.length ? [`${empty.length} month${empty.length === 1 ? "" : "s"} between ${first} and ${last} produced no opportunity: ${empty.join(", ")}`] : []),
    ...(valueless.length ? [`${valueless.length} opportunit${valueless.length === 1 ? "y records" : "ies record"} no value`] : []),
  ];
  return {
    ok: true,
    why: `${all.length} opportunities, ${done.length} closed and ${all.length - done.length} open, over ${months.length} month${months.length === 1 ? "" : "s"} from ${first} to ${last}: ${all.map(line).join("; ")}. Gaps: ${gaps.join("; ")}`,
  };
});

/** The rule element 3.4.1.1 runs. */
export const gatherCurrentAndHistoricOrderInformationRule: CodeStep = { element: "3.4.1.1", from: "marketing-and-sales/3-4-1-develop-sales-forecast", step: "gather-current-and-historic-order-information", kind: "body", run: orderInformation };
