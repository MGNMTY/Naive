// The timeline in a SQLite database that one process at a time writes, which is what a Durable Object has: one row a
// line, and what is sealed beside it. The database is given as a Durable Object's own storage gives it, so nothing of
// Cloudflare is named here, and `node:sqlite` stands in for it on a laptop (timeline-sql-test.ts).
//
// An append is one transaction: it reads what landed since this process last looked, asks `planAppend`, and inserts.
// Once a block of lines is full, the host signs the hash of its rows as they are stored. A start takes a block it signed
// by that hash and checks the rest line by line, so it costs one read of the rows and not one hash of each parsed line.
// Rows are never joined into one, because a row holds at most 2 MB there.
//
// It hears only of lines this process landed. A Durable Object is the one process of its database, and one that asked
// the database again and again would never sleep.

import { createHash } from "node:crypto";
import { Effect, Layer, Schema, Stream, SubscriptionRef } from "effect";
import { openText, signText, type Signs } from "./timeline-proofs.ts";
import { brokenAt, ChainBroken, Line, planAppend, snapshotOf, StoreFailed, Timeline, type Plan } from "./timeline.ts";

/** The part of a Durable Object's storage this uses. */
export interface SqlStorage {
  readonly sql: { readonly exec: (query: string, ...bindings: (string | number)[]) => { readonly toArray: () => Record<string, unknown>[] } };
  /** Runs this in one transaction, which a throw takes back. */
  readonly transactionSync: <A>(body: () => A) => A;
}

/** How many lines one signature covers. */
export const SEALED = 1_000;
const sealName = (end: number): string => `lines to ${end}`;
/** What a block's signature is over: the hash of its rows, each as it is stored. */
const digestOf = (rows: readonly string[]): string => { const h = createHash("sha256"); for (const r of rows) h.update(r).update("\n"); return h.digest("hex"); };
export const sealText = (rows: readonly string[], end: number, signs: Signs | null): string => signText(signs, sealName(end), digestOf(rows));
const decode = Schema.decodeUnknownOption(Schema.fromJsonString(Line), { onExcessProperty: "error" });

const TABLES = ["CREATE TABLE IF NOT EXISTS line (seq INTEGER PRIMARY KEY, body TEXT NOT NULL)", "CREATE TABLE IF NOT EXISTS seal (upto INTEGER PRIMARY KEY, body TEXT NOT NULL)"];

/** `signs` is the host's key. Without it no seal is believed, and every start checks every line. */
export const sqlTimeline = (storage: SqlStorage, { signs = null, block = SEALED }: { readonly signs?: Signs | null; readonly block?: number } = {}) => Layer.effect(Timeline, Effect.gen(function* () {
  const all = (query: string, ...bindings: (string | number)[]) => storage.sql.exec(query, ...bindings).toArray();
  const attempt = <A>(op: string, body: () => A) => Effect.try({ try: () => storage.transactionSync(body), catch: (cause) => (cause instanceof ChainBroken ? cause : new StoreFailed({ op, cause })) });
  yield* Effect.try({ try: () => { for (const t of TABLES) all(t); }, catch: (cause) => new StoreFailed({ op: "open", cause }) });

  /** The lines after `known`, chained to it. Throws at the first that is not what follows. `whole` checks a sealed block line by line too. */
  const after = (known: readonly Line[], whole: boolean): readonly Line[] => {
    const rows = all("SELECT seq, body FROM line WHERE seq > ? ORDER BY seq", known.length) as { seq: number; body: string }[];
    if (!rows.length) return [];
    // Only a block that starts here can be taken by its seal. One this process holds a part of is checked line by line.
    const seals = signs === null ? new Map<number, string>() : new Map(all("SELECT upto, body FROM seal WHERE upto > ?", known.length).map((r) => [r["upto"] as number, r["body"] as string]));
    const found: Line[] = [], prev = () => (found.at(-1) ?? known.at(-1))?.hash ?? null;
    for (let i = 0; i < rows.length;) {
      const first = known.length + i + 1, end = Math.ceil(first / block) * block, part = rows.slice(i, i + end - first + 1), seal = seals.get(end);
      const full = first === end - block + 1 && part.length === block, bodies = part.map((r) => r.body);
      const opened = seal === undefined || !full ? null : openText(signs, sealName(end), seal), ours = opened !== null && opened.ours && opened.body === digestOf(bodies);
      if (ours && !whole) {
        const lines = JSON.parse(`[${bodies.join(",")}]`) as Line[];
        if (lines[0]!.prev !== prev()) throw new ChainBroken({ seq: first });
        for (const l of lines) found.push(l);
      } else {
        const lines: Line[] = [];
        for (const [n, r] of part.entries()) {
          const line = decode(r.body);
          if (r.seq !== first + n || line._tag === "None" || line.value.seq !== r.seq) break;
          lines.push(line.value);
        }
        const broken = brokenAt(lines, prev()) ?? (lines.length < part.length ? first + lines.length : null);
        if (broken !== null) throw new ChainBroken({ seq: broken });
        // Every line follows, and still this host never sealed them so.
        if (opened !== null && !ours) throw new ChainBroken({ seq: first });
        for (const l of lines) found.push(l);
      }
      i += part.length;
    }
    return found;
  };
  /** Signs every full block that has no seal. */
  const seal = (lines: number) => {
    if (signs === null) return;
    for (let end = Number(all("SELECT coalesce(max(upto), 0) AS upto FROM seal")[0]!["upto"]) + block; end <= lines; end += block)
      all("INSERT INTO seal (upto, body) VALUES (?, ?)", end, sealText(all("SELECT body FROM line WHERE seq > ? AND seq <= ? ORDER BY seq", end - block, end).map((r) => r["body"] as string), end, signs));
  };

  // What this process has read and checked. It is moved on only once the transaction that read or wrote it has ended.
  let known: readonly Line[] = [];
  const landed = yield* SubscriptionRef.make(0);
  const keep = (lines: readonly Line[]) => Effect.suspend(() => { if (lines.length <= known.length) return Effect.void; known = lines; return SubscriptionRef.set(landed, lines.length); });
  const joined = (more: readonly Line[]) => (more.length ? [...known, ...more] : known);
  const current = attempt("read", () => joined(after(known, false))).pipe(Effect.tap(keep));
  return {
    append: Effect.fnUntraced(function* (judged, expected) {
      const { plan, lines } = yield* attempt("append", (): { readonly plan: Plan; readonly lines: readonly Line[] } => {
        const lines = joined(after(known, false)), plan = planAppend(snapshotOf(lines), judged, expected);
        if (plan._tag !== "Write") return { plan, lines };
        all("INSERT INTO line (seq, body) VALUES (?, ?)", plan.line.seq, JSON.stringify(plan.line));
        seal(plan.line.seq);
        return { plan, lines: [...lines, plan.line] };
      });
      yield* keep(lines);
      return plan._tag === "Write" || plan._tag === "Already" ? plan.line : yield* Effect.fail(plan);
    }),
    head: current.pipe(Effect.map((lines) => snapshotOf(lines).head)),
    lines: current,
    past: (seq) => Effect.andThen(current, SubscriptionRef.changes(landed).pipe(Stream.filter((n) => n > seq), Stream.take(1), Stream.runDrain)),
    read: (seq) => attempt("read", () => after([], true)).pipe(Effect.map((lines) => lines.slice(seq))),
  };
}));
