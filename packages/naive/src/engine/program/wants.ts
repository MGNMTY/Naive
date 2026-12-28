// What a person has to say so that waiting work can start: on which record, and which fields of it. An entry guard is code
// over the records, so what it wants is found by trying it. The records it reads are filled in with stand-in values until it
// says yes, and then each value it says yes without is taken away again. What is left is what it wants. Nobody lists those
// fields by hand, so a guard that changes changes the question with it, however it is written.
//
// Some guards want words no stand-in can guess, such as the name of a function. For those ./looked-at.ts sees at which field
// the guard stopped. Everything here is pure, as the guards are.

import { asked, standIn, type Checked, type Fields, type Holds, type Prop, type Value } from "./looked-at.ts";
import type { Facts, Guard, Rec } from "./program.ts";

/** What work wants of one record: of the record `id`, or of a new one where that is null. `until` is the guard in its own words. */
export type Want = { readonly place: string; readonly id: string | null; readonly checks: readonly Checked[]; readonly until: string };
/** What a new record of a place needs anyway, what it holds without being asked, and the fields it may have. */
export type Blank = { readonly fill: readonly string[]; readonly value: Value; readonly fields: Fields };

type Target = { readonly place: string; readonly id: string | null; readonly was: Value; readonly kept: ReadonlySet<string>; readonly fields: Fields };
const STAND_IN = "stand-in";
/** The most the guards of one look are asked in each way of trying, shared among them, and the least one set of records gets of it. A look is worked out again whenever its run goes on, so it is counted and never timed. */
export const ASKINGS = 3000;
const LEAST = 60;
/** The most a guard is tried with values from the lists of its records' fields, so a record with many lists stays quick. */
const TRIES = 4096, RECORDS = 25, PAIRS = 4, FEWER = 256, IDS = 40, NAMING = 16;

const listed = (p: Prop | undefined): readonly string[] => p?.enum?.filter((v): v is string => typeof v === "string") ?? [];
const saysNothing = (v: unknown): boolean => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);

/** A value that is there, with a stand-in for each part its field may have and it does not. What is there stays. */
const filledIn = (p: Prop | undefined, was: unknown, word: string): unknown => {
  if (Array.isArray(was)) return p?.items ? was.map((x: unknown) => filledIn(p.items, x, word)) : was;
  if (typeof was !== "object" || was === null || !p?.properties) return was;
  const parts = was as Value;
  return { ...Object.fromEntries(Object.entries(p.properties).filter(([k]) => saysNothing(parts[k])).map(([k, v]) => [k, standIn(v, word)])), ...Object.fromEntries(Object.entries(parts).filter(([, v]) => !saysNothing(v)).map(([k, v]) => [k, filledIn(p.properties![k], v, word)])) };
};

/** Asks the guard about values for the targets, in the order of the targets. */
type Holding = (_values: readonly Value[]) => boolean;

/**
 * Whether the guard says yes with these records in place of what is there. One that trips over a stand-in says no.
 *
 * It sees which fields the guard looked at, and a guard is pure, so its answer to the same words in those fields is known
 * without asking it again. Most of the tries differ in fields a guard never looks at. The answers are the same either way.
 * After so many askings it says no to anything new, so a guard that copies each record it reads ends too.
 */
const holding = (g: Guard, facts: Facts, targets: readonly Target[], askings: { left: number } = { left: Infinity }): Holding => {
  const met = new Set([...facts.met, ...(g.needs ?? [])]);
  const says = (values: readonly Value[], watched: (_i: number, _v: Value) => Value): boolean => {
    const records = new Map(facts.records);
    targets.forEach((t, i) => {
      const rs = records.get(t.place) ?? [], v = values[i]!, id = t.id ?? STAND_IN, value = watched(i, t.id === null ? { ...v, id } : v);
      records.set(t.place, t.id === null ? [...rs, { id, value }] : rs.map((r) => (r.id === t.id ? { ...r, value } : r)));
    });
    return g.holds({ ...facts, records, met });
  };
  /** What it answered, by the fields it looked at and what stood in them. A record it copied counts with every field. */
  const known = new Map<string, { readonly looked: readonly (readonly [number, string | null])[]; readonly answers: Map<string, boolean> }>();
  const stood = (looked: readonly (readonly [number, string | null])[], values: readonly Value[]): string => JSON.stringify(looked.map(([i, k]) => (k === null ? values[i] : [Object.hasOwn(values[i]!, k), values[i]![k]])));
  return (values) => {
    for (const { looked, answers } of known.values()) { const was = answers.get(stood(looked, values)); if (was !== undefined) return was; }
    if (askings.left-- <= 0) return false;
    const fields = targets.map(() => new Set<string>()), whole = new Set<number>();
    const watched = (i: number, v: Value): Value => new Proxy(v, {
      get: (o, k) => { if (typeof k === "string") fields[i]!.add(k); return Reflect.get(o, k) as unknown; },
      has: (o, k) => { if (typeof k === "string") fields[i]!.add(k); return Reflect.has(o, k); },
      getOwnPropertyDescriptor: (o, k) => { if (typeof k === "string") fields[i]!.add(k); return Reflect.getOwnPropertyDescriptor(o, k); },
      ownKeys: (o) => { whole.add(i); return Reflect.ownKeys(o); },
    });
    let yes: boolean;
    try { yes = says(values, watched); } catch {
      // It may have tripped over being watched, as one that clones a record does, so it is asked again without that.
      targets.forEach((_, i) => whole.add(i));
      try { yes = says(values, (_, v) => v); } catch { yes = false; }
    }
    const looked = targets.flatMap((_, i): (readonly [number, string | null])[] => (whole.has(i) ? [[i, null]] : [...fields[i]!].toSorted().map((k) => [i, k] as const))), key = JSON.stringify(looked);
    const at = known.get(key) ?? { looked, answers: new Map<string, boolean>() };
    at.answers.set(stood(looked, values), yes);
    known.set(key, at);
    return yes;
  };
};

