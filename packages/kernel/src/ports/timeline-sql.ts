// The timeline in SQL: the adapter for a Durable Object's own SQLite, over the small `SqlStore`. The rules of an append,
// its line and the rows that find it are one transaction, so an append lands whole or leaves nothing. `body` is the line;
// every other column is worked out from it.

import { Buffer } from "node:buffer";
import { Clock, Effect, Layer, Option, Schema, Stream } from "effect";
import { asText, fromText, type SqlRun, SqlStore, type SqlValue } from "./sql.ts";
import { brokenAt, ChainBroken, type Judged, Line, OverLimit, planAppend, restoreFrom, snapshotOf, StoreFailed, Timeline } from "./timeline.ts";

/** What the host lets one act and one `read` hold, in bytes of UTF-8. An object has 128 MB of memory and a value at most 8 MB. */
export interface TimelineLimits { readonly envelopeBytes: number; readonly readBytes: number }
export const LIMITS: TimelineLimits = { envelopeBytes: 1_000_000, readBytes: 16_000_000 };

/** What each version of the tables adds to the one before. A released step never changes; a change is a new step. */
const TABLES: readonly (readonly string[])[] = [[
  "CREATE TABLE line (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, answers INTEGER UNIQUE, body TEXT NOT NULL)",
  "CREATE TABLE moved (node TEXT NOT NULL, node_seq INTEGER NOT NULL, seq INTEGER NOT NULL, PRIMARY KEY (node, node_seq)) WITHOUT ROWID",
], [
  "CREATE TABLE shipped (one INTEGER PRIMARY KEY CHECK (one = 1), through INTEGER NOT NULL)",
], [
  // Every large file this host knows is stored outside: when it was last put, and the first line that names it.
  "CREATE TABLE file (name TEXT PRIMARY KEY, put INTEGER NOT NULL, named INTEGER) WITHOUT ROWID",
]];
/** The version found when it is newer than this code, else null with every table there. SQLite's own `user_version` is refused in a Durable Object. */
const openTables = (run: SqlRun): number | null => {
  run("CREATE TABLE IF NOT EXISTS timeline_version (one INTEGER PRIMARY KEY CHECK (one = 1), version INTEGER NOT NULL)");
  const at = Number(run("SELECT version FROM timeline_version")[0]?.["version"] ?? 0);
  if (at > TABLES.length) return at;
  if (at === TABLES.length) return null;
  for (const text of TABLES.slice(at).flat()) run(text);
  run("INSERT INTO timeline_version (one, version) VALUES (1, ?) ON CONFLICT (one) DO UPDATE SET version = excluded.version", TABLES.length);
  return null;
};

const bytes = (text: string): number => Buffer.byteLength(text, "utf8");

const insert = (run: SqlRun, line: Line): void => {
  run("INSERT INTO line (seq, id, answers, body) VALUES (?, ?, ?, ?)", line.seq, asText(line.envelope.id), line.outcome._tag === "held" ? null : line.envelope.accepts, JSON.stringify(line));
  for (const [node, seq] of Object.entries(line.nodeSeqs)) run("INSERT INTO moved (node, node_seq, seq) VALUES (?, ?, ?)", asText(node), seq, line.seq);
  for (const file of line.envelope.files ?? []) run("INSERT INTO file (name, put, named) VALUES (?, ?, ?) ON CONFLICT (name) DO UPDATE SET named = coalesce(named, excluded.named)", asText(file), Date.parse(line.recordedAt), line.seq);
};

const decode = Schema.decodeUnknownOption(Schema.fromJsonString(Line), { onExcessProperty: "error" });
/** The line stored at a sequence, when the text is a line and it is that one. */
export const lineAt = (seq: unknown, text: unknown): Line | null => Option.getOrNull(Option.filter(decode(text), (l) => l.seq === seq));
const lineIn = (row: ReturnType<SqlRun>[number]): Line | null => lineAt(row["seq"], row["body"]);
/** The one line a condition finds, checked against its own hash, because a judgment is about to rest on it. */
const oneLine = (run: SqlRun, where: string, ...values: readonly SqlValue[]): Line | null | ChainBroken => {
  const row = run(`SELECT seq, body FROM line ${where}`, ...values)[0];
  if (!row) return null;
  const line = lineIn(row);
  return line && brokenAt([line], line.prev) === null ? line : new ChainBroken({ seq: Number(row["seq"]) });
};
const lastLine = (run: SqlRun) => oneLine(run, "ORDER BY seq DESC LIMIT 1");

