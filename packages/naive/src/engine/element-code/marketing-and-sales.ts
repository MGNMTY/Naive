// The hand-written code steps of marketing-and-sales's old workflows, kept for the element programs (plan row B4). No element
// calls them yet. Each was a body or a test of a step in a workflow module that plan row D2 deleted, and
// CODE_STEPS at the end names the element and the old step each one served (marketing-and-sales-test.ts tests them).
//
// A test is written only when the whole of its `when` is decidable. A test that does not hold settles its step as
// not needed, so a rule that covers half a `when` would skip work a person or an agent must still do.

import { Effect } from "effect";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { localDate, now, zoneOf } from "../../platform/clock.ts";
import type { DataMaster, MarketAnatomy, Opportunity, SupportCase, ValidationInterview, Venture } from "../../records/types/records.d.ts";
import { openBox } from "../due.ts";
import { readTimeBoxes } from "../time-box-exit.ts";
import type { StepContext } from "../workflow-module.ts";
import type { CodeStep } from "./types.ts";

// ---- Readers the steps share (they were workflow-records.ts beside the workflows).

/** Every JSON record in one logical folder of the business, each with its file name. Unreadable files are left out. */
export const recordsIn = Effect.fnUntraced(function* <T>(dir: string, folder: string, suffix = ".json") {
  const fs = yield* VentureFs;
  const at = ventureFile(dir, folder);
  if (!(yield* fs.exists(at))) return [] as { name: string; record: T }[];
  const out: { name: string; record: T }[] = [];
  for (const name of (yield* fs.list(at)).toSorted()) {
    if (!name.endsWith(suffix)) continue;
    const record = yield* readJson(`${at}/${name}`).pipe(Effect.orElseSucceed((): unknown => null));
    if (record !== null && typeof record === "object") out.push({ name, record: record as T });
  }
  return out;
});

/** The lifecycle order of the `phase` enum in venture.schema.json. marketing-and-sales-test.ts holds it to that schema. */
export const PHASES: readonly Venture["phase"][] = Object.freeze(["discovery", "validation", "beachhead", "scale", "platform"]);

/** Whether `phase` is `at` or later. Pure. */
export const reached = (phase: Venture["phase"], at: Venture["phase"]): boolean => PHASES.indexOf(phase) >= PHASES.indexOf(at);

/** The business's phase, or null when it keeps no venture record or that record names no phase Naive knows. */
export const phaseOf = Effect.fnUntraced(function* (dir: string) {
  const v = yield* readJson(ventureFile(dir, "venture.json")).pipe(Effect.orElseSucceed((): unknown => null));
  const phase = v !== null && typeof v === "object" && "phase" in v ? v.phase : null;
  return typeof phase === "string" && (PHASES as readonly string[]).includes(phase) ? (phase as Venture["phase"]) : null;
});

/** How a phase reads in a sentence when the venture record names none. */
export const PHASE_UNKNOWN = "no phase (the venture record names none)";

/** Today as a local date in the business's own zone, the way a person reads a date (packages/naive/src/platform/clock.ts). */
export const today = (dir: string): string => localDate(now(), zoneOf(dir));

/** The business's sales opportunities. */
export const opportunities = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<Opportunity>(dir, "sales/opportunities")).map((o) => o.record);
});

/** The business's customers. The customer master record declares id, name, summary and party and nothing else. */
export const customers = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<DataMaster>(dir, "customers")).map((c) => c.record);
});

/** The business's interviews. */
export const interviews = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<ValidationInterview>(dir, "validation/interviews")).map((i) => i.record);
});

/** The business's support cases. */
export const supportCases = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<SupportCase>(dir, "support/cases")).map((c) => c.record);
});

/** An opportunity nobody has closed yet: still somewhere between a lead and a negotiation. */
export const open = (o: Opportunity): boolean => o.pipeline_stage !== "won" && o.pipeline_stage !== "lost";

