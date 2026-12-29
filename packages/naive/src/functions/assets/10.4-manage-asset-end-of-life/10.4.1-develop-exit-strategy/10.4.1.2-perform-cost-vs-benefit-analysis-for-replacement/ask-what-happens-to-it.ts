// What 10.4.1.2 does: it puts to a person whether each item on the register is kept, repaired, replaced or done without.
// Where the answer is to replace it, it asks 10.2.1.1 for the planned purchase. An item with several repairs is judged on
// what all of them cost together, and an item with several planned purchases shows the price of each.
import { activity, type Facts } from "../../../../../engine/program/program.ts";
import { requestIdFor } from "../../../../../engine/program/request-id.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";
import { answerTo, asking, deciding, entryOf, exitOf, live, refOf, settledDecision, settledRequest, tasksOf, type Value, type Wants } from "../../../ask-and-decide.ts";
import { type Amount, totals } from "../../what-records-say.ts";

/** The name of the request about one item, as every process names it (EE-609). */
const named = (id: string): string => requestIdFor(MaintenancePlan, { type: FixedAsset, id });

type Money = { readonly value: number; readonly currency: string };
type Performed = { readonly finished?: string; readonly downtime_days?: number };
const REPAIRS: readonly unknown[] = ["corrective", "defect-rectification"];

const items = (f: Facts): readonly Value[] => live(f, FixedAsset, "disposed");
const lacks = (f: Facts): string | null => items(f).length ? null : "a fixed-asset the business still has is on the register";
/** The day so many months after another. A month too short for the day ends on its last one. */
const monthsAfter = (day: string, months: number): string => {
  const [y = 0, m = 1, d = 1] = day.split("-").map(Number), last = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10);
};
const lifeEnd = (item: Value): string | undefined => typeof item["useful_life_months"] === "number" ? monthsAfter(String(item["acquired"]), item["useful_life_months"]) : undefined;
const doneOn = (w: Value): Performed => (w["performed"] ?? {}) as Performed;
/** The repairs that were carried out. Before that, the cost of an order is only a quote. */
const repairsOf = (f: Facts, item: Value): readonly Value[] =>
  live(f, WorkOrder, "cancelled").filter((w) => w["asset"] === item["id"] && REPAIRS.includes(w["kind"]) && (w["status"] === "fulfilled" || doneOn(w).finished !== undefined));
/** The planned purchases that take its place, from every plan in force. */
const linesFor = (f: Facts, item: Value): readonly Value[] =>
  live(f, MaintenancePlan, "retired").filter((p) => p["status"] !== "superseded").flatMap((p) => (p["capital_lines"] ?? []) as readonly Value[]).filter((l) => l["replaces"] === item["id"]);
const amountOf = (m: Money): Amount => ({ amount: m.value, unit: m.currency });
const idOf = (item: Value): string => `future-of-${String(item["id"])}`;
/** What the repairs do not say, as words: nothing when each of them says it. */
const unknown = (missing: number, of: number, one: string, many: string): readonly string[] => missing === 0 ? [] : [of === 1 ? one : many];

const futures: Wants = (f) => items(f).map((item) => {
  const end = lifeEnd(item), ref = refOf(FixedAsset, item), paid = `${String(item["cost"])} ${String(item["currency"])}`;
  const repairs = repairsOf(f, item), costs = repairs.flatMap((w) => w["cost"] ? [w["cost"] as Money] : []), still = repairs.flatMap((w) => doneOn(w).downtime_days ?? []);
  const lines = linesFor(f, item), prices = [...new Set(lines.flatMap((l) => l["cost"] ? totals([amountOf(l["cost"] as Money)]) : []))];
  const n = repairs.length, noCost = n - costs.length, noDays = n - still.length;
  const said = n === 0 ? ["No repair is on record"] : [
    ...totals(costs.map(amountOf)), ...unknown(noCost, n, "What the repair cost is not on record", `What ${noCost} of ${n} repairs cost is not on record`),
    ...totals(still.map((amount) => ({ amount, unit: "days" }))), ...unknown(noDays, n, "How long it stood still is not on record", `How long it stood still in ${noDays} of ${n} repairs is not on record`),
  ];
  return {
    id: idOf(item),
    settled: settledDecision(`What happens to ${String(item["name"])}?`, "spend-money", end),
    shows: {
      item: { ref, name: item["name"], cost: paid, life_ends: end ?? "Its expected life is not on record" },
      repairs: { together: said, each: repairs.map((w) => ({ ref: refOf(WorkOrder, w), cost: w["cost"] ?? "not on record", days_it_stood_still: doneOn(w).downtime_days ?? "not on record" })) },
      a_new_one: prices.length ? { prices, planned: lines } : { prices: "not known", planned: lines },
      may_cite: [ref, ...repairs.map((w) => refOf(WorkOrder, w))],
    },
    mustSay: [paid, ref, ...said, ...repairs.map((w) => refOf(WorkOrder, w)), end ?? "Its expected life is not on record", ...(prices.length ? prices : ["not known"])],
    onlyWhile: ["No repair is on record", "What the repair cost is not on record", "How long it stood still is not on record", /(What|in) \d+ of \d+ repairs (cost )?is not on record/, "Its expected life is not on record", "not known"],
  };
});
const decide = deciding({
  title: "Put to a person what happens to the item", reads: [FixedAsset], mayRead: [WorkOrder, MaintenancePlan], wants: futures, ways: ["keep", "repair", "replace", "do-without"], ids: "future-of-",
  words: "Give four candidates, with the ids keep, repair, replace and do-without, proposed by the agent assets-agent. Each says in `why` what it gains and what it risks. The one to replace names each price shown, or says that the price is not known. Give a reason for what was paid for the item, one for what its repairs cost and how long it stood still, and one for the life it has left. Each cites the record it comes from by its ref. Use every phrase of must_say word for word. Add nothing that is not shown, and choose nothing.",
});

const purchases: Wants = (f) => items(f).filter((item) => answerTo(f, idOf(item)) === "replace").map((item) => {
  const end = lifeEnd(item), name = String(item["name"]);
  return {
    id: named(String(item["id"])),
    settled: settledRequest("10.4.1.2", "maintenance-plan", f.today, [refOf(FixedAsset, item), `${DecisionRecord.id}/${idOf(item)}`]),
    shows: { item_to_replace: name, needed_by: end ?? "no day is on record, because its expected life is not" },
    mustSay: [name, ...(end ? [end] : [])],
  };
});
const ask = asking({
  title: "Ask for the planned purchase of a new one", reads: [FixedAsset], mayRead: [DecisionRecord], wants: purchases, ids: named(""),
  words: "Say in `about`, in one plain sentence, that a new one of this item is to be planned for, and the day it is needed by. Where no day is on record, say so. Add nothing that is not shown.",
});

export const askWhatHappensToIt = activity({
  title: "Perform cost vs. benefit analysis for replacement",
  entry: entryOf("an item the business still has is on the asset register", [FixedAsset], lacks),
  exit: exitOf("a person has said what happens to each item, and a purchase is asked for where it is replaced", [FixedAsset, WorkOrder, MaintenancePlan], decide, ask),
  tasks: tasksOf("10.4.1.2", decide, ask),
});
