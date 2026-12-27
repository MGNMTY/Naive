// What the work that waits checks in a record nobody has stated yet (docs/master/B8-inputs-import-fail-request/
// what-a-run-lacks.md, RL-15). An entry guard is code over the records, so what it checks is seen by asking it: it is run
// on the record as far as it is known, and the last field it looks at before it says no is the one that holds the work
// back. Nobody lists those fields by hand, so a guard that changes changes the question with it.
//
// Everything here is pure, as the guards are.

import type { Facts, Guard, Rec } from "./program.ts";
import { lackOf } from "./program.ts";

type Value = Readonly<Record<string, unknown>>;
/** A field of a record's schema, as far as a stand-in value for it needs. */
type Prop = { readonly type?: string | readonly string[]; readonly enum?: readonly unknown[] };
export type Fields = Readonly<Record<string, Prop>>;
/** One field the waiting work checks, and the values that let the work go on where the schema lists them. */
export type Checked = { readonly field: string; readonly has?: readonly string[] };
/** What the waiting work wants of a record besides that it is there: the fields it checks, and what it waits for in its own words. */
export type Checks = { readonly checks?: readonly Checked[] | undefined; readonly until?: readonly string[] | undefined };
/** What two processes want of one record, as one, or null when no value of a field they both check suits both. Pure. */
export const bothCheck = (a: Checks, b: Checks): Checks | null => {
  const checks = new Map((a.checks ?? []).map((x) => [x.field, x])), until = [...new Set([...(a.until ?? []), ...(b.until ?? [])])];
  for (const x of b.checks ?? []) {
    const was = checks.get(x.field)?.has, has = was && x.has ? was.filter((v) => x.has!.includes(v)) : was ?? x.has;
    if (has?.length === 0) return null;
    checks.set(x.field, { field: x.field, ...(has ? { has } : {}) });
  }
  return { ...(checks.size ? { checks: [...checks.values()] } : {}), ...(until.length ? { until } : {}) };
};
/** Why a guard would still say no: in its own words, and the field of the record it stopped at. */
export type Holds = { readonly until: string; readonly at: { readonly place: string; readonly field: string } | null };

/** What a guard says to these records, each watched, so the last field it looked at is known. */
const asked = (g: Guard, facts: Facts, stated: ReadonlyMap<string, Value>): Holds | null => {
  let at: Holds["at"] = null;
  const watched = (place: string, r: Rec): Rec => ({ ...r, value: new Proxy(r.value, { get: (v, k) => { if (typeof k === "string") at = { place, field: k }; return Reflect.get(v, k) as unknown; } }) });
  const records = new Map([...facts.records].map(([place, rs]) => [place, rs.map((r) => watched(place, r))] as const));
  for (const [place, value] of stated) records.set(place, [watched(place, { id: String(value["id"] ?? "stated"), value })]);
  // What it waits for from other steps is not the person's to say, so those count as met.
  const now: Facts = { ...facts, records, met: new Set([...facts.met, ...(g.needs ?? [])]) };
  // A guard may trip over a field that is not there yet. It has looked at it by then.
  const passes = ((): boolean => { try { return g.holds(now); } catch { return false; } })(), last = at;
  if (passes) return null;
  return { until: ((): string => { try { return lackOf(g, now); } catch { return g.says; } })(), at: last };
};

/** A value that stands in for one the person has not given yet, so a guard looks past it. */
const standIn = (p: Prop | undefined): unknown => {
  const type = Array.isArray(p?.type) ? (p.type as readonly string[])[0] : p?.type;
  return p?.enum?.[0] ?? (type === "array" ? ["x"] : type === "object" ? {} : type === "number" || type === "integer" ? 1 : type === "boolean" ? true : "x");
};

/**
 * What a question about a missing record has to name besides what every such record needs: the field each waiting guard
 * stops at, and the guards' own words. `needed` are the fields the person is asked for anyway.
 */
export const checkedIn = (guards: readonly Guard[], facts: Facts, place: string, others: readonly string[], known: Value, needed: readonly string[], fields: Fields): { readonly checks: readonly Checked[]; readonly until: readonly string[] } => {
  const blank: Value = { ...Object.fromEntries(needed.map((k) => [k, standIn(fields[k])])), ...known }, checks = new Map<string, Checked>(), until = new Set<string>();
  for (const g of guards) {
    const says = (value: Value) => asked(g, facts, new Map([...others.map((o) => [o, {}] as const), [place, value]])), no = says(blank);
    if (no?.at?.place !== place || !Object.hasOwn(fields, no.at.field)) continue;
    const { field } = no.at, listed = fields[field]?.enum?.filter((v): v is string => typeof v === "string") ?? [];
    until.add(no.until);
    if (field === "id" || needed.includes(field)) continue;
    const has = listed.filter((v) => { const then = says({ ...blank, [field]: v }); return then === null || then.at?.place !== place || then.at.field !== field; });
    checks.set(field, { field, ...(has.length ? { has } : {}) });
  }
  return { checks: [...checks.values()], until: [...until] };
};

/** Why the work would still wait once this record is there, for a guard that stops at this record and not at another one. Null when it would not. */
export const stillWaits = (guards: readonly Guard[], facts: Facts, place: string, others: readonly string[], value: Value): Holds | null => {
  for (const g of guards) {
    const no = asked(g, facts, new Map([...others.map((o) => [o, {}] as const), [place, value]]));
    if (no?.at?.place === place) return no;
  }
  return null;
};
