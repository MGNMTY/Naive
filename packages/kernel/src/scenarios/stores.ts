// The stores a scenario runs over, and what somebody with the disk in their hands could do to each: change an old line,
// put another block of lines in its place, cut the end off, or touch the saved state.

import { createHash } from "node:crypto";
import { copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Effect, Layer, type Scope } from "effect";
import { savedFile, savedRows, type SavedStore } from "../door/index.ts";
import { NodeFs, nodeFs } from "../ports/fs.ts";
import { sqliteStorage } from "../ports/sqlite-node.ts";
import { filesTimeline, lineFile, segmentFile, segmentText } from "../ports/timeline-files.ts";
import type { Signs } from "../ports/timeline-proofs.ts";
import { sealText, sqlTimeline } from "../ports/timeline-sql.ts";
import type { Line, StoreFailed, Timeline } from "../ports/timeline.ts";

/** Both stores sign this many lines at a time unless a business says otherwise. */
export const BLOCK = 1_000;
export interface Opened { readonly timeline: Layer.Layer<typeof Timeline.Identifier, StoreFailed>; readonly saved: SavedStore }
export interface Store {
  readonly named: string;
  /** What one process opens. Two processes over one folder share nothing but what is stored. */
  readonly open: (dir: string, signs: Signs, block: number, mark: SavedStore["mark"]) => Effect.Effect<Opened, StoreFailed, Scope.Scope>;
  /** Puts these lines there, whole blocks signed, as a host that wrote them leaves them. */
  readonly fill: (dir: string, lines: readonly Line[], signs: Signs) => void;
  /** Changes a line's text where it is stored. `forged` writes the block's hash again to match, which its signature then does not cover. Gives what puts it back. */
  readonly edit: (dir: string, seq: number, change: (text: string) => string, forged?: boolean) => () => void;
  /** Puts one whole signed block in the place of another. Gives what puts it back. */
  readonly swap: (dir: string, end: number, from: { readonly dir: string; readonly end: number }) => () => void;
  /** Takes every line after this one away, as a copy from before they landed. */
  readonly cut: (dir: string, to: number, last: number) => void;
  readonly saved: (dir: string) => string | null;
  /** Null takes it away. */
  readonly save: (dir: string, text: string | null) => void;
  /** One business's saved state put in the place of another's. */
  readonly copySaved: (from: string, to: string) => void;
}
const endOf = (seq: number): number => Math.ceil(seq / BLOCK) * BLOCK;
const sha = (text: string): string => createHash("sha256").update(text).digest("hex");
/** The text under another first line: its own hash, and the signature that was there. */
const forge = (was: string, body: string): string => `${sha(body)} ${was.split("\n")[0]!.split(" ")[1]!}\n${body}`;

const savedPath = (dir: string): string => join(dir, "saved-state");
export const inFiles: Store = {
  named: "a folder",
  open: (dir, signs, block, mark) => Effect.succeed({ timeline: Layer.provide(filesTimeline(dir, { signs, block }), NodeFs), saved: savedFile(nodeFs, savedPath(dir), mark) }),
  fill: (dir, lines, signs) => {
    const whole = lines.length - (lines.length % BLOCK);
    for (let end = BLOCK; end <= whole; end += BLOCK) writeFileSync(join(dir, segmentFile(end)), segmentText(lines.slice(end - BLOCK, end), signs));
    for (const l of lines.slice(whole)) writeFileSync(join(dir, lineFile(l.seq)), `${JSON.stringify(l)}\n`);
  },
  edit: (dir, seq, change, forged = false) => {
    const sealed = join(dir, segmentFile(endOf(seq))), path = existsSync(sealed) ? sealed : join(dir, lineFile(seq)), was = readFileSync(path, "utf8");
    const rows = was.split("\n"), at = path === sealed ? ((seq - 1) % BLOCK) + 1 : 0;
    const text = rows.map((r, i) => (i === at ? change(r) : r)).join("\n");
    writeFileSync(path, forged ? forge(was, text.slice(text.indexOf("\n") + 1)) : text);
    return () => writeFileSync(path, was);
  },
  swap: (dir, end, from) => {
    const path = join(dir, segmentFile(end)), was = readFileSync(path, "utf8");
    copyFileSync(join(from.dir, segmentFile(from.end)), path);
    return () => writeFileSync(path, was);
  },
  cut: (dir, to, last) => {
    for (let seq = to + 1; seq <= last; seq++) rmSync(join(dir, lineFile(seq)), { force: true });
    for (let end = to + BLOCK; end <= last; end += BLOCK) rmSync(join(dir, segmentFile(end)), { force: true });
  },
  saved: (dir) => (existsSync(savedPath(dir)) ? readFileSync(savedPath(dir), "utf8") : null),
  save: (dir, text) => (text === null ? rmSync(savedPath(dir), { force: true }) : writeFileSync(savedPath(dir), text)),
  copySaved: (from, to) => copyFileSync(savedPath(from), savedPath(to)),
};

