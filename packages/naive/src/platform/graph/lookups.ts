// The lookups of a business on its timeline: rows beside the lines, in the host's own database, that say which records
// hold a value, so `Records.find` reads no record that does not (docs/master/kernel/projections-and-reads/, EE-486).
// Design for the kernel, not wired: no host of a business builds it yet (not built).
//
// A lookup is worked out from the lines and can be deleted at any time. It knows the timeline to one line, `through`, and
// that number is saved in one transaction with the rows, so a stop costs a little work and never an answer. It folds
// shipped lines only, after they are appended and never inside the append: opening a part may wait for a key, and a fault
// here must not refuse an act. A row holds a keyed hash and never a value. Its state is worked out, not stored:
// `building` while it reads the records as they stood at the line it began at, `behind` when a line is shipped that it
// has not folded, and else ready. The steps carry the names of the TLA+ model field-lookup.
import { createHash } from "node:crypto";
import { Clock, Effect, Semaphore, Stream } from "effect";
import { asText, Cipher, fromText, type HostStopped, type KeyUnavailable, nodesOf, shippedIn, type SqlRun, SqlStore, StoreFailed, TimelineHost } from "../../core/effect/timeline-host.ts";
import type { DeclaredLookup } from "../../records/storage-needs.ts";
import { dateOf, fillPage, lookupOf, pageSize, textOf } from "../../store/lookup.ts";
import { type Cursor, type LookedUpType, LookupNotReady, LookupUndeclared, type RecordsError, type RecordsShape, RecordsUnavailable } from "../../store/records.ts";
import { parseNodeId } from "./machine.ts";
import { type Meaning, timelineReader } from "./records-timeline.ts";

/** What a lookup asks of the key store, which is not built. The names it gives are the keys the `Cipher` port marks under. */
export interface LookupKeys {
  /** Makes a key no lookup had before, and gives its name. */
  readonly make: Effect.Effect<string, StoreFailed>;
  /** Destroys every key made here but these. Once destroyed it is so for good, whatever the host is put back to. */
  readonly keepOnly: (names: readonly string[]) => Effect.Effect<void, StoreFailed>;
}
export interface LookupsShape {
  readonly find: RecordsShape["find"];
  /** Does the next step of keeping the lookups, and says in how many milliseconds to call it again, or null when nothing is
   *  left to do until a line is shipped. The host calls it from its alarm: after a line, on waking and after a release. */
  readonly keep: Effect.Effect<number | null, HostStopped | StoreFailed>;
  /** Whether no lookup holds a row about, or can still test for, a person this line or one before it erased. */
  readonly forgot: (line: number) => Effect.Effect<boolean, StoreFailed>;
}

/** The most records read, lines folded or rows deleted in one step, and the steps one `find` takes to catch up. */
const TURN = 500, TURNS = 4;
const DAY = 86_400_000, MINUTE = 60_000;

const VERSION = 1;
const TABLES = [
  // `says` is the declaration, or empty when the lookup is gone and only its rows are left. `built` is the last node the
  // build read, empty at its start and null when it is done. `erased` says that a person was erased since its key was made.
  "CREATE TABLE lookup (id INTEGER PRIMARY KEY, says TEXT NOT NULL, key TEXT NOT NULL, made INTEGER NOT NULL, built TEXT, through INTEGER NOT NULL, erased INTEGER NOT NULL)",
  // `since` is the line the lookup knew the timeline to when it wrote the row.
  "CREATE TABLE lookup_row (lookup INTEGER NOT NULL, hash TEXT NOT NULL, at INTEGER NOT NULL, node TEXT NOT NULL, since INTEGER NOT NULL, PRIMARY KEY (lookup, hash, at DESC, node, since)) WITHOUT ROWID",
  "CREATE INDEX lookup_row_node ON lookup_row (node)",
  "CREATE TABLE lookup_about (person TEXT NOT NULL, node TEXT NOT NULL, PRIMARY KEY (person, node)) WITHOUT ROWID",
];
/** Tables of another version are dropped, because every row can be worked out again. */
const openTables = (run: SqlRun): void => {
  run("CREATE TABLE IF NOT EXISTS lookup_version (one INTEGER PRIMARY KEY CHECK (one = 1), version INTEGER NOT NULL)");
  if (Number(run("SELECT version FROM lookup_version")[0]?.["version"] ?? 0) === VERSION) return;
  for (const table of ["lookup", "lookup_row", "lookup_about"]) run(`DROP TABLE IF EXISTS ${table}`);
  for (const text of TABLES) run(text);
  run("INSERT INTO lookup_version (one, version) VALUES (1, ?) ON CONFLICT (one) DO UPDATE SET version = excluded.version", VERSION);
};

