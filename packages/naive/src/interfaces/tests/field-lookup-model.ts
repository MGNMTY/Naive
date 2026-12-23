// The TLA+ model field-lookup in TypeScript, action for action, so a test can walk real lookups beside it
// (lookups-test.ts). `reach` visits every state as TLC does, and its counts and its shortest bug paths must be TLC's own.
// `asBuilt` is where the code differs from the model, and `reach` shows that the two rules hold there too: a lookup folds
// shipped lines only, so no row is kept once its record changed; a record is read as erased from the moment its
// person's erasure is shipped, whichever line is folded; a replacement takes over at any time, answering
// or not; a person is told while a lookup made after their erasure is still built; and the keys no lookup names any more
// are destroyed in a step of their own, `Tidy`.

/** The model's constants, by its own names, and the code's differences. */
export interface Choices {
  readonly onetx: boolean; readonly samedb: boolean; readonly waits: boolean; readonly shipped: boolean;
  readonly ends: boolean; readonly foldtomb: boolean; readonly newkey: boolean; readonly asBuilt: boolean;
}
export const DESIGN: Choices = { onetx: true, samedb: true, waits: true, shipped: true, ends: true, foldtomb: true, newkey: true, asBuilt: false };
export const CODE: Choices = { ...DESIGN, ends: false, asBuilt: true };

/** A line gives a record a value, or erases its person when the value is 0. */
export type ModelLine = readonly [record: number, value: number];
export interface Row { readonly n: number; readonly v: number; readonly from: number; readonly until: number }
export interface Lookup { readonly k: number; readonly todo: readonly number[]; readonly through: number; readonly rows: readonly Row[] }
type Copy = readonly [line: readonly ModelLine[], cur: Lookup | null, nxt: Lookup | null];
export interface Host {
  readonly line: readonly ModelLine[]; readonly out: readonly ModelLine[]; readonly awake: boolean;
  readonly cur: Lookup | null; readonly nxt: Lookup | null; readonly made: number;
  /** Each usable key, with the people it was never used for. */
  readonly live: readonly (readonly [k: number, gone: readonly number[]])[];
  readonly erased: readonly number[]; readonly told: readonly number[]; readonly saved: Copy; readonly putback: boolean;
}
export type Action =
  | { readonly _tag: "Write"; readonly n: number; readonly v: number }
  | { readonly _tag: "Erase" | "Unkey" | "Tell"; readonly n: number }
  | { readonly _tag: "Build"; readonly of: "cur" | "nxt"; readonly n: number }
  | { readonly _tag: "CatchUp"; readonly of: "cur" | "nxt"; readonly half?: boolean }
  | { readonly _tag: "Ship" | "Prune" | "Declare" | "Replace" | "Swap" | "Save" | "PutBack" | "Wake" | "Tidy" };

export const start = (): Host => ({ line: [], out: [], awake: true, cur: null, nxt: null, made: 0, live: [], erased: [], told: [], saved: [[], null, null], putback: false });

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const add = (all: readonly number[], one: number): readonly number[] => (all.includes(one) ? all : [...all, one].sort());
const inOrder = (rows: readonly Row[]): readonly Row[] => rows.toSorted((a, b) => a.n - b.n || a.v - b.v || a.from - b.from || a.until - b.until);
const graves = (lines: readonly ModelLine[]): readonly number[] => lines.flatMap(([n, v]) => (v === 0 ? [n] : [])).sort();
const isLive = (h: Host, l: Lookup | null): l is Lookup => l !== null && h.live.some(([k]) => k === l.k);
const knows = (h: Host, l: Lookup | null): readonly number[] => h.live.find(([k]) => k === l?.k)?.[1] ?? [];

/** The rows after line `i`. A value whose key is gone cannot be opened, so it makes no row. */
const folded = (rows: readonly Row[], i: number, h: Host, how: Choices): readonly Row[] => {
  const [n, v] = h.line[i - 1]!, now = rows.filter((r) => r.n === n && r.until === 0), rest = rows.filter((r) => !now.includes(r));
  const ended = how.ends ? now.map((r) => ({ ...r, until: i })) : [];
  if (v === 0) return how.foldtomb ? inOrder([...rest, ...ended]) : rows;
  if (how.asBuilt && graves(h.out).includes(n)) return inOrder(rest);
  if (h.erased.includes(n) || now.some((r) => r.v === v)) return rows;
  return inOrder([...rest, ...ended, { n, v, from: i, until: 0 }]);
};

