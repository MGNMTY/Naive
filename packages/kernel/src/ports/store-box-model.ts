// The TLA+ model store-box in TypeScript, action for action, so a test can walk a real host beside it. `reach` visits every
// state as TLC does, and its count and its shortest bug paths must be TLC's own, which is what shows the two say the same.
// Only tests use it.

/** The design's choices. TLC breaks a rule when one of them is false. */
export interface Choices { readonly sealFirst: boolean; readonly wakeCheck: boolean; readonly readShipped: boolean; readonly fileFirst: boolean }
export const DESIGN: Choices = { sealFirst: true, wakeCheck: true, readShipped: true, fileFirst: true };

/** A line is the act's number and the number of its salt, so two signings of one act differ. */
export type ModelLine = `${number}:${number}`;
export interface Box {
  readonly journal: readonly number[]; readonly tries: readonly number[]; readonly asked: readonly boolean[];
  readonly run: readonly ("todo" | "done" | "refused")[];
  readonly line: readonly ModelLine[]; readonly shipped: readonly ModelLine[]; readonly files: readonly number[]; readonly seen: readonly ModelLine[];
  readonly object: "awake" | "asleep"; readonly rollbacks: number;
}
export type Action =
  | { readonly _tag: "Seal" | "StoreFile" | "Send" | "Receipt"; readonly act: number }
  | { readonly _tag: "Ship" | "Crash" | "Wake" }
  | { readonly _tag: "Show"; readonly line: ModelLine }
  | { readonly _tag: "Rollback"; readonly to: number };

export const start = (acts: number): Box => {
  const each = <A>(value: A): readonly A[] => Array.from({ length: acts }, () => value);
  return { journal: each(0), tries: each(0), asked: each(false), run: each("todo"), line: [], shipped: [], files: [], seen: [], object: "awake", rollbacks: 0 };
};

const actOf = (l: ModelLine): number => Number(l.split(":")[0]);
const put = <A>(all: readonly A[], at: number, value: A): readonly A[] => all.with(at, value);
const add = <A>(all: readonly A[], one: A): readonly A[] => (all.includes(one) ? all : [...all, one].sort());

/** The state after an action, or null when the action cannot happen in this one. */
export const next = (b: Box, a: Action, how: Choices, most: { readonly tries: number; readonly rollbacks: number }): Box | null => {
  const awake = b.object === "awake";
  switch (a._tag) {
    case "Seal": return how.sealFirst && b.journal[a.act] === 0 ? { ...b, journal: put(b.journal, a.act, 1) } : null;
    case "StoreFile": return !b.files.includes(a.act) && (how.fileFirst || b.line.some((l) => actOf(l) === a.act)) ? { ...b, files: add(b.files, a.act) } : null;
    case "Send": {
      const tries = b.tries[a.act] ?? 0;
      if (!awake || b.run[a.act] !== "todo" || b.asked[a.act] || tries >= most.tries || (how.sealFirst && b.journal[a.act] !== 1) || (how.fileFirst && !b.files.includes(a.act))) return null;
      const line: ModelLine = `${a.act}:${how.sealFirst ? 1 : tries + 1}`, tried = { ...b, tries: put(b.tries, a.act, tries + 1) };
      if (b.line.some((l) => actOf(l) === a.act && l !== line)) return { ...tried, run: put(b.run, a.act, "refused") };
      return { ...tried, asked: put(b.asked, a.act, true), line: b.line.includes(line) ? b.line : [...b.line, line] };
    }
    case "Ship": { const line = b.line[b.shipped.length]; return awake && line !== undefined ? { ...b, shipped: [...b.shipped, line] } : null; }
    case "Receipt": {
      const at = b.line.findIndex((l) => actOf(l) === a.act), line = b.line[at];
      return awake && b.asked[a.act] && line !== undefined && at < b.shipped.length
        ? { ...b, seen: add(b.seen, line), run: put(b.run, a.act, "done"), asked: put(b.asked, a.act, false) } : null;
    }
    case "Show": { const at = b.line.indexOf(a.line); return awake && at !== -1 && (!how.readShipped || at < b.shipped.length) && !b.seen.includes(a.line) ? { ...b, seen: add(b.seen, a.line) } : null; }
    case "Crash": return awake ? { ...b, object: "asleep", asked: b.asked.map(() => false) } : null;
    case "Rollback": return b.rollbacks < most.rollbacks && a.to >= 0 && a.to < b.line.length ? { ...b, rollbacks: b.rollbacks + 1, object: "asleep", asked: b.asked.map(() => false), line: b.line.slice(0, a.to) } : null;
    case "Wake": return !awake ? { ...b, object: "awake", line: how.wakeCheck && b.shipped.length > b.line.length ? b.shipped : b.line } : null;
  }
};

/** The names of the rules a state breaks. */
export const broken = (b: Box): readonly string[] => {
  const awake = b.object === "awake", rules: Readonly<Record<string, boolean>> = {
    SeenIsKept: !awake || b.seen.every((l) => b.line.includes(l)),
    OneHistory: !awake || b.shipped.every((l, i) => b.line[i] === l),
    RetryIsAnswered: !b.run.includes("refused"),
    Once: new Set(b.line.map(actOf)).size === b.line.length,
    FileIsThere: b.line.every((l) => b.files.includes(actOf(l))),
  };
  return Object.keys(rules).filter((r) => !rules[r]);
};

const every = (b: Box): readonly Action[] => [
  ...b.run.flatMap((_, act): Action[] => (["Seal", "StoreFile", "Send", "Receipt"] as const).map((_tag) => ({ _tag, act }))),
  ...b.line.map((line): Action => ({ _tag: "Show", line })), ...b.line.map((_, to): Action => ({ _tag: "Rollback", to })),
  { _tag: "Ship" }, { _tag: "Crash" }, { _tag: "Wake" },
];

/** Every state two acts, three tries and one rollback reach, breadth first, until a rule breaks: what `design.cfg` and each broken configuration check. */
export const reach = (how: Choices): { readonly states: number; readonly breaks: { readonly rules: readonly string[]; readonly states: number } | null } => {
  const seen = new Set<string>();
  let level: readonly Box[] = [start(2)];
  for (let depth = 1; level.length > 0; depth++) {
    const after: Box[] = [];
    for (const b of level) {
      const rules = broken(b);
      if (rules.length > 0) return { states: seen.size, breaks: { rules, states: depth } };
      for (const a of every(b)) {
        const to = next(b, a, how, { tries: 3, rollbacks: 1 }), name = JSON.stringify(to);
        if (to && !seen.has(name)) { seen.add(name); after.push(to); }
      }
    }
    level = after;
  }
  return { states: seen.size, breaks: null };
};