const append = (run: SqlRun, judged: Judged, expected: number, clock: string, limit: number) => {
  const broken: ChainBroken[] = [];
  const found = (line: ReturnType<typeof oneLine>): Line | null => (line instanceof ChainBroken ? (broken.push(line), null) : line);
  const last = found(lastLine(run));
  const plan = planAppend({
    head: snapshotOf(last ? [last] : []).head,
    byId: (id) => found(oneLine(run, "WHERE id = ?", asText(id))),
    at: (seq) => found(oneLine(run, "WHERE seq = ?", seq)),
    answerTo: (draft) => found(oneLine(run, "WHERE answers = ?", draft)),
    nodeSeq: (node) => Number(run("SELECT max(node_seq) AS n FROM moved WHERE node = ?", asText(node))[0]?.["n"] ?? 0),
    holds: (file) => run("SELECT 1 FROM file WHERE name = ?", asText(file)).length > 0,
  }, judged, expected, clock);
  if (broken[0]) return broken[0];
  if (plan._tag !== "Write") return plan;
  const size = bytes(JSON.stringify(judged.envelope));
  if (size > limit) return new OverLimit({ what: "envelope", bytes: size, limit });
  insert(run, plan.line);
  return plan;
};

/** The most rows one statement reads: at the envelope limit, a page is still a small part of an object's memory. */
const PAGE = 16;
interface Page { readonly lines: readonly Line[]; readonly bytes: number }
/** `prev` is the hash before the page, or undefined for a page that starts in the middle and has only itself to go by. */
const pageAfter = (run: SqlRun, seq: number, prev: string | null | undefined): Page | ChainBroken => {
  const lines: Line[] = [];
  let size = 0;
  for (const row of run("SELECT seq, body FROM line WHERE seq > ? ORDER BY seq LIMIT ?", seq, PAGE)) {
    const line = lineIn(row), next = seq + lines.length + 1;
    if (line?.seq !== next) return new ChainBroken({ seq: next });
    lines.push(line);
    size += bytes(String(row["body"]));
  }
  const broken = brokenAt(lines, prev === undefined ? lines[0]?.prev ?? null : prev);
  return broken === null ? { lines, bytes: size } : new ChainBroken({ seq: broken });
};

const transact = Effect.fnUntraced(function* <A>(op: string, body: (run: SqlRun) => A) {
  return yield* (yield* SqlStore).transact(body).pipe(Effect.mapError((cause) => new StoreFailed({ op, cause })));
});

/** The pages from the line at `after`, which is there to be chained to, or from the first. */
const pagesFrom = (after: number) => Stream.paginate({ seq: Math.max(after, 1) - 1, prev: after > 0 ? undefined : null as string | null | undefined }, Effect.fnUntraced(function* ({ seq, prev }) {
  const page = yield* transact("read", (run) => pageAfter(run, seq, prev));
  if (page instanceof ChainBroken) return yield* page;
  const last = page.lines.at(-1), lines = page.lines.filter((l) => l.seq > after);
  return [[{ ...page, lines }], last && page.lines.length === PAGE ? Option.some({ seq: last.seq, prev: last.hash }) : Option.none()] as const;
}));

/** The lines after a sequence, a page at a time, for a reader of a timeline longer than one `read` may hold. */
export const linesAfter = (after: number) => pagesFrom(after).pipe(Stream.flatMap((page) => Stream.fromArray(page.lines)));