interface Kept { readonly id: number; readonly says: string; readonly key: string; readonly made: number; readonly built: string | null; readonly through: number; readonly erased: boolean }
const keptIn = (run: SqlRun): readonly Kept[] => run("SELECT * FROM lookup ORDER BY id").map((r) => ({
  id: Number(r["id"]), says: String(r["says"]), key: String(r["key"]), made: Number(r["made"]), built: r["built"] === null ? null : String(r["built"]), through: Number(r["through"]), erased: r["erased"] !== 0,
}));
/** Whether a lookup is as it was when this step began. Another step that got there first has done the work. */
const unchanged = (run: SqlRun, l: Kept): boolean => run("SELECT 1 FROM lookup WHERE id = ? AND key = ? AND built IS ? AND through = ?", l.id, l.key, l.built, l.through).length > 0;

/** Where a record stands in one lookup: under a hash, or nowhere. `people` are the keys whose erasure takes it away. */
interface Place { readonly node: string; readonly hash: string | null; readonly at: number; readonly people: readonly string[] }
const put = (run: SqlRun, lookup: number, since: number, { node, hash, at, people }: Place): void => {
  const had = run("SELECT hash, at FROM lookup_row WHERE node = ? AND lookup = ?", node, lookup)[0];
  if (had && (had["hash"] !== hash || had["at"] !== at)) run("DELETE FROM lookup_row WHERE node = ? AND lookup = ?", node, lookup);
  if (hash !== null && (had?.["hash"] !== hash || had["at"] !== at)) run("INSERT INTO lookup_row (lookup, hash, at, node, since) VALUES (?, ?, ?, ?, ?)", lookup, hash, at, node, since);
  if (hash !== null) for (const person of people) run("INSERT OR IGNORE INTO lookup_about (person, node) VALUES (?, ?)", person, node);
  else if (run("SELECT 1 FROM lookup_row WHERE node = ? LIMIT 1", node).length === 0) for (const person of people) run("DELETE FROM lookup_about WHERE person = ? AND node = ?", person, node);
};

/** The places after a cursor, in the order of the answer, or null when the lookup does not know every shipped line. */
const answerIn = (run: SqlRun, l: Kept, type: string, hash: string, after: Cursor | undefined, most: number): readonly Cursor[] | null => {
  if (!unchanged(run, l) || l.through < shippedIn(run)) return null;
  // Two statements for a cursor, the rest of its date and then the dates before it, so each is one walk along the primary key.
  const same = after === undefined ? [] : run("SELECT at, node FROM lookup_row WHERE lookup = ? AND hash = ? AND at = ? AND node > ? ORDER BY node LIMIT ?", l.id, hash, after.at, asText(`${type}/${after.id}`), most);
  const older = after === undefined
    ? run("SELECT at, node FROM lookup_row WHERE lookup = ? AND hash = ? ORDER BY at DESC, node LIMIT ?", l.id, hash, most)
    : run("SELECT at, node FROM lookup_row WHERE lookup = ? AND hash = ? AND at < ? ORDER BY at DESC, node LIMIT ?", l.id, hash, after.at, most - same.length);
  return [...same, ...older].map((r) => ({ at: Number(r["at"]), id: fromText(String(r["node"])).slice(type.length + 1) }));
};

/** Why a lookup waits, and until when. */
interface Rest { readonly until: number; readonly why: RecordsError }
/** The step a set of lookups needs next. `gone` are keys that were destroyed, `tidy` says no key is left without a lookup,
 *  and a lookup in `rests` failed and is tried again at that time. Pure. */
type Step =
  | { readonly _tag: "Drop" | "Build"; readonly lookup: Kept }
  | { readonly _tag: "Declare" | "Replace"; readonly says: string }
  | { readonly _tag: "CatchUp"; readonly lookups: readonly Kept[] }
  | { readonly _tag: "Tidy" | "Sweep" }
  | { readonly _tag: "Wait"; readonly until: number | null };
