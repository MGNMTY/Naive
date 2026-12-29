// What 10.2.1.1 does: it adds each large thing to buy, lease or build to the planned purchases of the maintenance plan that
// covers it. An item whose life ends by the end of the plan, or whose life nobody has said, gets a line for a new one. A goal of the
// plan that no such line serves gets a line for what it calls for. Code settles all of a line but two parts: a model
// words what the item is, and only a person says what it costs. A line somebody else wrote stays
// as it is, unless it already has the id and the goal or item this activity would give it.
import { modify, placeOf } from "../../../../../engine/program/acts.ts";
import { activity, type Check, type Facts, type Rec, task } from "../../../../../engine/program/program.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { entryOf, live, type Value } from "../../../ask-and-decide.ts";
import { cashFor, costOf, linesOf, list, plansOf, sayingWhatWaits, text } from "../../planned-purchases.ts";

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const act = modify(MaintenancePlan, ["capital_lines"]);

/** The last day of an item's expected life, or null when nobody has said how long it lasts. */
const lifeEnd = (a: Value): string | null => {
  const months = a["useful_life_months"], from = text(a, "acquired");
  if (typeof months !== "number" || !from) return null;
  const d = new Date(`${from}T00:00:00Z`), day = d.getUTCDate();
  d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + months);
  d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()));
  return d.toISOString().slice(0, 10);
};
const periodOf = (p: Value): { readonly from: string; readonly to: string } | null => (p["period"] as { readonly from: string; readonly to: string } | null | undefined) ?? null;
/** The plans a line can be added to. `now` is a plan as it is being written, which stands in for the one on record. */
const plansWith = (f: Facts, now?: Value): readonly Value[] => plansOf(f).map((p) => now && p["id"] === now["id"] ? now : p).filter((p) => periodOf(p) !== null);
const named = (p: Value): readonly string[] => Array.isArray(p["goals"]) ? p["goals"].map(String) : [];
/** The goals under way that a plan serves, the one due first at the front. A plan that names none serves them all when it is the only plan. */
const goalsOf = (f: Facts, plan: Value, plans: readonly Value[]): readonly Value[] =>
  live(f, Goal).filter((g) => g["status"] === "active" && (named(plan).length ? named(plan).includes(String(g["id"])) : plans.length === 1))
    .toSorted((a, b) => { const x = `${text(a, "due") ?? "9999"} ${String(a["id"])}`, y = `${text(b, "due") ?? "9999"} ${String(b["id"])}`; return x < y ? -1 : x > y ? 1 : 0; });
/** The plan that covers an item: the one that says how its class is kept, or the only one there is. */
const planOf = (a: Value, plans: readonly Value[]): Value | undefined => plans.find((p) => list(p, "approach").some((x) => x["asset_class"] === a["category"])) ?? (plans.length === 1 ? plans[0] : undefined);
/** The large items the business keeps and has not replaced yet. One that Finance did not book as an asset is not large. */
const items = (f: Facts): readonly Value[] => { const kept = live(f, FixedAsset, "disposed"); return kept.filter((a) => a["capitalized"] !== false && !kept.some((b) => b["replaces"] === a["id"])); };

/** One line that belongs in a plan: the goal it serves, the item it takes the place of, and the day it is needed. */
type Target = { readonly id: string; readonly goal: Value; readonly old: Value | null; readonly need_by: string | null };
const isOurs = (l: Value, t: { readonly id: string; readonly old: Value | null }): boolean => l["id"] === t.id && (t.old ? l["replaces"] === t.id : l["goal"] === t.id && !text(l, "replaces"));
const targets = (f: Facts, plan: Value): readonly Target[] => {
  const plans = plansWith(f, plan), goals = goalsOf(f, plan, plans), first = goals[0], period = periodOf(plan), lines = list(plan, "capital_lines");
  if (!first || !period) return [];
  const served = new Set<string>(), everywhere = linesOf(plans);
  const replaced = items(f).filter((a) => planOf(a, plans) === plan).flatMap((old): readonly Target[] => {
    const id = String(old["id"]), ours = lines.find((l) => isOurs(l, { id, old })), end = lifeEnd(old);
    if (!ours && end !== null && end > period.to) return [];
    // Somebody planned this purchase already, under a name of their own, or uses the name for something else.
    const theirs = ours ? undefined : everywhere.find(({ plan: at, line }) => line["replaces"] === id || (at === plan && line["id"] === id));
    if (theirs) { served.add(String(theirs.line["goal"])); return []; }
    const goal = goals.find((g) => g["id"] === ours?.["goal"]) ?? first;
    served.add(String(goal["id"]));
    return [{ id, goal, old, need_by: end !== null && end >= period.from && end <= period.to ? end : text(goal, "due") }];
  });
  const called = goals.flatMap((goal): readonly Target[] => {
    const id = String(goal["id"]), ours = lines.some((l) => isOurs(l, { id, old: null }));
    const elsewhere = plans.find((p) => goalsOf(f, p, plans).some((g) => g["id"] === id)) !== plan;
    return !ours && (served.has(id) || elsewhere || lines.some((l) => l["id"] === id) || replaced.some((t) => t.id === id)) ? [] : [{ id, goal, old: null, need_by: text(goal, "due") }];
  });
  return [...replaced, ...called];
};

