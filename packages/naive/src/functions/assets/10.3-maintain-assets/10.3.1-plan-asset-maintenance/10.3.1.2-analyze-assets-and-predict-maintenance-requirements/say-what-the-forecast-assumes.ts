// What 10.3.1.2 does: it writes what the maintenance forecast takes for granted into each maintenance plan. The forecast
// itself is computed when it is read, and never stored.
//
// The plan keeps its assumptions as plain sentences and does not say who wrote which. So code writes every sentence that a
// record settles, always in the same few forms and in the same order, and knows its own again by them. The first is always
// how far ahead the forecast looks, and nothing before it is ever taken for this activity's own. Every other sentence stays
// as it is and where it is. No record holds the hours of use or how prices move, so a model words those two, once, when the
// plan is first filled in. From then on they are the business's to change, and code alone keeps the rest up to date.
//
// A plan covers the items whose class it has an approach for. An item of a class that no plan names is in no plan.
import { modify, placeOf } from "../../../../../engine/program/acts.ts";
import { activity, type Facts, task } from "../../../../../engine/program/program.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";
import { entryOf, live, tasksOf, type Value } from "../../../ask-and-decide.ts";

type Approach = { readonly asset_class: string; readonly policy: string; readonly interval_months?: number };
type Period = { readonly from: string; readonly to: string };
type Failure = { readonly mode?: string; readonly cause?: string };

/** The forms code writes, in their order. A sentence in none of them, or out of this order, is not this activity's. */
const FORMS = [
  /^(It looks ahead from \S+ to \S+|How far ahead it looks is not on record)$/,
  /^(Each .+ is (serviced every \d+ months?|used until it fails|serviced when its condition calls for it)|How often each .+ is serviced is not on record)$/s,
  /^(.+ lasts \d+ months?|The expected life of .+ is not on record)$/s,
  /^(No failure is on record|.+ can fail again as before: .+|(One repair does|\d+ repairs do) not say (what failed|which item on the register it was for))$/s,
] as const;
const CLASS_WORDS: Readonly<Record<string, string>> = { furniture: "piece of furniture", "production-equipment": "piece of production equipment", "lab-equipment": "piece of lab equipment", other: "item of another class" };

const byId = (a: Value, b: Value): number => String(a["id"]) < String(b["id"]) ? -1 : 1;
const months = (n: number): string => `${n} month${n === 1 ? "" : "s"}`;
const approachOf = (plan: Value): readonly Approach[] => (plan["approach"] ?? []) as unknown as readonly Approach[];
const items = (f: Facts): readonly Value[] => live(f, FixedAsset, "disposed").toSorted(byId);
const coveredBy = (f: Facts, plan: Value): readonly Value[] => items(f).filter((i) => approachOf(plan).some((a) => a.asset_class === i["category"]));
/** The plans in force or being drawn up that say how a class of asset is kept. */
const usable = (f: Facts): readonly Value[] => live(f, MaintenancePlan, "retired").filter((p) => p["status"] !== "superseded" && approachOf(p).length > 0);
const plans = (f: Facts): readonly Value[] => usable(f).filter((p) => coveredBy(f, p).length > 0);

/** What went wrong before that this plan's forecast rests on, and the repairs that leave out what failed or on what. */
const history = (f: Facts, plan: Value): { readonly failed: readonly { readonly what: string; readonly failure: Failure }[]; readonly unsaid: number; readonly unplaced: number } => {
  const covered = coveredBy(f, plan), registered = new Set((f.records.get(placeOf(FixedAsset)) ?? []).map((r) => r.id)), failed: { what: string; failure: Failure }[] = [];
  let unsaid = 0, unplaced = 0;
  for (const w of live(f, WorkOrder, "cancelled").filter((x) => x["status"] !== "rejected").toSorted(byId)) {
    const failure = (w["failure"] ?? {}) as Failure, says = Boolean(failure.cause ?? failure.mode);
    const repaired = w["kind"] === "corrective" && (w["status"] === "fulfilled" || Boolean((w["performed"] as Value | undefined)?.["finished"]));
    if (!says && !repaired) continue;
    const item = covered.find((i) => i["id"] === w["asset"]), known = typeof w["asset"] === "string" && registered.has(w["asset"]);
    // A repair on an item that has left, or that another plan covers, says nothing of what this plan's items will do.
    if (!item && (known || (w["plan"] !== undefined && w["plan"] !== plan["id"]))) continue;
    if (!item && w["plan"] === undefined) unplaced++;
    else if (says) failed.push({ what: item ? covered.length > 1 ? nameOf(item, covered) : "It" : String(w["site"] ?? "It"), failure });
    else unsaid++;
  }
  return { failed, unsaid, unplaced };
};
/** An item by its name, with its tag where another item of the plan has the same name. */
const nameOf = (item: Value, among: readonly Value[]): string => among.filter((i) => i["name"] === item["name"]).length > 1 ? `${String(item["name"])} (${String(item["id"])})` : String(item["name"]);
const kept = (a: Approach): string => {
  const one = CLASS_WORDS[a.asset_class] ?? a.asset_class;
  return a.interval_months !== undefined ? `Each ${one} is serviced every ${months(a.interval_months)}`
    : a.policy === "run-to-failure" ? `Each ${one} is used until it fails`
    : a.policy === "condition-based" ? `Each ${one} is serviced when its condition calls for it`
    : `How often each ${one} is serviced is not on record`;
};
const unsaidBy = (n: number, what: string): readonly string[] => n ? [`${n === 1 ? "One repair does" : `${n} repairs do`} not say ${what}`] : [];