/** The most sequences one statement reads: an index row is small. */
const SEQS = 1000;
/** The lines that moved a node or a part of it (`node#part`), once each and in order. Each is checked against its own hash alone:
 *  that no other line is missing or changed is what a read of every line says. */
export const linesOf = (node: string) => Stream.paginate(0, Effect.fnUntraced(function* (after) {
  const at = asText(node);
  const seqs = yield* transact("read of a node", (run) => run("SELECT seq FROM moved WHERE node = ? AND seq > ? UNION SELECT seq FROM moved WHERE node > ? AND node < ? AND seq > ? ORDER BY seq LIMIT ?", at, after, `${at}#`, `${at}$`, after, SEQS).map((r) => Number(r["seq"])));
  return [seqs, seqs.length === SEQS ? Option.fromNullishOr(seqs.at(-1)) : Option.none()] as const;
})).pipe(Stream.rechunk(PAGE), Stream.chunks, Stream.mapEffect(Effect.fnUntraced(function* (seqs) {
  const lines = yield* transact("read of a node", (run) => seqs.map((seq) => oneLine(run, "WHERE seq = ?", seq) ?? new ChainBroken({ seq })));
  return yield* Effect.forEach(lines, (line) => (line instanceof ChainBroken ? Effect.fail(line) : Effect.succeed(line)));
})), Stream.flatMap((lines) => Stream.fromArray(lines)));

/** The line an act already has, so the very same act is answered without being judged again. */
export const lineOfAct = Effect.fnUntraced(function* (id: string) {
  const line = yield* transact("read of an act", (run) => oneLine(run, "WHERE id = ?", asText(id)));
  return line instanceof ChainBroken ? yield* line : line;
});

/** The nodes of a kind that a line has moved, parts of nodes too, from the one that follows `after`, in the order SQLite sorts them. */
export const nodesOf = (kind: string, after: string, limit: number) => transact("list nodes", (run) => {
  const found: string[] = [], end = `${asText(kind)}0`;
  // One step of the index for each node, so a node that moved often costs no more than another.
  for (let from = after === "" ? `${asText(kind)}/` : asText(after); found.length < limit;) {
    const next = run("SELECT node FROM moved WHERE node > ? AND node < ? ORDER BY node LIMIT 1", from, end)[0];
    if (!next) break;
    found.push(fromText(from = String(next["node"])));
  }
  return found;
});

/** The nodes of a kind that exactly one line has moved, in the order SQLite sorts them: what was begun and has not gone on. */
export const nodesMovedOnce = (kind: string, limit: number) => transact("list nodes moved once", (run) =>
  run("SELECT node FROM moved AS m WHERE node > ? AND node < ? AND node_seq = 1 AND NOT EXISTS (SELECT 1 FROM moved WHERE node = m.node AND node_seq = 2) ORDER BY node LIMIT ?", `${asText(kind)}/`, `${asText(kind)}0`, limit).map((r) => fromText(String(r["node"]))));

/** How far this store knows its lines are shipped, for a reader that asks inside its own transaction. */
export const shippedIn = (run: SqlRun): number => Number(run("SELECT through FROM shipped")[0]?.["through"] ?? 0);
const note = (run: SqlRun, through: number): void => { run("INSERT INTO shipped (one, through) VALUES (1, ?) ON CONFLICT (one) DO UPDATE SET through = excluded.through", through); };

/** How far this store knows its lines are shipped outside the host. It can be behind the truth, which is outside, and never ahead of it. */
export const shippedThrough = transact("read shipped", shippedIn);
export const noteShipped = (through: number) => transact("note shipped", (run) => note(run, through));

/** The first line not known to be shipped, checked against the one before it, so a damaged line is never sent out. */
export const nextToShip = transact("next to ship", (run) => {
  const through = shippedIn(run), before = through > 0 ? oneLine(run, "WHERE seq = ?", through) : null;
  if (before instanceof ChainBroken) return before;
  const next = oneLine(run, "WHERE seq = ?", through + 1);
  return next === null || next instanceof ChainBroken || brokenAt([next], before?.hash ?? null) === null ? next : new ChainBroken({ seq: next.seq });
}).pipe(Effect.flatMap((next) => (next instanceof ChainBroken ? Effect.fail(next) : Effect.succeed(next))));