/** A line a person has settled: it has a cost, it is put off, or it was ordered. Its words are theirs from then on. */
const isOrdered = (l: Value): boolean => Array.isArray(l["purchase_orders"]) && l["purchase_orders"].length > 0;
const isSettled = (l: Value): boolean => costOf(l) !== null || l["funding"] === "defer" || isOrdered(l);
const mustName = (t: Target): string => String(t.old ? t.old["name"] : t.goal["statement"]);
const isWorded = (l: Value | undefined, t: Target): boolean => l !== undefined && (isSettled(l) || String(l["item"]).includes(mustName(t)));
const lineFor = (plan: Value, t: Target): Value | undefined => list(plan, "capital_lines").find((l) => isOurs(l, t));

/** The plan's lines with what code settles of this activity's own brought up to date: the day, the goal, and whether cash covers it. */
const upToDate = (f: Facts, plan: Value): readonly Value[] => {
  const mine = targets(f, plan), ours = (l: Value): Target | undefined => isOrdered(l) || l["funding"] === "defer" ? undefined : mine.find((t) => isOurs(l, t));
  const dated = list(plan, "capital_lines").map((l): Value => {
    const t = ours(l);
    if (!t) return l;
    const { need_by: _day, ...rest } = l;
    return t.need_by === null ? { ...rest, goal: String(t.goal["id"]) } : { ...l, need_by: t.need_by, goal: String(t.goal["id"]) };
  });
  // What cash covers is worked out as if none of these lines had its answer yet, and in the order they are needed.
  const open = dated.map((l): Value => { if (!ours(l) || l["funding"] !== "cash") return l; const { funding: _cash, ...rest } = l; return rest; });
  const cash = cashFor(f, linesOf(plansWith(f, plan).map((p) => p["id"] === plan["id"] ? { ...plan, capital_lines: open } : p)));
  return open.map((l, n) => { const was = dated[n] ?? l, paid = ours(l) && !text(l, "funding") && cash.get(l)?.covers === true; return !paid ? l : was["funding"] === "cash" ? was : { ...l, funding: "cash" }; });
};

const lacks = (f: Facts): string | null => {
  const plans = plansWith(f);
  return !plans.length ? "a maintenance-plan says its period" : !plans.some((p) => goalsOf(f, p, plans).length) ? "a goal the maintenance-plan serves is active" : null;
};
const unworded = (f: Facts, plan: Value): readonly Target[] => targets(f, plan).filter((t) => !isWorded(lineFor(plan, t), t));
const unpriced = (f: Facts, plan: Value): readonly Value[] => targets(f, plan).flatMap((t) => { const l = lineFor(plan, t); return l && !isSettled(l) ? [l] : []; });

const reads = [MaintenancePlan, Goal], mayRead = [Budget, FixedAsset];
const planNow = (f: Facts, id: string): Value | undefined => plansWith(f).find((p) => p["id"] === id);
const wordsOf = (d: Rec): ReadonlyMap<string, string> => new Map(list(d.value as Value, "capital_lines").map((l) => [String(l["id"]), String(l["item"])]));

const write = task.worker.generate({
  title: "Add each thing to buy, lease or build to the plan", act, reads, mayRead, fills: ["id", "capital_lines"],
  prompt: { id: "purchase-words", text: "Give `capital_lines` with one entry for each line shown, holding only its `id` and its `goal` as shown and its `item`. Say in `item` what is to be bought, leased or built, in a few words. Where the line takes the place of an item, name that item as shown. Where it does not, quote the goal's statement and say it is for what that goal calls for. Name no maker, price or date, and add nothing that is not shown." },
  each: (f) => plansWith(f).filter((p) => unworded(f, p).length).map((p) => ({
    about: String(p["id"]), inputs: { plan: { name: p["name"], scope: p["scope"] }, lines: unworded(f, p).map((t) => ({ id: t.id, goal: t.goal["id"], goal_statement: t.goal["statement"], takes_the_place_of: t.old ? { name: t.old["name"], category: t.old["category"] } : "nothing, so it is new", item_must_say: mustName(t) })) },
  })),
  refuse: (d, f) => {
    const plan = planNow(f, d.id), said = wordsOf(d), left = plan ? unworded(f, plan).filter((t) => !said.get(t.id)?.includes(mustName(t))) : [];
    return left.length ? left.map((t) => `the item of line ${t.id} does not say ${mustName(t)}`).join("; ") : null;
  },
  // Only the words are taken from the model. A price it gave is dropped here, and so is any line it was not asked for.
  finish: (d, f) => {
    const plan = planNow(f, d.id), said = wordsOf(d);
    if (!plan) return d;
    const open = unworded(f, plan), lines = list(plan, "capital_lines");
    const again = lines.map((l) => { const t = open.find((x) => isOurs(l, x)); return t ? { ...l, item: said.get(t.id) ?? String(l["item"]) } : l; });
    const added = open.filter((t) => !lineFor(plan, t)).map((t): Value => ({ id: t.id, item: said.get(t.id) ?? mustName(t), ...(t.need_by === null ? {} : { need_by: t.need_by }), goal: String(t.goal["id"]), ...(t.old ? { replaces: t.id } : {}) }));
    return { id: d.id, value: { ...plan, capital_lines: upToDate(f, { ...plan, capital_lines: [...again, ...added] }) } };
  },
});
const refresh = task.code.compute({
  title: "Bring the day, the goal and the cash of each line up to date", act, reads, mayRead,
  compute: (f) => plansWith(f).filter((p) => !same(upToDate(f, p), list(p, "capital_lines"))).map((p) => ({ id: String(p["id"]), value: { ...p, capital_lines: upToDate(f, p) } })),
});