/** Every sentence the records settle for one plan, each said once. */
const settled = (f: Facts, plan: Value): readonly string[] => {
  const period = plan["period"] as Period | undefined, covered = coveredBy(f, plan), past = history(f, plan);
  const failures = [
    ...past.failed.map((x) => `${x.what} can fail again as before: ${String(x.failure.cause ?? x.failure.mode)}`),
    ...unsaidBy(past.unsaid, "what failed"), ...unsaidBy(past.unplaced, "which item on the register it was for"),
  ];
  return [...new Set([
    period ? `It looks ahead from ${period.from} to ${period.to}` : "How far ahead it looks is not on record",
    ...approachOf(plan).map(kept),
    ...covered.map((i) => i["useful_life_months"] === undefined ? `The expected life of ${nameOf(i, covered)} is not on record` : `${nameOf(i, covered)} lasts ${months(Number(i["useful_life_months"]))}`),
    ...(failures.length ? failures : ["No failure is on record"]),
  ])];
};

/** The plan's sentences: those of others before and after this activity's own, and its own. */
type Split = { readonly before: readonly string[]; readonly own: readonly string[]; readonly after: readonly string[] };
const split = (plan: Value): Split => {
  const before: string[] = [], own: string[] = [], after: string[] = [];
  let form = 0;
  for (const s of (plan["assumptions"] ?? []) as readonly string[]) {
    const at = FORMS.findIndex((x, n) => n >= form && x.test(s));
    if (own.length ? at > 0 : at === 0) { own.push(s); form = Math.max(at, 1); } else (own.length ? after : before).push(s);
  }
  return { before, own, after };
};
/** The sentences this activity wants there, less any that somebody else says already. */
const wanted = (f: Facts, plan: Value): readonly string[] => { const { before, after } = split(plan); return settled(f, plan).filter((s, n) => n === 0 || ![...before, ...after].includes(s)); };
const upToDate = (f: Facts, plan: Value): boolean => JSON.stringify(split(plan).own) === JSON.stringify(wanted(f, plan));
const unwrittenIn = (plan: Value): boolean => split(plan).own.length === 0;
/** What the model added of its own: not a sentence that was there, and not one that code writes. */
const worded = (answer: unknown, plan: Value | undefined): readonly string[] => {
  const there = (plan?.["assumptions"] ?? []) as readonly string[];
  return [...new Set((answer ?? []) as readonly string[])].filter((s) => s.trim() !== "" && !there.includes(s) && !FORMS.some((x) => x.test(s)));
};
const planOf = (f: Facts, id: string): Value | undefined => plans(f).find((p) => p["id"] === id);

const lacks = (f: Facts): string | null => !usable(f).length ? "a maintenance-plan says how a class of asset is kept"
  : !plans(f).length ? "a fixed-asset of a class the plan covers is on the register" : null;
const act = modify(MaintenancePlan, ["assumptions"]);

export const sayWhatTheForecastAssumes = activity({
  title: "Analyze assets and predict maintenance requirements",
  entry: entryOf("a plan says how a class of asset is kept, and an item of that class is on the register", [MaintenancePlan, FixedAsset], lacks),
  exit: {
    says: "each plan says what its forecast takes for granted, as the records stand today", reads: [MaintenancePlan, FixedAsset, WorkOrder].map(placeOf),
    check: (f) => {
      const behind = plans(f).filter((p) => !upToDate(f, p)).map((p) => String(p["id"]));
      return behind.length ? { ok: false, why: `${behind.join(", ")} does not say yet what its forecast takes for granted` } : { ok: true, why: "each plan says what its forecast takes for granted" };
    },
  },
  tasks: tasksOf("10.3.1.2", { finished: (f) => plans(f).every((p) => upToDate(f, p)), tasks: [
    task.worker.generate({
      title: "Say what the forecast takes for granted", act, reads: [MaintenancePlan, FixedAsset], mayRead: [WorkOrder], fills: ["id", "assumptions"],
      prompt: { id: "forecast-assumptions", text: "Write in `assumptions` at most two short sentences: one on hours of use, and one on how prices move. Leave out either that `said_already` covers, and give an empty list when it covers both. No record holds a figure for them, so give none: say that use, or prices, are taken to stay as they are. Add nothing else that is not shown. Code writes the period, the servicing, the expected lives and the failures itself." },
      each: (f) => plans(f).filter(unwrittenIn).map((p) => ({ about: String(p["id"]), inputs: {
        period: p["period"] ?? "not on record", approach: p["approach"], items: coveredBy(f, p).map((i) => i["name"]), failures: history(f, p).failed, said_already: p["assumptions"] ?? [],
      } })),
      refuse: (d, f) => {
        const own = worded(d.value["assumptions"], planOf(f, d.id));
        return own.length > 2 ? "it holds more than a sentence on hours of use and one on prices" : own.some((s) => /\d/.test(s)) ? "it gives a figure for hours of use or prices, and no record holds one" : null;
      },
      finish: (d, f) => {
        const plan = planOf(f, d.id), there = (plan?.["assumptions"] ?? []) as readonly string[];
        if (!plan) return d;
        const before = [...there, ...worded(d.value["assumptions"], plan)];
        return { id: d.id, value: { ...d.value, assumptions: [...before, ...wanted(f, { ...plan, assumptions: before })] } };
      },
    }),
    task.code.compute({
      title: "Bring what the records settle up to date", act, reads: [MaintenancePlan, FixedAsset], mayRead: [WorkOrder],
      compute: (f) => plans(f).filter((p) => !unwrittenIn(p) && !upToDate(f, p)).map((p) => {
        const { before, after } = split(p);
        return { id: String(p["id"]), value: { ...p, assumptions: [...before, ...wanted(f, p), ...after] } };
      }),
    }),
  ] }),
});
