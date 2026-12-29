// What the processes of 10.2 share about the purchases a maintenance plan lists: which plans count, what cash is left in
// the month a purchase is needed, how the decision about one is named, and what a model may put in that decision.
import type { Check, Facts, Rec, Task } from "../../../engine/program/program.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import type { Part, Value, Wants } from "../ask-and-decide.ts";
import { live, refOf } from "../ask-and-decide.ts";

type Money = { readonly value: number; readonly currency: string };
/** One line of a plan's planned purchases, with the plan it stands in. */
export type Planned = { readonly plan: Value; readonly line: Value };

export const text = (v: Value, k: string): string | null => { const x = v[k]; return typeof x === "string" && x !== "" ? x : null; };
export const list = (v: Value, k: string): readonly Value[] => { const x = v[k]; return Array.isArray(x) ? x as readonly Value[] : []; };
const byText = (a: string, b: string): number => a < b ? -1 : a > b ? 1 : 0;

/** The plans that count: not taken back and not replaced by a later one. An approved plan comes before a draft. */
export const plansOf = (f: Facts): readonly Value[] =>
  live(f, MaintenancePlan, "retired").filter((p) => p["status"] !== "superseded").toSorted((a, b) => Number(b["status"] === "approved") - Number(a["status"] === "approved") || byText(String(a["id"]), String(b["id"])));
export const linesOf = (plans: readonly Value[]): readonly Planned[] => plans.flatMap((plan) => list(plan, "capital_lines").map((line) => ({ plan, line })));

/** What a line costs, or null while nobody has said it. */
export const costOf = (line: Value): Money | null => {
  const c = line["cost"] as Partial<Money> | null | undefined;
  return typeof c?.value === "number" && typeof c.currency === "string" ? { value: c.value, currency: c.currency } : null;
};
export const money = (m: Money): string => `${m.value} ${m.currency}`;

/** The budget a purchase is held against: it covers the month and counts in the same money. The one the plan names comes first, then the base case with the latest cash figure. */
const budgetFor = (f: Facts, { plan, line }: Planned): Value | null => {
  const month = text(line, "need_by")?.slice(0, 7), cost = costOf(line);
  if (!month || !cost) return null;
  const cashOn = (b: Value): string => String((b["opening_cash"] as Value | undefined)?.["as_of"] ?? "");
  return live(f, Budget).filter((b) => b["currency"] === cost.currency && String(b["start"]) <= month && month <= String(b["end"]) && (b["scenario"] === "base" || b["id"] === plan["budget"]))
    .toSorted((a, b) => Number(b["id"] === plan["budget"]) - Number(a["id"] === plan["budget"]) || byText(cashOn(b), cashOn(a)) || byText(String(a["id"]), String(b["id"])))[0] ?? null;
};
export type Cash = { readonly budget: Value; readonly left: Money; readonly covers: boolean };
/**
 * What cash is left for each purchase in the month it is needed: the budget's opening cash, with what comes in and goes
 * out up to that month, less the purchases already paid from cash. A purchase promised cash in a later month keeps it, so
 * where less is left then, that is what is left. Purchases with no funding yet take cash in the order they are needed, so
 * the same money never covers two. A purchase no budget can say anything of is not in the answer.
 */
export const cashFor = (f: Facts, all: readonly Planned[]): ReadonlyMap<Value, Cash> => {
  const out = new Map<Value, Cash>(), taken = all.filter((p) => p.line["funding"] === "cash");
  const monthOf = (p: Planned): string => (text(p.line, "need_by") ?? "").slice(0, 7), sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
  for (const p of all.toSorted((a, b) => byText(monthOf(a), monthOf(b)) || byText(String(a.line["id"]), String(b.line["id"])))) {
    const budget = budgetFor(f, p), cost = costOf(p.line);
    if (!budget || !cost) continue;
    const others = taken.filter((t) => t.line !== p.line && monthOf(t) >= String(budget["start"]) && monthOf(t) <= String(budget["end"]) && costOf(t.line)?.currency === cost.currency);
    const leftIn = (month: string): number => Number((budget["opening_cash"] as Value)["amount"])
      + sum(list(budget, "lines").filter((l) => String(l["period"]) <= month).map((l) => (l["kind"] === "revenue" ? 1 : -1) * Number(l["amount"])))
      - sum(others.filter((t) => monthOf(t) <= month).map((t) => costOf(t.line)?.value ?? 0));
    const month = monthOf(p), left = Math.round(Math.min(...[month, ...others.map(monthOf).filter((m) => m > month)].map(leftIn)) * 100) / 100, covers = left >= cost.value;
    out.set(p.line, { budget, left: { value: left, currency: cost.currency }, covers });
    if (covers && !text(p.line, "funding")) taken.push(p);
  }
  return out;
};