/** An opportunity that was won or lost. */
export const closed = (o: Opportunity): boolean => !open(o);

// ---- marketing-and-sales/3-1-1-perform-customer-and-market-intelligence-analysis

/** The records a segment can be grouped from: interviews, customers and closed opportunities, five in all. */
export const enoughToGroup = Effect.fn("enoughToGroup")(function* (ctx: StepContext) {
  const said = (yield* interviews(ctx.dir)).length;
  const paying = (yield* customers(ctx.dir)).length;
  const sold = (yield* opportunities(ctx.dir)).filter(closed).length;
  const all = said + paying + sold;
  const counted = `${said} interview${said === 1 ? "" : "s"}, ${paying} customer${paying === 1 ? "" : "s"} and ${sold} closed opportunit${sold === 1 ? "y" : "ies"}`;
  if (all < 5) return { holds: false, why: `${all} record${all === 1 ? "" : "s"} to group, fewer than the five this step asks for: ${counted}` };
  return { holds: true, why: `${all} records to group, five or more: ${counted}` };
});

// ---- marketing-and-sales/3-2-4-define-and-manage-channel-strategy

/** The venture reaches buyers through more than one channel, counted from the opportunities. */
export const moreThanOneChannel = Effect.fn("moreThanOneChannel")(function* (ctx: StepContext) {
  const named = (yield* opportunities(ctx.dir)).map((o) => (o.channel ?? "").trim()).filter((c) => c.length > 0);
  const channels = [...new Set(named)].toSorted();
  if (channels.length < 2) return { holds: false, why: channels.length ? `every opportunity that names a channel names the same one, ${channels[0]}` : "no opportunity names the channel it came through" };
  return { holds: true, why: `buyers arrive through ${channels.length} channels: ${channels.join(", ")}` };
});

// ---- marketing-and-sales/3-4-1-develop-sales-forecast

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

// ---- marketing-and-sales/3-4-3-establish-overall-sales-budgets

/** The serviceable market cell of the business's primary market is anything but unknown. */
export const serviceableMarketKnown = Effect.fn("serviceableMarketKnown")(function* (ctx: StepContext) {
  const all = (yield* recordsIn<MarketAnatomy>(ctx.dir, "markets")).map((m) => m.record);
  if (!all.length) return { holds: false, why: "the business holds no market record, so there is no serviceable market to set a share against" };
  const market = all.find((m) => m.primary) ?? all[0];
  const cell = market.cells?.serviceable_market_usd;
  if (!cell || cell.status === "unknown") return { holds: false, why: `the serviceable market of market ${market.id} is ${cell ? "unknown" : "not on the record"}, so a share of it would be a share of nothing` };
  return { holds: true, why: `the serviceable market of market ${market.id} is ${cell.status}${cell.value === undefined ? "" : ` at ${cell.value} USD a year`}, which the step's own words cover: it says to call the share an estimate when the figure is estimated` };
});

// ---- marketing-and-sales/3-4-5-establish-customer-management-measures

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

// ---- marketing-and-sales/campaign-daily-review