/** The ids a record names in its lists' lines, such as the product on a line of an order. */
const idsNamedIn = (v: Value): readonly string[] => Object.values(v).flatMap((x) => (Array.isArray(x) ? x.flatMap((line: unknown) => (typeof line === "object" && line !== null ? Object.values(line).filter((w): w is string => typeof w === "string" && /^[a-z0-9][a-z0-9-]*$/.test(w)) : [])) : []));

/** Every choice of one value from each list, those that differ least from the first values in front, up to `most`. */
function* choices(lists: readonly (readonly string[])[], most: number): Generator<readonly string[]> {
  const first = lists.map((l) => l[0]!);
  let left = most;
  function* change(from: number, more: number, at: readonly string[]): Generator<readonly string[]> {
    if (more === 0) { yield at; return; }
    for (let i = from; i < lists.length; i++) for (const v of lists[i]!.slice(1)) yield* change(i + 1, more - 1, at.with(i, v));
  }
  for (let n = 0; n <= lists.length; n++) for (const c of change(0, n, first)) { if (left-- <= 0) return; yield c; }
}

/** The fields of these records that have to change for the guard to say yes, or null when no stand-in gets it there. */
const tried = (g: Guard, facts: Facts, targets: readonly Target[], most: number): readonly Want[] | null => {
  const open = targets.flatMap((t, i) => Object.entries(t.fields).filter(([k]) => k !== "id").map(([k, p]) => ({ i, k, p, values: listed(p) })));
  const lists = open.filter((x) => x.values.length > 0).map((x) => { const now = targets[x.i]!.was[x.k]; return { ...x, values: typeof now === "string" ? [now, ...x.values.filter((v) => v !== now)] : x.values }; });
  // Two records of one type say different things, for work that wants two customers and not one customer twice.
  const twice = new Set(targets.flatMap((t, i) => (targets.some((o, n) => n !== i && o.place === t.place) ? [t.place] : [])));
  // A value that is there and is on no list was somebody's to say, so it stays.
  const full = targets.map((t, i) => ({ ...Object.fromEntries(open.filter((x) => x.i === i).map((x) => [x.k, standIn(x.p, twice.has(targets[i]!.place) ? `x${i}` : "x")])), ...Object.fromEntries(Object.entries(t.was).filter(([, v]) => !saysNothing(v)).map(([k, v]) => [k, filledIn(t.fields[k], v, "x")])) }) as Value);
  const withLists = (chosen: readonly string[]): readonly Value[] => full.map((v, i) => ({ ...v, ...Object.fromEntries(lists.flatMap((x, n) => (x.i === i ? [[x.k, chosen[n]!]] : []))) }));
  const askings = { left: most }, holds = holding(g, facts, targets, askings);
  let got: readonly Value[] | null = null, named: { readonly i: number; readonly k: string } | null = null;
  for (const c of choices(lists.map((x) => x.values), targets.length > 1 ? FEWER : TRIES)) { const v = withLists(c); if (holds(v)) { got = v; break; } }
  // Some work wants a record that names another one, and no stand-in is a record's id. So each id that is there is tried in each field that holds words.
  const ids = got ? [] : [...new Set(g.reads.flatMap((at) => (facts.records.get(at) ?? []).slice(-RECORDS).flatMap((r) => [r.id, ...idsNamedIn(r.value)])))].slice(0, IDS);
  const words = open.filter((x) => !x.values.length && saysNothing(targets[x.i]!.was[x.k]) && [x.p.type].flat().includes("string"));
  for (const c of ids.length && words.length ? choices(lists.map((x) => x.values), NAMING) : []) {
    const v = withLists(c), hit = words.flatMap(({ i, k }) => ids.map((id) => ({ i, k, v: v.with(i, { ...v[i]!, [k]: id }) }))).find((x) => holds(x.v));
    if (hit) { got = hit.v; named = hit; break; }
  }
  if (!got) return null;
  // What is left are a few askings for each field, on records that are known to do.
  askings.left = Infinity;
  let now = got;
  const without = (v: Value, k: string, was: Value): Value => { const { [k]: _gone, ...rest } = v; return Object.hasOwn(was, k) ? { ...rest, [k]: was[k] } : rest; };
  for (const { i, k } of open) {
    if (now[i]![k] === targets[i]!.was[k]) continue;
    const less = now.with(i, without(now[i]!, k, targets[i]!.was));
    if (holds(less)) now = less;
  }
  return targets.map((t, i): Want => ({ place: t.place, id: t.id, until: "", checks: open.filter((x) => x.i === i && now[i]![x.k] !== t.was[x.k] && !(t.kept.has(x.k) && !x.values.length)).flatMap(({ k, values }): Checked[] => {
    const has = (named?.i === i && named.k === k ? ids : values).filter((v) => holds(now.with(i, { ...now[i]!, [k]: v })));
    return t.kept.has(k) && has.length === values.length ? [] : [{ field: k, ...(has.length ? { has } : {}) }];
  }) }));
};