/** Takes back a run of shipped lines whose chain was checked: those this store lacks are added and the last is noted as
 *  shipped, in one transaction. It answers the first sequence where this store holds another line, and then changes nothing. */
export const takeBack = Effect.fnUntraced(function* (lines: readonly Line[]) {
  const done = yield* transact("take back", (run) => {
    const mine = lines.map((l) => oneLine(run, "WHERE seq = ?", l.seq));
    for (const [i, held] of mine.entries()) {
      if (held instanceof ChainBroken) return held;
      if (held !== null && held.hash !== lines[i]?.hash) return held.seq;
    }
    for (const [i, line] of lines.entries()) if (mine[i] === null) insert(run, line);
    const last = lines.at(-1);
    if (last) note(run, last.seq);
    return null;
  });
  return done instanceof ChainBroken ? yield* done : done;
});

/** Notes that a file is stored outside, and starts its days as unused again. */
export const noteFile = (name: string, now: number) => transact("note file", (run) => { run("INSERT INTO file (name, put) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET put = excluded.put", asText(name), now); });

/** Of these files, those the host holds and no line names yet. */
export const notNamedYet = (names: readonly string[]) => transact("read files", (run) => names.filter((n) => run("SELECT 1 FROM file WHERE name = ? AND named IS NULL", asText(n)).length > 0));

/** Takes back the note of a file no line names, last put at or before this time, so from here no line can name it. It answers
 *  whether it did, or that the host had no note of it. */
export const letGo = (name: string, before: number) => transact("let go of a file", (run) => {
  if (run("SELECT 1 FROM file WHERE name = ?", asText(name)).length === 0) return "unknown";
  return run("DELETE FROM file WHERE name = ? AND named IS NULL AND put <= ? RETURNING name", asText(name), before).length > 0 ? "gone" : "stays";
});

/** The timeline in this store. An empty store may start from these lines, as a restored host does; a store that holds a line refuses them. */
export const sqlTimeline = (from: readonly Line[] = [], limits: TimelineLimits = LIMITS) => Layer.effect(Timeline, Effect.gen(function* () {
  const store = yield* SqlStore;
  const inStore = Effect.provideService(SqlStore, store);
  const start = restoreFrom(from);
  if (start._tag !== "Restored") return yield* start._tag === "Gap" ? new ChainBroken({ seq: start.missing }) : start;
  const refused = yield* transact("open", (run) => {
    const newer = openTables(run);
    if (newer !== null) return `the tables are at version ${newer} and this code reads ${TABLES.length}`;
    // A store that holds a line already refuses these at the first sequence they share.
    for (const line of start.lines) insert(run, line);
    return null;
  }).pipe(inStore);
  if (refused !== null) return yield* new StoreFailed({ op: "open", cause: refused });
  return {
    append: Effect.fnUntraced(function* (judged, expected) {
      const clock = new Date(yield* Clock.currentTimeMillis).toISOString();
      const plan = yield* transact("append", (run) => append(run, judged, expected, clock, limits.envelopeBytes));
      return plan._tag === "Write" || plan._tag === "Already" ? plan.line : yield* plan;
    }, inStore),
    head: transact("head", lastLine).pipe(
      Effect.flatMap((last) => (last instanceof ChainBroken ? Effect.fail(last) : Effect.succeed(snapshotOf(last ? [last] : []).head))), inStore),
    read: (after) => pagesFrom(after).pipe(
      Stream.runFoldEffect((): Page => ({ lines: [], bytes: 0 }), (all, page) => {
        const size = all.bytes + page.bytes;
        return size > limits.readBytes ? Effect.fail(new OverLimit({ what: "read", bytes: size, limit: limits.readBytes })) : Effect.succeed({ lines: [...all.lines, ...page.lines], bytes: size });
      }),
      Effect.map((all) => all.lines), inStore),
  };
}));