const stepOf = (all: readonly Kept[], declared: ReadonlySet<string>, gone: ReadonlySet<string>, tidy: boolean, shipped: number, now: number, rests: ReadonlyMap<string, Rest>): Step => {
  const live = all.filter((l) => l.says !== "");
  const unwanted = live.find((l) => !declared.has(l.says) || gone.has(l.key));
  if (unwanted) return { _tag: "Drop", lookup: unwanted };
  if (!tidy) return { _tag: "Tidy" };
  if (live.length < all.length) return { _tag: "Sweep" };
  const waits = [...rests.values()].map((r) => r.until).filter((t) => t > now);
  for (const says of declared) {
    const [old, next] = live.filter((l) => l.says === says);
    if (!old) return { _tag: "Declare", says };
    // The model's Swap: the new lookup answers from here, or after a day neither does until the new one is built.
    if (next && ((next.built === null && next.through >= shipped) || now >= next.made + DAY)) return { _tag: "Drop", lookup: old };
    if (!next && old.erased && now >= old.made + DAY) return { _tag: "Replace", says };
    if (next || old.erased) waits.push((next ?? old).made + DAY);
  }
  const able = live.filter((l) => (rests.get(l.key)?.until ?? 0) <= now), building = able.find((l) => l.built !== null);
  if (building) return { _tag: "Build", lookup: building };
  const [first, ...rest] = able.filter((l) => l.through < shipped).toSorted((a, b) => a.through - b.through);
  if (first) return { _tag: "CatchUp", lookups: [first, ...rest.filter((l) => l.through === first.through)] };
  return { _tag: "Wait", until: waits.length === 0 ? null : Math.min(...waits) };
};