const cost = (ws: readonly Want[]): number => ws.reduce((n, w) => n + w.checks.length + (w.id === null ? 100 : 0), 0);

/**
 * What one guard wants of the records a person may say something about, the least there is: of one record that is there
 * before a new one, and of the record that lacks the fewest fields. `blank` answers what a new record of a place needs, or
 * null for a place nobody is asked about. An empty list means that no record a person could state would do.
 */
export const wantsOf = (g: Guard, facts: Facts, blank: (_place: string) => Blank | null, most = ASKINGS): readonly Want[] => {
  const places = [...new Set(g.reads)].flatMap((place) => { const b = blank(place); return b ? [{ place, b, rs: (facts.records.get(place) ?? []).slice(-RECORDS) }] : []; });
  if (!places.length || holding(g, facts, [])([])) return [];
  const until = asked(g, facts, new Map())?.until ?? g.says, said = (ws: readonly Want[]): readonly Want[] => ws.map((w) => ({ ...w, until }));
  const fresh = ({ place, b }: (typeof places)[number]): Target => ({ place, id: null, was: { ...Object.fromEntries(b.fill.map((k) => [k, standIn(b.fields[k])])), ...b.value }, kept: new Set(b.fill), fields: b.fields });
  const there = ({ place, b }: (typeof places)[number], r: Rec): Target => ({ place, id: r.id, was: r.value, kept: new Set(), fields: b.fields });
  const empty = places.filter((x) => !x.rs.length), full = places.filter((x) => x.rs.length), news = empty.map(fresh);
  const best = (sets: readonly (readonly Target[])[]): readonly Want[] | null => sets.flatMap((ts) => { const w = tried(g, facts, ts, Math.max(LEAST, Math.floor(most / sets.length))); return w ? [w] : []; }).toSorted((a, b) => cost(a) - cost(b))[0] ?? null;
  const one = full.flatMap((x) => x.rs.map((r) => [...news, there(x, r)]));
  // One record that is there, one more of a type, two of a type, and last one of each type together.
  const pairs = full.flatMap((x) => x.rs.slice(-PAIRS).flatMap((r, i, rs) => [...rs.slice(i + 1).map((s) => [...news, there(x, r), there(x, s)]), [...news, there(x, r), fresh(x)]]));
  const found = (news.length ? best([news]) : null) ?? best(one) ?? best(full.map((x) => [...news, fresh(x)])) ?? best(pairs) ?? (full.length > 1 ? best([[...news, ...full.map((x) => there(x, x.rs.at(-1)!))]]) : null);
  if (found) return said(found.filter((w) => w.id === null || w.checks.length));
  return stopsAt(g, facts, new Map(places.map((x) => [x.place, x.b])), until);
};

/** Where a guard that no stand-in satisfies stops at a field a record does not have yet, one field after another. */
const stopsAt = (g: Guard, facts: Facts, blanks: ReadonlyMap<string, Blank>, until: string): readonly Want[] => {
  const added = new Map<string, Checked>();
  let at: Holds["at"] = null, value: Value = {};
  for (let n = 0; n < 12; n++) {
    const no: Holds | null = asked(g, { ...facts, records: at === null ? facts.records : new Map([...facts.records, [at.place, (facts.records.get(at.place) ?? []).map((r) => (r.id === at!.id ? { ...r, value } : r))]]) }, new Map());
    const stop: Holds["at"] = no?.at ?? null, b = stop && blanks.get(stop.place), was = stop && (facts.records.get(stop.place) ?? []).find((r) => r.id === stop.id)?.value;
    if (!stop || !b || !was || (at && (at.place !== stop.place || at.id !== stop.id)) || stop.field === null || !Object.hasOwn(b.fields, stop.field) || added.has(stop.field) || !saysNothing(was[stop.field])) break;
    at = stop;
    added.set(stop.field, { field: stop.field });
    value = { ...was, ...Object.fromEntries([...added.keys()].map((k) => [k, standIn(b.fields[k])])) };
  }
  return at === null ? [] : [{ place: at.place, id: at.id, checks: [...added.values()], until }];
};