/** The leads and the replies since the open campaign opened, by channel, set beside the campaign's goal. */
export const countResponses = Effect.fn("countResponses")(function* (ctx: StepContext) {
  const at = now().toISOString();
  const all = yield* readTimeBoxes(ctx.dir);
  const covering = openBox(all, ctx.workflow, at, "campaign");
  // openBox answers with the part of a time box it reads, so the record itself is looked up again for its goal.
  const box = covering ? all.find((b) => b.id === covering.id) : undefined;
  if (!box) return { ok: false, why: `no campaign time box covering ${ctx.workflow} is open on ${at.slice(0, 10)}, so there is no campaign to count leads since` };
  const since = box.starts;
  const leads = (yield* opportunities(ctx.dir)).filter((o) => o.created >= since);
  const replied = leads.filter((o) => o.first_response);
  const byChannel = new Map<string, { leads: number; replied: number }>();
  for (const o of leads) {
    const key = o.channel ?? "no channel recorded";
    const seen = byChannel.get(key) ?? { leads: 0, replied: 0 };
    byChannel.set(key, { leads: seen.leads + 1, replied: seen.replied + (o.first_response ? 1 : 0) });
  }
  // Sorted by code point rather than by locale, so the sentence reads the same whatever locale the run has.
  const channels = [...byChannel.keys()].toSorted().map((k) => {
    const v = byChannel.get(k) ?? { leads: 0, replied: 0 };
    return `${k} ${v.leads} lead${v.leads === 1 ? "" : "s"}, ${v.replied} answered`;
  });
  const goal = box.goal ? `the campaign's goal is "${box.goal}"` : "the campaign records no goal to set them against";
  return {
    ok: true,
    why: `since the campaign ${box.id} opened on ${since.slice(0, 10)}: ${leads.length} lead${leads.length === 1 ? "" : "s"}, ${replied.length} answered${channels.length ? `, by channel ${channels.join("; ")}` : ""}. Beside them, ${goal}`,
  };
});

// ---- marketing-and-sales/intake

/** A customer record exists with a name on it. */
export const aCustomerExists = Effect.fn("aCustomerExists")(function* (ctx: StepContext) {
  const all = yield* customers(ctx.dir);
  const named = all.filter((c) => (c.name ?? "").trim().length > 0);
  if (!named.length) return { holds: false, why: all.length ? `${all.length} customer record${all.length === 1 ? "" : "s"} exist and none carries a name` : "the business holds no customer record" };
  return { holds: true, why: `${named.length} named customer${named.length === 1 ? "" : "s"}: ${named.map((c) => c.name).join(", ")}` };
});

/** The business is in Validation or later, or someone is already in the pipeline talking about buying. */
export const sellingAlready = Effect.fn("sellingAlready")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  const at = phase ?? PHASE_UNKNOWN;
  if (phase && reached(phase, "validation")) return { holds: true, why: `the business is in ${at}, Validation or later` };
  const talking = (yield* opportunities(ctx.dir)).filter(open);
  if (!talking.length) return { holds: false, why: `the business is in ${at} and no opportunity is open, so nobody is talking to it about buying` };
  return { holds: true, why: `the business is in ${at} and ${talking.length} opportunit${talking.length === 1 ? "y is" : "ies are"} open: ${talking.map((o) => `${o.id} (${o.pipeline_stage})`).join(", ")}` };
});

// ---- Every place an old workflow step used a body or a test, keyed by the element whose work it does.

export const CODE_STEPS: readonly CodeStep[] = [
  { element: "3.1.1.2", from: "marketing-and-sales/3-1-1-perform-customer-and-market-intelligence-analysis", step: "identify-market-segments", kind: "test", run: enoughToGroup },
  { element: "3.2.4.7", from: "marketing-and-sales/3-2-4-define-and-manage-channel-strategy", step: "orchestrate-seamless-customer-experience-across-supported-channels", kind: "test", run: moreThanOneChannel },
  { element: "3.4.1.1", from: "marketing-and-sales/3-4-1-develop-sales-forecast", step: "gather-current-and-historic-order-information", kind: "body", run: orderInformation },
  { element: "3.4.3.1", from: "marketing-and-sales/3-4-3-establish-overall-sales-budgets", step: "calculate-product-market-share", kind: "test", run: serviceableMarketKnown },
  { element: "3.4.5", from: "marketing-and-sales/3-4-5-establish-customer-management-measures", step: "list-what-the-records-can-count", kind: "body", run: whatTheRecordsCanCount },
  { element: null, from: "marketing-and-sales/campaign-daily-review", step: "count-responses", kind: "body", run: countResponses },
  { element: null, from: "marketing-and-sales/intake", step: "ask-customers", kind: "test", run: aCustomerExists },
  { element: "3.5.1.2", from: "marketing-and-sales/intake", step: "ask-pipeline", kind: "test", run: sellingAlready },
];