/** The lookups that these types declare, on the timeline this host keeps. */
export const hostLookups = Effect.fnUntraced(function* (types: readonly LookedUpType[], meaning: Meaning, keys: LookupKeys, turn = TURN): Effect.fn.Return<LookupsShape, StoreFailed, "kernel/TimelineHost" | "kernel/Cipher" | "kernel/SqlStore"> {
  const host = yield* TimelineHost, cipher = yield* Cipher, store = yield* SqlStore, reader = yield* timelineReader(meaning);
  const transact = <A>(op: string, body: (run: SqlRun) => A) => store.transact(body).pipe(Effect.mapError((cause) => new StoreFailed({ op: `lookup ${op}`, cause })));
  yield* transact("open", openTables);

  const saysOf = (type: LookedUpType, { by, newestBy, personal }: DeclaredLookup): string => JSON.stringify([type.id, by.toSorted(), newestBy ?? null, personal]);
  const declared = new Map(types.flatMap((type) => (type.needs?.lookups ?? []).map((lookup) => [saysOf(type, lookup), { type, lookup }] as const)));

  /** The keyed hash of a value: of its encrypted bytes, which are the same for the same value under the same key. */
  const mark = (key: string, text: string) => Effect.map(cipher.seal(key, Buffer.from(text), 0), (sealed) => createHash("sha256").update(sealed).digest().subarray(0, 16).toString("base64"));

  /** What stopped a lookup, as a reader of its records is told it. */
  const faultOf = (l: Kept, e: RecordsError | KeyUnavailable): RecordsError => {
    const { type, lookup } = declared.get(l.says)!;
    return e._tag === "KeyUnavailable" ? new RecordsUnavailable({ record_type: type.id, message: `the lookup of ${type.id} by ${lookup.by.join(" and ")} cannot be read: its key is ${e.why}`, cause: e }) : e;
  };

  /** Where records stand in each of these lookups of their type, as the timeline tells them to this line. */
  const placesOf = Effect.fnUntraced(function* (type: LookedUpType, lookups: readonly Kept[], ids: Iterable<string>, through: number) {
    const places = new Map<Kept, Place[]>(lookups.map((l) => [l, []]));
    for (const id of ids) {
      const told = yield* reader.one(type, id, through), node = asText(`${type.id}/${id}`);
      const people = [...told?.keys ?? []].filter((k) => meaning.erasedBy(k) !== null).map(asText);
      for (const [l, out] of places) {
        const { lookup } = declared.get(l.says)!, value = told?.record._tag === "Live" ? told.record.value : null, text = value && textOf(type.id, lookup, value);
        out.push({ node, people, hash: text === null ? null : yield* mark(l.key, text), at: value ? dateOf(lookup, value) : 0 });
      }
    }
    return places;
  });

  /** Reads the next records of the type as they stood at the line the lookup began at. */
  const build = Effect.fnUntraced(function* (l: Kept) {
    const { type } = declared.get(l.says)!;
    const nodes = yield* nodesOf(type.id, l.built ?? "", turn).pipe(Effect.provideService(SqlStore, store));
    const places = yield* placesOf(type, [l], new Set(nodes.flatMap((n) => parseNodeId(n)?.key ?? [])), l.through);
    yield* transact("build", (run) => {
      if (!unchanged(run, l)) return;
      for (const place of places.get(l) ?? []) put(run, l.id, l.through, place);
      run("UPDATE lookup SET built = ? WHERE id = ?", nodes.length < turn ? null : nodes.at(-1) ?? null, l.id);
    });
  });

  /** Folds the next shipped lines into lookups that all know the timeline to one line. A record that cannot be read stops the
   *  lookups of its type where they are, and no other. It answers what stopped which. */
  const catchUp = Effect.fnUntraced(function* (lookups: readonly Kept[]) {
    const from = lookups[0]?.through ?? 0, touched = new Map<string, Set<string>>(lookups.map((l) => [declared.get(l.says)!.type.id, new Set()])), erased = new Set<string>();
    let to = from;
    yield* host.show(from).pipe(Stream.take(turn), Stream.runForEach((line) => Effect.sync(() => {
      to = line.seq;
      if (line.outcome._tag !== "moved") return;
      for (const person of meaning.erases(line)) erased.add(person);
      for (const event of line.envelope.events) { const node = parseNodeId(event.node); if (node) touched.get(node.kind)?.add(node.key); }
    })));
    const stopped = new Map<Kept, RecordsError | KeyUnavailable>();
    for (const [id, records] of touched) {
      const mine = lookups.filter((l) => declared.get(l.says)?.type.id === id), { type } = declared.get(mine[0]!.says)!;
      yield* transact("read about people", (run) => {
        for (const person of erased) for (const r of run("SELECT node FROM lookup_about WHERE person = ? AND node > ? AND node < ?", asText(person), `${asText(id)}/`, `${asText(id)}0`)) records.add(fromText(String(r["node"])).slice(id.length + 1));
      });
      const places = yield* placesOf(type, mine, [...records].sort(), to).pipe(Effect.result);
      if (places._tag === "Failure") {
        for (const l of mine) stopped.set(l, places.failure);
        continue;
      }
      yield* transact("catch up", (run) => {
        for (const [l, all] of places.success) {
          if (!unchanged(run, l)) continue;
          for (const place of all) put(run, l.id, to, place);
          run("UPDATE lookup SET through = ?, erased = ? WHERE id = ?", to, l.erased || (erased.size > 0 && declared.get(l.says)!.lookup.personal) ? 1 : 0, l.id);
        }
      });
    }
    return stopped;
  });

  /** How many drops there were, counting the last life's as one, and how many of them the key store had been told of. */
  let drops = 1, tidied = 0;
  /** From here nothing answers from this lookup or folds into it. Its rows are deleted in later steps, and its key first. */
  const drop = (l: Kept) => transact("drop", (run) => { run("UPDATE lookup SET says = '', key = '' WHERE id = ? AND key = ?", l.id, l.key); drops++; });
  const sweep = transact("sweep", (run) => {
    for (const { id } of keptIn(run).filter((l) => l.says === "")) {
      const rows = run("SELECT node FROM lookup_row WHERE lookup = ? LIMIT ?", id, turn);
      for (const { node } of rows) run("DELETE FROM lookup_row WHERE node = ? AND lookup = ?", String(node), id);
      if (rows.length === turn) return;
      run("DELETE FROM lookup WHERE id = ?", id);
    }
    // A person is named here only beside a record that some lookup holds.
    run("DELETE FROM lookup_about WHERE NOT EXISTS (SELECT 1 FROM lookup_row WHERE lookup_row.node = lookup_about.node)");
  });
  const declare = Effect.fnUntraced(function* (says: string, now: number) {
    const key = yield* keys.make;
    yield* transact("declare", (run) => { run("INSERT INTO lookup (says, key, made, built, through, erased) VALUES (?, ?, ?, '', ?, 0)", says, key, now, shippedIn(run)); });
  });

  const oneAtATime = Semaphore.makeUnsafe(1), rests = new Map<string, Rest>();
  const rest = (l: Kept, now: number, why: RecordsError) => Effect.suspend(() => { rests.set(l.key, { until: now + MINUTE, why }); return Effect.logWarning(`a lookup waits a minute: ${why.message}`); });
  const keep = Effect.gen(function* () {
    const known = drops, now = yield* Clock.currentTimeMillis, shipped = yield* host.shipped, all = yield* transact("read", keptIn);
    const gone = new Set<string>();
    for (const l of all) if (l.says !== "") yield* mark(l.key, "").pipe(Effect.catchTag("KeyUnavailable", (e) => Effect.sync(() => { if (e.why === "destroyed") gone.add(l.key); })));
    const step = stepOf(all, new Set(declared.keys()), gone, tidied === drops, shipped, now, rests);
    switch (step._tag) {
      case "Drop": yield* drop(step.lookup); break;
      case "Tidy": yield* keys.keepOnly(all.flatMap((l) => (l.key === "" ? [] : [l.key]))); tidied = known; break;
      case "Sweep": yield* sweep; break;
      case "Declare": case "Replace": yield* declare(step.says, now); break;
      case "Build": yield* build(step.lookup).pipe(Effect.andThen(Effect.sync(() => { rests.delete(step.lookup.key); })),
        Effect.catchTag(["RecordUnreadable", "RecordsUnavailable", "KeyUnavailable"], (e) => rest(step.lookup, now, faultOf(step.lookup, e)))); break;
      case "CatchUp": for (const [l, why] of yield* catchUp(step.lookups).pipe(Effect.catchTag("ChainBroken", (e) => Effect.fail(new StoreFailed({ op: "lookup catch up", cause: e }))))) yield* rest(l, now, faultOf(l, why)); break;
      case "Wait": return step.until === null ? null : Math.max(0, step.until - now);
    }
    return 0;
  }).pipe(oneAtATime.withPermit);

  const find: RecordsShape["find"] = Effect.fnUntraced(function* (type, where, page = {}) {
    const lookup = lookupOf(type, where);
    if (lookup instanceof LookupUndeclared) return yield* lookup;
    const says = saysOf(type, lookup), text = textOf(type.id, lookup, where) ?? "", size = pageSize(page), told = reader.told(type, null);
    const notReady = (state: "building" | "behind", through: number, of: number) => new LookupNotReady({ record_type: type.id, by: lookup.by, state, through, of });
    for (let turns = 0; ; turns++) {
      const shipped = yield* told(host.shipped), all = yield* told(transact("read", keptIn)), mine = all.find((l) => l.says === says);
      if (mine === undefined) return yield* notReady("building", 0, shipped);
      // A record that cannot be read stops the build, and whoever asks is told which: waiting alone would not mend it.
      if (mine.built !== null) return yield* rests.get(mine.key)?.why ?? notReady("building", mine.through, shipped);
      // A destroyed key means the lookup was just dropped, or the host was put back to before it was: `keep` builds another.
      const unread = (e: RecordsError | KeyUnavailable) => (e._tag === "KeyUnavailable" && e.why === "destroyed" ? notReady("building", 0, shipped) : faultOf(mine, e));
      const hash = yield* mark(mine.key, text).pipe(Effect.mapError(unread));
      if (turns > TURNS || (turns === TURNS && mine.through < shipped)) return yield* notReady("behind", mine.through, shipped);
      if (mine.through < shipped) {
        // This one alone, so that no other lookup's key or declaration stands in the way.
        const why = (yield* told(catchUp([mine]))).get(mine);
        if (why) return yield* unread(why);
        continue;
      }
      const found = yield* told(transact("find", (run) => answerIn(run, mine, type.id, hash, page.after, size + 1)));
      if (found === null) continue;
      return yield* fillPage(found, size, Effect.fnUntraced(function* (id) {
        const record = (yield* reader.one(type, id, mine.through))?.record;
        if (record?._tag === "Erased") return null;
        if (record !== undefined && textOf(type.id, lookup, record.value) === text) return record;
        yield* told(drop(mine));
        yield* Effect.logError(`the lookup of ${type.id} by ${lookup.by.join(" and ")} was wrong about ${type.id}/${id}, so it is built again`);
        return yield* notReady("building", 0, shipped);
      }));
    }
  });

  return {
    find, keep,
    forgot: (line) => transact("read", keptIn).pipe(Effect.map((all) => tidied === drops && all.every((l) => l.through >= line && !l.erased))),
  };
});
