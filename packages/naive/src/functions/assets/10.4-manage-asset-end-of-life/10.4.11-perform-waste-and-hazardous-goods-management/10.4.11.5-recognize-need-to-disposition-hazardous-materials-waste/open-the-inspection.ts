// What 10.4.11.5 does: it opens a work order to inspect where each hazardous material is kept. Code writes all of it, and a
// person approves it. One a person rejected or cancelled stays so, and is not opened again. It keeps one inspection of its own open for each material. The next is due on the day the last one gave, or at once
// when no inspection was performed or it gave no day. An inspection this activity opened counts as the last one only once it
// was performed. What is due to leave is worked out from the materials when it is read, and never stored.
import { create, modify, placeOf } from "../../../../../engine/program/acts.ts";
import { activity, type Facts, type Rec, task } from "../../../../../engine/program/program.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";
import { entryOf, exitOf, live, type Part, tasksOf, type Value } from "../../../ask-and-decide.ts";
import { isNamedIn } from "../../what-records-say.ts";

type Performed = { readonly finished?: string; readonly next_due?: string };
const OWNED = ["summary", "site", "reason", "due"] as const;

const materials = (f: Facts): readonly Value[] => live(f, HazardousSubstance, "retired");
const lacks = (f: Facts): string | null => materials(f).length ? null : "a hazardous-substance is on record";
/** A material whose amount is not known may still be there, so it is inspected. */
const isLeft = (m: Value): boolean => (m["quantity"] as { readonly amount: number } | undefined)?.amount !== 0;
const performed = (w: Value): Performed => (w["performed"] ?? {}) as Performed;
const isDone = (w: Value): boolean => w["status"] === "fulfilled" || performed(w).finished !== undefined;
const orders = (f: Facts): readonly Rec[] => f.records.get(placeOf(WorkOrder)) ?? [];

/** The id of the inspection after this one. One this activity opened is counted on, so the name does not grow each time. */
const nextId = (start: string, last: Value | undefined): string => {
  const id = String(last?.["id"] ?? "none"), then = /^(.*)-then-(\d+)$/.exec(id);
  return !id.startsWith(start) ? `${start}${id}` : then ? `${then[1]}-then-${Number(then[2]) + 1}` : `${id}-then-2`;
};
const wantedFor = (f: Facts, m: Value, names: readonly unknown[]): Rec => {
  const start = `inspect-${String(m["id"])}-after-`, isOurs = (w: Value): boolean => String(w["id"]).startsWith(start);
  // A work order has no field for a material, so one that a person raised is known by the name in its summary.
  const inspections = live(f, WorkOrder, "cancelled").filter((w) => w["kind"] === "inspection" && w["status"] !== "rejected" && (isOurs(w) || isNamedIn(w["summary"], m["name"], names)));
  const last = inspections.filter(isDone).toSorted((a, b) => (performed(a).finished ?? "").localeCompare(performed(b).finished ?? "") || String(a["id"]).localeCompare(String(b["id"]))).at(-1);
  const open = inspections.find((w) => isOurs(w) && !isDone(w)), taken = (x: string): boolean => inspections.some((w) => w["id"] === x);
  // One marked done with no day on it does not count as the last one by its day, so its name may be used already.
  let id = open ? String(open["id"]) : nextId(start, last);
  while (!open && taken(id)) id = nextId(start, { id });
  // One that was due at once stays due on the day it was opened, and does not move on with each day nobody does it.
  const since = open?.["due"], atOnce = typeof since === "string" && since < f.today ? since : f.today;
  const find = [...(m["quantity"] ? [] : ["how much there is"]), ...(m["location"] ? [] : ["where it is kept"])];
  return { id, value: {
    id, kind: "inspection", summary: `Inspect ${String(m["name"])}${find.length ? ` and find out ${find.join(" and ")}` : ""}`, ...(m["location"] ? { site: m["location"] } : {}),
    reason: m["expires"] ? `It must leave by ${String(m["expires"])}` : "The day it must leave is not on record", due: performed(last ?? {}).next_due ?? atOnce, status: "draft",
  } };
};
const wants = (f: Facts): readonly Rec[] => { const all = materials(f), names = all.map((m) => m["name"]); return all.filter(isLeft).map((m) => wantedFor(f, m, names)); };
const there = (f: Facts, w: Rec): Rec | undefined => orders(f).find((r) => r.id === w.id);
/** A draft that no longer says what holds. One a person has approved stands as it is. */
const isStale = (f: Facts, w: Rec): boolean => { const now = there(f, w)?.value; return now?.["status"] === "draft" && OWNED.some((k) => now[k] !== w.value[k]); };
/** The order as it stands, with this activity's own fields as they should be. A field that holds nothing now is left out. */
const upToDate = (f: Facts, w: Rec): Rec => ({ id: w.id, value: { ...Object.fromEntries(Object.entries(there(f, w)?.value ?? {}).filter(([k]) => !(OWNED as readonly string[]).includes(k))), ...Object.fromEntries(OWNED.flatMap((k) => w.value[k] === undefined ? [] : [[k, w.value[k]]])) } });

const open: Part = {
  tasks: [
    task.code.compute({ title: "Open the inspection", act: create(WorkOrder, "id", { ids: ["inspect-"] }), reads: [HazardousSubstance], mayRead: [WorkOrder], compute: (f) => wants(f).filter((w) => !there(f, w)) }),
    task.code.compute({ title: "Bring the open inspection up to date", act: modify(WorkOrder, OWNED, { ids: ["inspect-"] }), reads: [HazardousSubstance], mayRead: [WorkOrder], compute: (f) => wants(f).filter((w) => isStale(f, w)).map((w) => upToDate(f, w)) }),
  ],
  finished: (f) => wants(f).every((w) => there(f, w) !== undefined && !isStale(f, w)),
};

export const openTheInspection = activity({
  title: "Recognize need to disposition hazardous materials/waste",
  entry: entryOf("a hazardous material is on record", [HazardousSubstance], lacks),
  exit: exitOf("each hazardous material that is left has an inspection opened, as the records stand today", [HazardousSubstance, WorkOrder], open),
  tasks: tasksOf("10.4.11.5", open),
});