/** The state after an action, or null when the action cannot happen in this one. */
export const next = (h: Host, a: Action, how: Choices, most: { readonly nodes: number; readonly lines: number; readonly keys: number }): Host | null => {
  const { asBuilt } = how, limit = asBuilt ? h.out.length : h.line.length;
  const fresh = (): Pick<Host, "made" | "live"> => ({ made: h.made + 1, live: [...h.live, [h.made + 1, asBuilt ? graves(h.out) : h.erased]] });
  const empty = (): Lookup => ({ k: h.made + 1, todo: Array.from({ length: most.nodes }, (_, n) => n), through: h.out.length, rows: [] });
  if (a._tag === "Wake") {
    const back = h.out.length > h.line.length ? h.out : h.line;
    return h.awake ? null : { ...h, awake: true, line: back, cur: isLive(h, h.cur) ? h.cur : null, nxt: isLive(h, h.nxt) ? h.nxt : null };
  }
  if (!h.awake) return null;
  switch (a._tag) {
    case "Write": return h.line.length < most.lines && !graves(h.line).includes(a.n) ? { ...h, line: [...h.line, [a.n, a.v]] } : null;
    case "Erase": return h.line.length < most.lines && !graves(h.line).includes(a.n) && h.line.length > 0 ? { ...h, line: [...h.line, [a.n, 0]] } : null;
    case "Unkey": return !h.erased.includes(a.n) && graves(h.out).includes(a.n) ? { ...h, erased: add(h.erased, a.n) } : null;
    case "Ship": { const line = h.line[h.out.length]; return line ? { ...h, out: [...h.out, line] } : null; }
    case "Build": {
      const l = h[a.of];
      if (!isLive(h, l) || !l.todo.includes(a.n)) return null;
      const [, v = 0] = h.line.slice(0, l.through).findLast(([n]) => n === a.n) ?? [];
      return { ...h, [a.of]: { ...l, todo: l.todo.filter((n) => n !== a.n), rows: v === 0 || (asBuilt ? graves(h.out) : h.erased).includes(a.n) ? l.rows : inOrder([...l.rows, { n: a.n, v, from: l.through, until: 0 }]) } };
    }
    case "CatchUp": {
      const l = h[a.of];
      if (!isLive(h, l) || l.todo.length > 0 || l.through >= limit || (a.half && (how.onetx || a.of === "nxt"))) return null;
      return { ...h, [a.of]: { ...l, through: l.through + 1, rows: a.half ? l.rows : folded(l.rows, l.through + 1, h, how) } };
    }
    case "Prune": { const rows = h.cur?.rows.filter((r) => r.until === 0 || r.until > h.out.length); return h.cur && rows && rows.length < h.cur.rows.length ? { ...h, cur: { ...h.cur, rows } } : null; }
    case "Declare": return h.cur === null && h.nxt === null && h.made < most.keys ? { ...h, ...fresh(), cur: empty() } : null;
    case "Replace": {
      const known = knows(h, h.cur), since = asBuilt ? graves(h.line.slice(0, h.cur?.through)) : h.erased.filter((n) => graves(h.line).includes(n));
      return how.newkey && isLive(h, h.cur) && h.nxt === null && h.made < most.keys && since.some((n) => !known.includes(n)) ? { ...h, ...fresh(), nxt: empty() } : null;
    }
    case "Swap": {
      if (h.nxt === null || (!asBuilt && (h.nxt.todo.length > 0 || h.nxt.through < h.out.length))) return null;
      return { ...h, cur: h.nxt, nxt: null, live: asBuilt ? h.live : h.live.filter(([k]) => k === h.nxt?.k) };
    }
    case "Tidy": { const live = h.live.filter(([k]) => k === h.cur?.k || k === h.nxt?.k); return asBuilt && live.length < h.live.length ? { ...h, live } : null; }
    case "Tell": {
      const i = h.out.findIndex(([n, v]) => n === a.n && v === 0) + 1, l = h.cur;
      const folded = l === null ? asBuilt : (asBuilt || l.todo.length === 0) && l.through >= i && !l.rows.some((r) => r.until !== 0 && r.until <= h.out.length);
      const all = i > 0 && folded && !h.told.includes(a.n) && h.erased.includes(a.n);
      return all && (!how.newkey || h.live.every(([, gone]) => gone.includes(a.n))) ? { ...h, told: add(h.told, a.n) } : null;
    }
    case "Save": { const saved: Copy = [h.line, h.cur, h.nxt]; return h.putback || same(saved, h.saved) ? null : { ...h, saved }; }
    case "PutBack": return h.putback ? null : { ...h, putback: true, awake: false, line: h.saved[0], ...(how.samedb ? { cur: h.saved[1], nxt: h.saved[2] } : {}) };
  }
};