const decisionOf = (f: Facts, id: string): Value | undefined => live(f, DecisionRecord).find((d) => d["id"] === id);
/**
 * What a purchase is called in the ids of the records about it. A line's id is its own only inside its plan, so when two
 * plans use one id, the plan the decision already cites keeps it, and the other's name says which plan it is in.
 */
export const nameOf = (f: Facts, begins: string, all: readonly Planned[], p: Planned): string => {
  const id = String(p.line["id"]), had = decisionOf(f, `${begins}${id}`);
  const own = had ? JSON.stringify(had["reasons"] ?? []).includes(JSON.stringify(refOf(MaintenancePlan, p.plan))) : all.find((x) => x.line["id"] === id)?.plan === p.plan;
  return own ? id : `${id}-in-${String(p.plan["id"])}`;
};
/** Where a decision stands. One a person withdrew is not asked again. */
export const standing = (f: Facts, id: string): string | null => { const d = decisionOf(f, id); return d ? String(d["status"]) : null; };

/**
 * Holds a model to the ways that are open and to the records it was shown. An answer is a candidate's id, and later work
 * reads it, so the ids are code's. A candidate that carries a change to a record is refused too, because an answer would write it.
 */
export const heldTo = (p: Part, ways: readonly string[], wants: Wants): Part => {
  const wrong = (d: Rec, f: Facts): string | null => {
    const v = d.value as Value, got = list(v, "candidates"), may = wants(f).find((w) => w.id === d.id)?.shows["may_cite"];
    const ids = got.map((c) => String(c["id"])), cited = list(v, "reasons").flatMap((r) => list(r, "citations")).map((c) => String(c["ref"]));
    if (ids.toSorted().join() !== ways.toSorted().join()) return `the candidates have to be ${ways.join(", ")}, each once, and they are ${ids.join(", ") || "none"}`;
    const extra = got.flatMap((c) => Object.keys(c)).find((k) => !["id", "label", "why", "proposed_by"].includes(k));
    if (extra) return `a candidate holds only id, label, why and proposed_by, and one holds ${extra}`;
    if (got.some((c) => (c["proposed_by"] as Value | undefined)?.["kind"] !== "agent")) return "each candidate is proposed by an agent";
    // The plan it is about is shown first, and `nameOf` knows a decision by that citation.
    const plan = Array.isArray(may) ? may[0] : undefined;
    if (typeof plan === "string" && !cited.includes(plan)) return `no reason cites ${plan}, the plan it is about`;
    const strange = cited.find((r) => !(Array.isArray(may) && may.includes(r)));
    return strange === undefined ? null : `${strange} is not a record that was shown`;
  };
  const hold = (t: Task): Task => t.kind === "generate" ? { ...t, refuse: (d, f, all) => t.refuse?.(d, f, all) ?? wrong(d, f) } : t;
  return { ...p, tasks: [hold(p.tasks[0]), hold(p.tasks[1])] };
};

/** An exit check that says, when it passes, which purchases it had to leave out and why. */
export const sayingWhatWaits = (c: Check, waits: (_f: Facts) => readonly string[]): Check => ({
  ...c, check: (f) => { const v = c.check(f), left = v.ok ? waits(f) : []; return left.length ? { ...v, lowers: left.join("; ") } : v; },
});