const DATABASE = "timeline.sqlite";
/** The database as somebody else opens it, with the tables a first start makes. */
const raw = <A>(dir: string, body: (db: DatabaseSync) => A): A => {
  const db = new DatabaseSync(join(dir, DATABASE));
  try { db.exec("CREATE TABLE IF NOT EXISTS saved (part INTEGER PRIMARY KEY, body TEXT NOT NULL)"); db.exec("BEGIN IMMEDIATE"); const a = body(db); db.exec("COMMIT"); return a; } finally { db.close(); }
};
const blockOf = (db: DatabaseSync, end: number) => ({
  rows: db.prepare("SELECT seq, body FROM line WHERE seq > ? AND seq <= ? ORDER BY seq").all(end - BLOCK, end) as { seq: number; body: string }[],
  seal: (db.prepare("SELECT body FROM seal WHERE upto = ?").get(end) as { body: string } | undefined)?.body ?? null,
});
const putBlock = (db: DatabaseSync, end: number, { rows, seal }: ReturnType<typeof blockOf>) => {
  for (const [i, r] of rows.entries()) db.prepare("UPDATE line SET body = ? WHERE seq = ?").run(r.body, end - BLOCK + i + 1);
  if (seal !== null) db.prepare("UPDATE seal SET body = ? WHERE upto = ?").run(seal, end);
};
export const inSql: Store = {
  named: "a Durable Object's kind of database",
  open: (dir, signs, block, mark) => Effect.map(sqliteStorage(join(dir, DATABASE)), (storage) => ({ timeline: sqlTimeline(storage, { signs, block }), saved: savedRows(storage, mark) })),
  fill: (dir, lines, signs) => raw(dir, (db) => {
    const line = db.prepare("INSERT OR REPLACE INTO line (seq, body) VALUES (?, ?)"), seal = db.prepare("INSERT INTO seal (upto, body) VALUES (?, ?)"), rows = lines.map((l) => JSON.stringify(l));
    for (const [i, r] of rows.entries()) line.run(i + 1, r);
    for (let end = BLOCK; end <= rows.length; end += BLOCK) seal.run(end, sealText(rows.slice(end - BLOCK, end), end, signs));
  }),
  edit: (dir, seq, change, forged = false) => raw(dir, (db) => {
    const end = endOf(seq), was = blockOf(db, end), rows = was.rows.map((r) => (r.seq === seq ? { ...r, body: change(r.body) } : r));
    const seal = forged && was.seal !== null ? forge(was.seal, sha(rows.map((r) => `${r.body}\n`).join(""))) : was.seal;
    putBlock(db, end, { rows, seal });
    return () => raw(dir, (d) => putBlock(d, end, was));
  }),
  swap: (dir, end, from) => {
    const other = raw(from.dir, (db) => blockOf(db, from.end));
    return raw(dir, (db) => { const was = blockOf(db, end); putBlock(db, end, other); return () => raw(dir, (d) => putBlock(d, end, was)); });
  },
  cut: (dir, to) => raw(dir, (db) => { db.prepare("DELETE FROM line WHERE seq > ?").run(to); db.prepare("DELETE FROM seal WHERE upto > ?").run(to); }),
  saved: (dir) => raw(dir, (db) => { const rows = db.prepare("SELECT body FROM saved ORDER BY part").all() as { body: string }[]; return rows.length ? rows.map((r) => r.body).join("") : null; }),
  save: (dir, text) => raw(dir, (db) => { db.exec("DELETE FROM saved"); if (text !== null) db.prepare("INSERT INTO saved (part, body) VALUES (0, ?)").run(text); }),
  copySaved: (from, to) => inSql.save(to, inSql.saved(from)),
};
export const STORES: readonly Store[] = [inFiles, inSql];