/** What a person may say of a line they are asked about. The rest of it is worked out from the records. */
const THEIRS = ["item", "cost", "funding", "guaranteed_by", "purchase_orders"];
const price = task.person({
  title: "Say what each planned purchase costs", act, reads, mayRead, fill: ["capital_lines"], partsStay: true,
  asks: { id: "purchase-cost", text: "What does each of these cost? Give each line its `cost`, from a quote or a figure of your own. For one you do not want to buy now, set its `funding` to defer instead. Cash is worked out from the budget, so name it only where the budget covers the cost. Leave every other line as it is." },
  only: (r, f) => { const plan = r.value as Value; return plansWith(f, plan).includes(plan) && unpriced(f, plan).length > 0; },
  shows: (r, f) => unpriced(f, r.value as Value).map((l) => `${String(l["item"])} (line ${String(l["id"])}), ${text(l, "need_by") ? `needed by ${String(l["need_by"])}` : "with no day it is needed on record"}, has no cost yet`).join(". "),
  refuses: (r, f) => {
    const was = (r.asked ?? r.value) as Value, now = r.value as Value, open = unpriced(f, was), asked = new Set(open.map((l) => l["id"])), after = list(now, "capital_lines"), before = list(was, "capital_lines");
    if (!same(after.map((l) => l["id"]), before.map((l) => l["id"]))) return "every line stays, in its place, and none is added here. To do without one, set its funding to defer";
    const bad = after.flatMap((l, n) => {
      const old = before[n] ?? l, moved = [...new Set([...Object.keys(old), ...Object.keys(l)])].filter((k) => !same(old[k], l[k]) && !(asked.has(l["id"]) && THEIRS.includes(k)));
      return moved.length ? [`${moved.join(" and ")} of line ${String(l["id"])} cannot be changed here`] : asked.has(l["id"]) && !isSettled(l) ? [`line ${String(l["id"])} has no cost yet`] : [];
    });
    // What the budget does not cover would be taken out again without a word, so the person is told.
    const paid = upToDate(f, now);
    bad.push(...after.flatMap((l, n) => asked.has(l["id"]) && l["funding"] === "cash" && paid[n]?.["funding"] !== "cash" ? [`no budget shows that cash covers line ${String(l["id"])}, so leave its funding out or give another way`] : []));
    return bad.length ? bad.join("; ") : null;
  },
  confirm: (r, f) => ({ capital_lines: upToDate(f, r.value as Value) }),
});

const says = "every large thing to buy, lease or build is a line of its plan, with a cost, or put off or ordered already";
const exit: Check = {
  says, reads: [...reads, ...mayRead].map(placeOf),
  check: (f) => {
    const off = plansWith(f).filter((p) => unworded(f, p).length || unpriced(f, p).length || !same(upToDate(f, p), list(p, "capital_lines")));
    return off.length ? { ok: false, why: `${off.map((p) => String(p["id"])).join(", ")}: not yet: ${says}` } : { ok: true, why: says };
  },
};
/** The items no line could be written for, because it is not settled which plan they belong to. */
const waits = (f: Facts): readonly string[] => { const plans = plansWith(f); return items(f).filter((a) => !planOf(a, plans)).map((a) => `${String(a["name"])} is in no plan, because no maintenance plan with a period says how a ${String(a["category"])} is kept`); };

export const addPlannedPurchases = activity({
  title: "Define capital investment plan",
  entry: entryOf("a maintenance plan says its period and serves a goal that is active", reads, lacks),
  exit: sayingWhatWaits(exit, waits),
  tasks: { "10.2.1.1.N1": write, "10.2.1.1.N2": refresh, "10.2.1.1.N3": price },
});