/** What the lookup answers for each value, or null while it answers nothing. */
export const answers = (h: Host, how: Choices, values: number): readonly (readonly number[])[] | null => {
  const limit = how.shipped ? h.out.length : h.line.length, l = h.cur;
  if (!h.awake || l === null || (how.waits && (l.todo.length > 0 || l.through < limit))) return null;
  const gone = [...h.erased, ...graves(h.line.slice(0, limit))];
  return Array.from({ length: values }, (_, i) => l.rows.filter((r) => r.v === i + 1 && r.from <= limit && (r.until === 0 || r.until > limit) && !gone.includes(r.n)).map((r) => r.n));
};
/** The names of the rules a state breaks. */
export const broken = (h: Host, how: Choices, values: number): readonly string[] => {
  const given = answers(h, how, values), gone = [...h.erased, ...graves(h.line.slice(0, how.shipped ? h.out.length : h.line.length))];
  const holds = (v: number): readonly number[] => [...new Set(h.out.map(([n]) => n))].filter((n) => !gone.includes(n) && h.out.findLast(([m]) => m === n)?.[1] === v).sort();
  const isTrue = given === null || given.every((records, i) => same([...records].sort(), holds(i + 1)));
  const isGone = [h.cur, h.nxt, h.saved[1], h.saved[2]].every((l) => !isLive(h, l) || !l.rows.some((r) => h.told.includes(r.n)));
  return [...(isTrue ? [] : ["AnswerIsTrue"]), ...(isGone ? [] : ["ErasedIsGone"])];
};

const both = [0, 1] as const;
const EVERY: readonly Action[] = [
  ...both.flatMap((n): Action[] => [{ _tag: "Write", n, v: 1 }, { _tag: "Write", n, v: 2 }, { _tag: "Erase", n }, { _tag: "Unkey", n }, { _tag: "Tell", n }, { _tag: "Build", of: "cur", n }, { _tag: "Build", of: "nxt", n }]),
  { _tag: "CatchUp", of: "cur" }, { _tag: "CatchUp", of: "cur", half: true }, { _tag: "CatchUp", of: "nxt" },
  ...(["Ship", "Prune", "Declare", "Replace", "Swap", "Tidy", "Save", "PutBack", "Wake"] as const).map((_tag): Action => ({ _tag })),
];
/** One name for a state and for the three it becomes when the two records, or the two values, change places. */
const nameOf = (h: Host): string => both.flatMap((n) => both.map((v) => {
  const rec = (x: number): number => (n ? 1 - x : x), val = (x: number): number => (v && x !== 0 ? 3 - x : x), recs = (all: readonly number[]) => all.map(rec).sort();
  const lines = (all: readonly ModelLine[]) => all.map(([a, b]) => [rec(a), val(b)]);
  const lookup = (l: Lookup | null) => l && [l.k, recs(l.todo), l.through, inOrder(l.rows.map((r) => ({ n: rec(r.n), v: val(r.v), from: r.from, until: r.until }))).map((r) => [r.n, r.v, r.from, r.until])];
  return JSON.stringify([lines(h.line), lines(h.out), h.awake, lookup(h.cur), lookup(h.nxt), h.made, h.live.map(([k, gone]) => [k, recs(gone)]), recs(h.erased), recs(h.told), lines(h.saved[0]), lookup(h.saved[1]), lookup(h.saved[2]), h.putback]);
})).sort()[0]!;

/** Every state two records and two values reach within these lines and keys, breadth first, until a rule breaks: what `design.cfg` and each broken configuration check. */
export const reach = (how: Choices, lines: number, keys: number): { readonly states: number; readonly breaks: { readonly rules: readonly string[]; readonly states: number } | null } => {
  const seen = new Set<string>([nameOf(start())]);
  let level: readonly Host[] = [start()];
  for (let depth = 1; level.length > 0; depth++) {
    const after: Host[] = [];
    for (const h of level) {
      const rules = broken(h, how, 2);
      if (rules.length > 0) return { states: seen.size, breaks: { rules, states: depth } };
      for (const a of EVERY) {
        const to = next(h, a, how, { nodes: 2, lines, keys });
        if (to === null) continue;
        const name = nameOf(to);
        if (!seen.has(name)) { seen.add(name); after.push(to); }
      }
    }
    level = after;
  }
  return { states: seen.size, breaks: null };
};
