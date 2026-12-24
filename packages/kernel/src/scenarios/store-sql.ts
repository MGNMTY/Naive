// A scenario's store over a database, wherever the database is: a file on a laptop, or a Durable Object's own.

import { createHash } from "node:crypto";
import { Effect, type Scope } from "effect";
import { savedRows } from "../door/index.ts";
import { sealText, sqlTimeline, type SqlStorage } from "../ports/timeline-sql.ts";
import type { StoreFailed } from "../ports/timeline.ts";
import { BLOCK, endOf, forge, type Store } from "./store.ts";

const sha = (text: string): string => createHash("sha256").update(text).digest("hex");
interface Block { readonly rows: readonly { readonly seq: number; readonly body: string }[]; readonly seal: string | null }
const blockOf = ({ sql }: SqlStorage, end: number): Block => ({
  rows: sql.exec("SELECT seq, body FROM line WHERE seq > ? AND seq <= ? ORDER BY seq", end - BLOCK, end).toArray() as { seq: number; body: string }[],
  seal: (sql.exec("SELECT body FROM seal WHERE upto = ?", end).toArray()[0]?.["body"] as string | undefined) ?? null,
});
const putBlock = ({ sql }: SqlStorage, end: number, { rows, seal }: Block) => {
  for (const [i, r] of rows.entries()) sql.exec("UPDATE line SET body = ? WHERE seq = ?", r.body, end - BLOCK + i + 1);
  if (seal !== null) sql.exec("UPDATE seal SET body = ? WHERE upto = ?", seal, end);
};

/** `open` is the database as one process has it, and `raw` as somebody else changes it. */
export const sqlStore = (named: string, open: (dir: string) => Effect.Effect<SqlStorage, StoreFailed, Scope.Scope>, raw: <A>(dir: string, body: (db: SqlStorage) => A) => Effect.Effect<A, StoreFailed>): Store => {
  const change = <A>(dir: string, body: (db: SqlStorage) => A) => raw(dir, (db) => {
    db.sql.exec("CREATE TABLE IF NOT EXISTS saved (part INTEGER PRIMARY KEY, body TEXT NOT NULL)");
    return db.transactionSync(() => body(db));
  });
  const store: Store = {
    named,
    open: (dir, signs, block, mark) => Effect.map(open(dir), (storage) => ({ timeline: sqlTimeline(storage, { signs, block }), saved: savedRows(storage, mark) })),
    fill: (dir, lines, signs) => change(dir, ({ sql }) => {
      const rows = lines.map((l) => JSON.stringify(l));
      for (const [i, r] of rows.entries()) sql.exec("INSERT OR REPLACE INTO line (seq, body) VALUES (?, ?)", i + 1, r);
      for (let end = BLOCK; end <= rows.length; end += BLOCK) sql.exec("INSERT INTO seal (upto, body) VALUES (?, ?)", end, sealText(rows.slice(end - BLOCK, end), end, signs));
    }),
    edit: (dir, seq, how, forged = false) => change(dir, (db) => {
      const end = endOf(seq), was = blockOf(db, end), rows = was.rows.map((r) => (r.seq === seq ? { ...r, body: how(r.body) } : r));
      const seal = forged && was.seal !== null ? forge(was.seal, sha(rows.map((r) => `${r.body}\n`).join(""))) : was.seal;
      putBlock(db, end, { rows, seal });
      return change(dir, (d) => putBlock(d, end, was));
    }),
    swap: Effect.fnUntraced(function* (dir, end, from) {
      const other = yield* change(from.dir, (db) => blockOf(db, from.end));
      return yield* change(dir, (db) => { const was = blockOf(db, end); putBlock(db, end, other); return change(dir, (d) => putBlock(d, end, was)); });
    }),
    cut: (dir, to) => change(dir, ({ sql }) => { sql.exec("DELETE FROM line WHERE seq > ?", to); sql.exec("DELETE FROM seal WHERE upto > ?", to); }),
    saved: (dir) => change(dir, ({ sql }) => { const rows = sql.exec("SELECT body FROM saved ORDER BY part").toArray(); return rows.length ? rows.map((r) => r["body"] as string).join("") : null; }),
    save: (dir, text) => change(dir, ({ sql }) => { sql.exec("DELETE FROM saved"); if (text !== null) sql.exec("INSERT INTO saved (part, body) VALUES (0, ?)", text); }),
    copySaved: (from, to) => Effect.flatMap(store.saved(from), (text) => store.save(to, text)),
  };
  return store;
};
