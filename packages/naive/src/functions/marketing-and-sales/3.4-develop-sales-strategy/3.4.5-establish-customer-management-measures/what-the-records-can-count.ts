import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import type { SupportCase } from "../../../../records/types/records.d.ts";
import { customers, opportunities, recordsIn } from "../../what-the-rules-read.ts";

/** The business's support cases. */
export const supportCases = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<SupportCase>(dir, "support/cases")).map((c) => c.record);
});

/** One measure the step names, whether the records can count it today, and what it rests on. */
type Measure = { readonly name: string; readonly countable: boolean; readonly why: string };

/**
 * What the records can and cannot count about a customer today, for the four measures the step names.
 *
 * A measure counts only where the records that hold it name the customer: an opportunity and a support case each
 * carry a `customer` field, and the customer master record itself carries id, name, summary and party alone
 * (data-master.schema.json), which is why time as a customer cannot be counted whatever a business writes beside
 * those fields.
 */
export const whatTheRecordsCanCount = Effect.fn("whatTheRecordsCanCount")(function* (ctx: StepContext) {
  const all = yield* customers(ctx.dir);
  if (!all.length) return { ok: false, why: "the business holds no customer record, so there is nothing to count about a customer" };
  const named = new Set(all.map((c) => c.id));
  const sales = (yield* opportunities(ctx.dir)).filter((o) => o.customer != null && named.has(o.customer));
  const won = sales.filter((o) => o.pipeline_stage === "won" && o.value);
  const cases = (yield* supportCases(ctx.dir)).filter((c) => c.customer != null && named.has(c.customer));
  const live = cases.filter((c) => c.status === "new" || c.status === "open" || c.status === "waiting-on-customer");
  const contacted = new Set([...sales.map((o) => o.customer), ...cases.map((c) => c.customer)]);
  const measures: Measure[] = [
    {
      name: "revenue",
      countable: won.length > 0,
      why: won.length
        ? `${won.length} won opportunit${won.length === 1 ? "y names" : "ies name"} a customer and a value, so revenue counts from them`
        : "no won opportunity names both a customer and a value, so there is nothing to count revenue from",
    },
    {
      name: "time as a customer",
      countable: false,
      why: "the customer master record holds id, name, summary and party, and no date the relationship began, so this needs a date on the customer record",
    },
    {
      name: "open cases",
      countable: cases.length > 0,
      why: cases.length
        ? `${cases.length} support case${cases.length === 1 ? "" : "s"} name a customer, ${live.length} of them still open`
        : "no support case names a customer, so there is nothing to count",
    },
    {
      name: "last contact",
      countable: contacted.size > 0,
      why: contacted.size
        ? `${contacted.size} of ${all.length} customers are named by an opportunity or a case, so the latest of those dates is the last contact; the rest have none`
        : "no opportunity and no case names a customer, so no customer has a dated contact",
    },
  ];
  const can = measures.filter((m) => m.countable);
  const cannot = measures.filter((m) => !m.countable);
  const say = (m: Measure) => `${m.name} (${m.why})`;
  return {
    ok: true,
    why: `of the four measures this step names, over ${all.length} customers, the records can count ${can.length}: ${can.map(say).join("; ") || "none"}. They cannot count ${cannot.length}: ${cannot.map(say).join("; ") || "none"}`,
  };
});

/** The rule element 3.4.5 runs. */
export const listWhatTheRecordsCanCountRule: CodeStep = { element: "3.4.5", from: "marketing-and-sales/3-4-5-establish-customer-management-measures", step: "list-what-the-records-can-count", kind: "body", run: whatTheRecordsCanCount };
