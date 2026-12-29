// Proves people's rights on Postgres by attacking them: real connections at the same moment, and plain SQL sent as
// naive_app, past all of our own code. The organization is Magnanimity, a fresh copy
// for each case so that no case sees another's. The people beside its owner and everything the records say are test
// data: no decision of Magnanimity's is written here.
//   node packages/naive/src/store/postgres/rights-test.ts [words of a case]
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { readFileSync } from "node:fs";
import { PgClient } from "@effect/sql-pg";
import { Cause, Deferred, Effect, Exit, Fiber, Layer, ManagedRuntime, Redacted, Schedule } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { emptyFiles } from "./erased-files.ts";
import { type Kept, type Read, Records, RecordsLive, type Session, type Value } from "./records.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { type Can, found, makeTables } from "./tables.ts";

type Row = Record<string, unknown>;
type Owner = SqlClient.SqlClient;
type App = Owner | "naive/BusinessRecords";
const DB = `naive_rights_${process.pid}`, OWNER = "naive_rights_owner";
const pg = await startPostgres();
const at = (role: "owner" | "naive_app") => Redacted.make(pg.url(role, DB));
const server = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")) }));
const admin = (q: string) => server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(q)));
// The tables belong to someone who is no superuser, as on a hosted Postgres.
await admin(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`);
await admin(`create database ${DB} owner ${OWNER}`);
const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: at("owner"), startupParameters: { role: OWNER } }), NodeFs));
await owner.runPromise(makeTables);
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: at("naive_app"), maxConnections: 20 }))));

/** The same database as its superuser, only to read its files. */
const disk = ManagedRuntime.make(PgClient.layer({ url: at("owner") }));

/** What came back, or the words of the refusal. */
const said = <A, E, R>(work: Effect.Effect<A, E, R>): Effect.Effect<A | string, never, R> => Effect.exit(work).pipe(Effect.map((x) => {
  if (Exit.isSuccess(x)) return x.value;
  const e = Cause.squash(x.cause) as { _tag?: string; rule?: string; message: string; reason?: { cause?: { message?: string } } };
  return e._tag === "Refused" ? `refused ${e.rule}: ${e.message}` : `error: ${e.reason?.cause?.message ?? e.message}`;
}));
const no = (x: unknown): boolean => typeof x === "string" && /^(refused|error)/.test(x);
const refusedBy = (rule: string, x: unknown): boolean => typeof x === "string" && x.startsWith(`refused ${rule}:`);

/** Signs plain SQL in with a key, the way the app does. */
const signIn = (key: string) => Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`select * from sign_in(${key})`;
});
/** Plain SQL sent as naive_app, in one transaction, signed in with a key or not at all. Gives the last statement's rows. */
const plain = (key: string | null, ...statements: readonly string[]) => said(Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  return yield* sql.withTransaction(Effect.gen(function* () {
    if (key) yield* signIn(key);
    let rows: readonly Row[] = [];
    for (const s of statements) rows = yield* sql.unsafe<Row>(s);
    return rows;
  }));
}));
const has = (x: unknown, field: string): boolean => typeof x === "object" && x !== null && field in x;
const count = (x: unknown): number => (Array.isArray(x) ? x.length : -1);
/** What the tables hold, read as their owner. */
// The suite's own microscope. `version` is forced, so even the owner obeys its policies, which is the point of the
// force. A look at what was kept marks itself as the engine for the length of its own transaction, exactly as the
// write path does. It asserts nothing: what each case checks is unchanged, and the attacks below still run as a
// stranger, as the app, or as a person who may not.
const truth = (q: string) => Effect.promise(() => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) =>
  sql.withTransaction(Effect.flatMap(sql.unsafe("select set_config('naive.engine', 'yes', true)"), () => sql.unsafe<Row>(q)))))) as Effect.Effect<readonly Row[]>;
const tell = (q: string) => said(Effect.tryPromise({ try: () => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<Row>(q))), catch: (e) => e as Error }));

/** Starts `later` while `first` is done but not yet committed, then commits. */
const during = <A, B>(first: { readonly by: "owner" | "app"; readonly work: Effect.Effect<A, unknown, App> }, later: Effect.Effect<B, never, App>) => Effect.gen(function* () {
  const done = yield* Deferred.make<void>(), go = yield* Deferred.make<void>();
  const held = Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    return yield* sql.withTransaction(first.work.pipe(Effect.tap(() => Deferred.succeed(done, undefined)), Effect.tap(() => Deferred.await(go))));
  });
  const a = first.by === "owner" ? owner.runFork(said(held as Effect.Effect<A, unknown, Owner>)) : yield* Effect.forkChild(said(held));
  yield* Deferred.await(done).pipe(Effect.timeout("10 seconds"));
  const b = yield* Effect.forkChild(later);
  yield* Effect.sleep("150 millis");
  yield* Deferred.succeed(go, undefined);
  return { first: yield* Fiber.join(a), later: yield* Fiber.join(b) };
});
const owns = (q: string) => ({ by: "owner" as const, work: Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<Row>(q)) });

const icp = (who: string): Value => ({ updated: "2026-12-24", id: "test-customer", who: `Test customer: ${who}`, primary: true, jobs: ["A test job"] });
const rival = (offering: string): Value => ({ id: "rival", name: "Test rival", kind: "competitor", offering: `Test offering: ${offering}` });
const RIGHTS: Readonly<Record<string, Readonly<Record<string, readonly Can[]>>>> = {
  owner: { "*": ["read", "write", "approve"] }, lead: { "*": ["read", "write", "approve"] }, strategist: { "*": ["read", "write"] },
  investor: { competitor: ["read"] }, analyst: { competitor: ["read", "write"] }, reviewer: { competitor: ["read", "approve"] }, intake: { icp: ["write"] },
};
let made = 0;
/** A copy of Magnanimity for one case. `who` maps a name to a role; keys are `<business>-<name>` and `<business>-<name>-ai`. */
const business = (who: Readonly<Record<string, string>>, o: { readonly gated?: readonly string[]; readonly called?: string } = {}) => Effect.gen(function* () {
  // No letter that a draft's id can hold: `b63` would now and then be found inside one, and the two walks' questions would not match.
  const b = `shop${++made}`;
  yield* Effect.promise(() => owner.runPromise(found({ business: { id: b, name: o.called ?? "Magnanimity" }, rights: RIGHTS, gated: o.gated ?? ["icp"],
    people: Object.entries(who).map(([name, role]) => ({ id: `${b}-${name}`, name: `Test person ${name}`, role, key: `${b}-${name}`, aiKey: `${b}-${name}-ai` })) })));
  const r = yield* Records;
  const session = (key: string) => r.connect(`${b}-${key}`);
  const change = (key: string, type: string, id: string, base: number, value: Value, reads: readonly Read[] | "as before" = []) => said(Effect.flatMap(session(key), (s: Session) => r.change(s, { type, id, base, value, reads })));
  const decide = (key: string, draft: string, yes = true) => said(Effect.flatMap(session(key), (s) => r.decide(s, draft, yes)));
  const list = (key: string, type: string) => said(Effect.flatMap(session(key), (s) => r.list(s, type)));
  const waits = (x: unknown): string => (x as { waits?: string }).waits ?? `not a draft: ${JSON.stringify(x)}`;
  return { b, r, session, change, decide, list, waits, key: (name: string) => `${b}-${name}`,
    end: (name: string) => `update member set until = now() where business = '${b}' and person = '${b}-${name}' and until is null` };
});

const cases: (readonly [string, Effect.Effect<true | string, unknown, App>])[] = [];
/** One claim. It holds when every fact named in it is true; the ones that are not are what the failure prints. */
const holds = (claim: string, work: Effect.Effect<Readonly<Record<string, boolean | string>>, unknown, App>) => cases.push([claim, work.pipe(Effect.map((facts) => {
  const wrong = Object.entries(facts).filter(([, ok]) => ok !== true);
  return wrong.length === 0 || wrong.map(([f, ok]) => `not true: ${f}${typeof ok === "string" ? ` (${ok.slice(0, 700)})` : ""}`).join("; ");
}))]);
const is = (ok: boolean, got: unknown): boolean | string => ok || JSON.stringify(got) || "nothing";

// Who is asking
holds("plain SQL that calls itself the owner, with no key, is nobody", Effect.gen(function* () {
  const x = yield* business({ ada: "owner" });
  yield* x.change("ada", "icp", "a", 0, icp("one"));
  const asAda = ["business", "person", "via"].map((k) => `select set_config('naive.${k}', '${{ business: x.b, person: `${x.b}-ada`, via: "" }[k]}', true)`);
  const seen = yield* plain(null, ...asAda, "select id from version");
  return { "it reads nothing": is(count(seen) < 1, seen) };
}));
holds("an AI signed in with its own key cannot turn into its person", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist" });
  const d = x.waits(yield* x.change("ben-ai", "icp", "a", 0, icp("one")));
  const got = yield* plain(x.key("ada-ai"), "select set_config('naive.via', '', true)", `update draft set verdict = 'yes', decided_by = '${x.b}-ada' where draft = '${d}'`, "select me() as me, through() as via");
  const left = yield* truth(`select verdict from draft where draft = '${d}'`);
  return { "the draft still waits": is(left[0]?.verdict === null, { got, left }) };
}));
holds("a record that names another business is refused, and one that names none gets the business it is written to", Effect.gen(function* () {
  const x = yield* business({ ada: "owner" }, { gated: [] }), y = yield* business({ bea: "owner" });
  const wrong = yield* x.change("ada", "icp", "a", 0, { venture: y.b, ...icp("one") }), filled = yield* x.change("ada", "validation-problem", "problem", 0, { statement: "Test statement", segment: "Test segment", evidence: [] });
  const kept = yield* truth(`select id, value->>'venture' as names from version where business in ('${x.b}', '${y.b}')`);
  return { "it is refused": is(refusedBy("another-business", wrong), wrong), "the other is kept under its own business": is(!no(filled) && count(kept) === 1 && kept[0]?.names === x.b, { filled, kept }) };
}));
holds("tables of a caller's own making do not give rights", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", cam: "investor" });
  yield* x.change("ada", "icp", "a", 0, icp("one"));
  const seen = yield* plain(x.key("cam"), "create temp table member (business text, person text, role text, until timestamptz) on commit drop", "create temp table role_right (business text, role text, type text, can text) on commit drop",
    `insert into pg_temp.member values ('${x.b}', '${x.b}-cam', 'x', null)`, `insert into pg_temp.role_right values ('${x.b}', 'x', '*', 'read')`, "grant all on pg_temp.member, pg_temp.role_right to public", "select id from public.version where type = 'icp'");
  return { "Cam reads no customer": is(count(seen) === 0, seen) };
}));
holds("a key stops working when it runs out, and when its person leaves", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist", cam: "investor" });
  const before = yield* said(x.session("ben"));
  yield* tell(x.end("ben"));
  const out = yield* tell(`update access set until = now() where person = '${x.b}-cam'`);
  return { "Ben's worked": !no(before), "Ben's is refused after leaving": is(refusedBy("no-access", yield* said(x.session("ben"))), yield* said(x.session("ben"))), "so is his AI's": no(yield* said(x.session("ben-ai"))),
    "a key can run out": is(!no(out), out), "Cam's is refused": is(no(yield* said(x.session("cam"))), "it still works"),
    "every key has an end": is(((yield* tell(`select 1 from access where business = '${x.b}' and until is null`)) as unknown as Row[]).length === 0, "a key without one") };
}));
holds("someone who left sees nothing of theirs or anyone's, even over a connection still open", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist" });
  const ben = yield* x.session("ben");
  yield* x.change("ben", "competitor", "rival", 0, rival("one"));
  yield* said(x.r.file(ben, { title: "Brief", reader: "Ada", body: "Test rival", reads: [{ type: "competitor", id: "rival", n: 1 }] }));
  const seen: Record<string, boolean | string> = {};
  const done = yield* during({ by: "app", work: Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    yield* signIn(x.key("ben"));
    yield* sql`select 1`;
    yield* Effect.promise(() => owner.runPromise(Effect.flatMap(SqlClient.SqlClient, (o) => o.unsafe(x.end("ben")))));
    for (const t of ["version", "document", "task_done", "role_right", "gated", "business"]) { const rows = yield* sql.unsafe<Row>(`select * from (select 1 from ${t}) x`); seen[`no row of ${t}`] = is(rows.length === 0, rows.length); }
  }) }, Effect.succeed(0));
  return { ...seen, "the reads ran": is(!no(done.first), done.first), "and a call is refused": no(yield* said(x.r.list(ben, "competitor"))) };
}));

// Approving
holds("an AI has no way to approve", Effect.gen(function* () {
  const x = yield* business({ ada: "owner" });
  const d = x.waits(yield* x.change("ada-ai", "icp", "a", 0, icp("one"))), ai = x.key("ada-ai"), b = x.b;
  const tries: Record<string, unknown> = {
    "the call": yield* x.decide("ada-ai", d),
    "a plain yes": yield* plain(ai, `update draft set verdict = 'yes', decided_by = '${b}-ada', decided_at = now() where draft = '${d}' returning draft`),
    "its own approved version": yield* plain(ai, `insert into version (business, type, id, n, value, person, via, approved, alone) values ('${b}', 'icp', 'a', 1, '{}', '${b}-ada', 'their AI', true, true)`),
    "one that says nobody spoke for Ada": yield* plain(ai, `insert into version (business, type, id, n, value, person, via, approved, alone) values ('${b}', 'icp', 'a', 1, '{}', '${b}-ada', null, true, true)`),
    "a rights row": yield* plain(ai, `insert into role_right values ('${b}', 'owner', 'x', 'approve')`),
    "a key of its own": yield* plain(ai, `insert into access (token_sha256, business, person) values ('x', '${b}', '${b}-ada')`),
    "ungating the type": yield* plain(ai, `delete from gated where business = '${b}'`),
    "becoming the owner": yield* plain(ai, `set role ${OWNER}`),
  };
  const left = yield* truth(`select (select count(*)::int from version where business = '${b}') as versions, (select verdict from draft where draft = '${d}') as verdict`);
  return { ...Object.fromEntries(Object.entries(tries).map(([k, v]) => [`refused: ${k}`, is(no(v) || count(v) === 0, v)])), "nothing was approved": is(left[0]?.versions === 0 && left[0]?.verdict === null, left) };
}));
holds("a connection named by an empty word is not taken for a person", Effect.gen(function* () {
  const x = yield* business({ ada: "owner" });
  const got = yield* tell(`insert into access (token_sha256, business, person, via) values ('${x.b}-blank', '${x.b}', '${x.b}-ada', '')`);
  return { "the tables refuse it": is(no(got), "it was kept") };
}));
holds("a yes and its version happen together, or neither does", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist" });
  const d = x.waits(yield* x.change("ben", "icp", "a", 0, icp("one")));
  yield* plain(x.key("ada"), `update draft set verdict = 'yes', decided_by = '${x.b}-ada', decided_at = '2001-01-01' where draft = '${d}'`);
  const left = yield* truth(`select (select count(*)::int from version where business = '${x.b}') as versions, (select verdict from draft where draft = '${d}') as verdict`);
  return { "no yes without a version": is((left[0]?.verdict === "yes") === (left[0]?.versions === 1), left) };
}));
holds("nobody approves their own work while somebody else may, and the record never hides that they did alone", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", bea: "lead" });
  const d = x.waits(yield* x.change("ada", "icp", "a", 0, icp("one")));
  const own = yield* x.decide("ada", d);
  const direct = yield* plain(x.key("ada"), `insert into version (business, type, id, n, value, person, approved, alone) values ('${x.b}', 'icp', 'b', 1, '{}', '${x.b}-ada', true, true)`);
  const bea = yield* x.decide("bea", d);
  const y = yield* business({ ada: "owner" });
  const alone = yield* y.change("ada", "icp", "a", 0, icp("one")), lie = yield* plain(y.key("ada"), `insert into version (business, type, id, n, value, person, approved, alone) values ('${y.b}', 'icp', 'b', 1, '{}', '${y.b}-ada', true, false)`);
  const says = yield* truth(`select alone from version where business = '${y.b}' and id = 'a'`);
  return { "Ada is refused": is(refusedBy("own-work", own), own), "and by plain SQL": is(no(direct), direct), "Bea may": is(!no(bea), bea), "with nobody else, Ada may": is(has(alone, "saved"), alone), "and it says so": is(says[0]?.alone === true, says), "it cannot say otherwise": is(no(lie), "it was kept") };
}));
holds("two people approving at once make one version, and the second is told", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", bea: "lead", ben: "strategist" });
  const out: unknown[] = [];
  for (let i = 0; i < 20; i++) {
    const d = x.waits(yield* x.change("ben", "icp", `a${i}`, 0, icp("one")));
    out.push((yield* Effect.all([x.decide("ada", d), x.decide("bea", d)], { concurrency: 2 })));
  }
  const kept = yield* truth(`select count(*)::int as n from version where business = '${x.b}'`);
  const odd = out.filter((o) => { const [p, q] = o as unknown[]; return !((!no(p) && refusedBy("decided", q)) || (!no(q) && refusedBy("decided", p))); });
  return { "20 drafts, 20 versions": is(kept[0]?.n === 20, kept), "one yes and one plain refusal each": is(odd.length === 0, odd[0]) };
}));
holds("two people writing from the same version: one is saved, the other is told it moved", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist" });
  const odd: unknown[] = [];
  for (let i = 0; i < 20; i++) {
    const two = yield* Effect.all([x.change("ada", "competitor", `c${i}`, 0, { ...rival("one"), id: `c${i}` }), x.change("ben", "competitor", `c${i}`, 0, { ...rival("two"), id: `c${i}` })], { concurrency: 2 });
    if (!(two.filter((t) => !no(t)).length === 1 && two.some((t) => refusedBy("moved", t)))) odd.push(two);
    const drafts = yield* Effect.all([x.change("ben", "icp", `i${i}`, 0, icp("one")), x.change("ben-ai", "icp", `i${i}`, 0, icp("two"))], { concurrency: 2 });
    if (!(drafts.filter((t) => !no(t)).length === 1 && drafts.some((t) => refusedBy("draft-open", t)))) odd.push(drafts);
  }
  return { "20 of 20, for records and for drafts": is(odd.length === 0, odd[0]) };
}));

// Rights that change
holds("a right lost while a draft waits is lost", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", bea: "lead", ben: "strategist" });
  const d = x.waits(yield* x.change("ben", "icp", "a", 0, icp("one"))), bea = yield* x.session("bea");
  yield* tell(x.end("bea"));
  const late = yield* said(x.r.decide(bea, d, true)), ada = yield* x.decide("ada", d);
  return { "Bea is refused": is(no(late), late), "Ada still may": is(!no(ada), ada) };
}));
for (const [what, take] of [["leaving", (b: string) => `update member set until = now() where business = '${b}' and person = '${b}-bea'`], ["the role losing the right", (b: string) => `delete from role_right where business = '${b}' and role = 'lead' and can = 'approve'`]] as const) {
  holds(`a right taken in the same moment as the approval is taken: ${what}`, Effect.gen(function* () {
    const x = yield* business({ ada: "owner", bea: "lead", ben: "strategist" });
    const d = x.waits(yield* x.change("ben", "icp", "a", 0, icp("one"))), bea = yield* x.session("bea");
    const got = yield* during(owns(take(x.b)), said(x.r.decide(bea, d, true)));
    const left = yield* truth(`select verdict from draft where draft = '${d}'`);
    return { "it was taken": is(!no(got.first), got.first), "Bea is refused": is(no(got.later), got.later), "nothing was approved": is(left[0]?.verdict === null, left) };
  }));
  holds(`an approval already under way finishes first: ${what}`, Effect.gen(function* () {
    const x = yield* business({ ada: "owner", bea: "lead", ben: "strategist" });
    const d = x.waits(yield* x.change("ben", "icp", "a", 0, icp("one"))), bea = yield* x.session("bea");
    let ended = 0;
    const got = yield* during({ by: "app", work: x.r.as(bea, x.r.decide(bea, d, true).pipe(Effect.tap(() => Effect.sync(() => { ended = Date.now(); })))) }, Effect.gen(function* () { const t = yield* tell(take(x.b)); return { t, waited: Date.now() - ended }; }));
    return { "it is approved": is(!no(got.first), got.first), "the right goes after it": is(!no(got.later.t) && got.later.waited >= 140, got.later) };
  }));
}
holds("a second approver named in the same moment stops the first from approving alone", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist" });
  const got = yield* during(owns(`insert into member (business, person, role) values ('${x.b}', '${x.b}-ben', 'lead')`), x.change("ada", "icp", "a", 0, icp("one")));
  return { "Ada's own work waits for Ben": is(has(got.later, "waits"), got.later) };
}));
holds("the only person who may approve cannot leave until somebody else may", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist" });
  const d = x.waits(yield* x.change("ben", "icp", "a", 0, icp("one"))), b = x.b;
  const leave = yield* tell(x.end("ada")), later = yield* tell(`update member set until = now() + interval '1 day' where business = '${b}' and person = '${b}-ada'`);
  const strip = yield* tell(`delete from role_right where business = '${b}' and role = 'owner'`), gone = yield* tell(`delete from member where business = '${b}' and person = '${b}-ada'`);
  yield* tell(`insert into member (business, person, role) values ('${b}', '${b}-ben', 'lead')`);
  const after = yield* tell(x.end("ada"));
  return { "leaving is refused": is(no(leave), "Ada left"), "so is leaving tomorrow": is(no(later), "Ada leaves tomorrow"), "so is an emptied role": is(no(strip), "the role lost its rights"), "so is taking Ada out": is(no(gone), "Ada was taken out"),
    "once Ben may, Ada can go": is(!no(after), after), "and Ben's own draft can go on": is(!no(yield* x.decide("ben", d)), yield* x.decide("ben", d)) };
}));
holds("two approvers leaving in the same moment cannot both go", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", bea: "lead" });
  const got = yield* during(owns(x.end("bea")), tell(x.end("ada")));
  return { "one goes": is(!no(got.first), got.first), "the other is refused": is(no(got.later), "both left") };
}));
holds("a key ended in the same moment as an approval is ended", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist" });
  const d = x.waits(yield* x.change("ben", "icp", "a", 0, icp("one")));
  let late: unknown = "it never ran";
  // Ada is signed in already when the key ends.
  yield* said(Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    yield* sql.withTransaction(Effect.gen(function* () {
      yield* signIn(x.key("ada"));
      yield* tell(`update access set until = now() where person = '${x.b}-ada' and via is null`);
      late = yield* said(sql.unsafe(`select decide('${d}', true, null)`));
    }));
  }));
  return { "refused": is(no(late), late), "nothing was approved": is((yield* truth(`select verdict from draft where draft = '${d}'`))[0]?.verdict === null, "it was") };
}));
holds("a transaction that froze its view of the tables cannot use a right taken since", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", bea: "lead", ben: "strategist" });
  const d = x.waits(yield* x.change("ben", "icp", "a", 0, icp("one")));
  const late: unknown[] = [];
  for (const level of ["repeatable read", "serializable"]) {
    yield* said(Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      yield* sql.withTransaction(Effect.gen(function* () {
        yield* sql.unsafe(`set transaction isolation level ${level}`);
        yield* signIn(x.key("bea"));
        yield* tell(`update member set until = now() where business = '${x.b}' and person = '${x.b}-bea'`);
        late.push(yield* said(sql.unsafe(`select decide('${d}', true, null)`)));
      }));
    }));
    yield* tell(`update member set until = null where business = '${x.b}' and person = '${x.b}-bea'`);
  }
  return { "both are refused": is(late.length === 2 && late.every(no), late), "nothing was approved": is((yield* truth(`select verdict from draft where draft = '${d}'`))[0]?.verdict === null, "it was") };
}));
holds("a sign-in is worth nothing outside its own transaction", Effect.gen(function* () {
  const x = yield* business({ ada: "owner" });
  const got = (yield* plain(x.key("ada"), "select current_setting('naive.who') as who, current_setting('naive.seal') as seal, me() as me")) as Row[];
  const copied = yield* plain(null, `select set_config('naive.who', '${got[0]?.who}', true), set_config('naive.seal', '${got[0]?.seal}', true)`, "select me() as me");
  const after = yield* Effect.all(Array.from({ length: 20 }, () => plain(null, "select me() as me")), { concurrency: 20 });
  return { "it works inside": is(got[0]?.me === `${x.b}-ada`, got), "not copied": is(Array.isArray(copied) && copied[0]?.me === null, copied), "no connection remembers one": is(after.every((a) => Array.isArray(a) && a[0]?.me === null), after) };
}));
holds("a business changes hands in one step", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist", dee: "investor" }), b = x.b;
  const d = x.waits(yield* x.change("ada-ai", "icp", "a", 0, icp("one"))), ada = yield* x.session("ada"), ai = yield* x.session("ada-ai");
  const hand = yield* tell(`do $$ begin update member set until = now() where business = '${b}' and person in ('${b}-ada', '${b}-dee'); insert into member (business, person, role) values ('${b}', '${b}-dee', 'owner'); end $$`);
  return { "it goes through": is(!no(hand), hand), "Ada approves nothing": no(yield* said(x.r.decide(ada, d, true))), "Ada reads nothing": is(no(yield* said(x.r.list(ada, "icp"))), "Ada reads"), "nor does the AI Ada used": is(no(yield* said(x.r.list(ai, "icp"))), "it reads"),
    "Dee approves what waited": is(!no(yield* x.decide("dee", d)), "refused") };
}));

// More than one business, more than one role
holds("two people in the same two businesses keep them apart", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "investor" }), y = yield* business({}, { called: "A second test organization" });
  for (const [name, role] of [["ada", "investor"], ["ben", "owner"]]) yield* tell(`do $$ begin insert into member (business, person, role) values ('${y.b}', '${x.b}-${name}', '${role}'); insert into access (token_sha256, business, person) values (encode(sha256('${y.b}-${name}'), 'hex'), '${y.b}', '${x.b}-${name}'); end $$`);
  yield* x.change("ada", "icp", "a", 0, icp("first")); yield* y.change("ben", "icp", "a", 0, icp("second"));
  const adas = yield* x.list("ada", "icp"), bens = yield* y.list("ben", "icp");
  const across = yield* plain(x.key("ada"), `insert into answer (business, task, type, id, n, answer, person) values ('${y.b}', 't', 'icp', 'a', 1, 'yes', '${x.b}-ada')`);
  const all = yield* plain(x.key("ada"), "select distinct business from version"), other = yield* plain(x.key("ada"), `select 1 from business where id = '${y.b}'`);
  return { "Ada's holds the first": is(JSON.stringify(adas).includes("first") && count(adas) === 1, adas), "Ben's holds the second": is(JSON.stringify(bens).includes("second") && count(bens) === 1, bens),
    "Ada owns only one": is(no(yield* y.list("ada", "icp")), "Ada reads the other"), "Ben owns only one": is(no(yield* x.list("ben", "icp")), "Ben reads the other"),
    "nothing crosses": is(no(across), across), "nor does a read": is(count(all) === 1 && count(other) === 0, { all, other }) };
}));
holds("a person with several roles may do what any of them may, until that one ends", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", cam: "investor" });
  yield* x.change("ada", "icp", "a", 0, icp("one"));
  const before = yield* x.list("cam", "icp");
  yield* tell(`insert into member (business, person, role) values ('${x.b}', '${x.b}-cam', 'strategist')`);
  const both = yield* x.list("cam", "icp");
  yield* tell(`update member set until = now() where business = '${x.b}' and person = '${x.b}-cam' and role = 'strategist'`);
  return { "an investor may not": no(before), "a strategist too may": is(count(both) === 1, both), "after that ends, not": no(yield* x.list("cam", "icp")), "but still what an investor may": is(!no(yield* x.list("cam", "competitor")), "refused") };
}));

holds("what a run spent is added by those who may carry the run on, read by those who see it, and never changed", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist", cam: "investor" }), y = yield* business({ ada: "owner" }), b = x.b;
  yield* plain(x.key("ben"), `insert into run (business, name, version, reads, person) values ('${b}', 'p', '1', '{icp}', '${b}-ben')`);
  const run = String((yield* truth(`select run::text as run from run where business = '${b}'`))[0]?.["run"]);
  const spend = (at: string, n: number, more = "") => `insert into cost_entry (business, run, step, attempt, process, engine, model, tokens_in, tokens_out${more && ", at"}) values ('${at}', '${run}', 's', ${n}, 'p', 'model', 'm', 5, 1${more})`;
  const ben = yield* plain(x.key("ben"), spend(b, 1)), again = yield* plain(x.key("ben"), spend(b, 1)), dated = yield* plain(x.key("ben"), spend(b, 2, ", '2001-01-01'"));
  const cam = yield* plain(x.key("cam"), spend(b, 3)), other = yield* plain(y.key("ada"), spend(y.b, 4)), across = yield* plain(y.key("ada"), spend(b, 5));
  const lost = (n: number, inside: string, mark: string) => plain(x.key("ben"), `insert into cost_entry (business, run, step, attempt, process, engine, model, tokens_in, tokens_out, estimate) values ('${b}', '${run}', 'lost', ${n}, 'p', 'model', 'm', ${inside}, null, ${mark})`);
  const unanswered = yield* lost(1, "null", "false"), half = yield* lost(2, "5", "false"), guessed = yield* lost(3, "null", "true");
  const less = yield* plain(x.key("ben"), "update cost_entry set tokens_in = 0"), gone = yield* plain(x.key("ben"), "delete from cost_entry");
  const reads = (key: string) => plain(key, "select tokens_in from cost_entry"), bens = yield* reads(x.key("ben")), cams = yield* reads(x.key("cam")), theirs = yield* reads(y.key("ada"));
  yield* tell(`update run set closed = clock_timestamp() where run = '${run}'`);
  const late = yield* plain(x.key("ben"), spend(b, 6)), kept = yield* truth(`select count(*)::int as n from cost_entry where run = '${run}'`);
  return {
    "Ben may": is(!no(ben), ben), "one attempt twice, not": no(again), "nor dated by hand": no(dated), "an investor may not": no(cam), "another business may not, in its name or in ours": is(no(other) && no(across), { other, across }),
    "nobody lowers it": no(less), "or deletes it": no(gone), "an answer that never came is kept with no tokens": is(!no(unanswered), unanswered), "but not with half a count": no(half), "nor as an estimate of nothing": no(guessed),
    "Ben reads both": is(count(bens) === 2, bens), "an investor sees none": is(count(cams) === 0, cams), "nor does another business": is(count(theirs) === 0, theirs),
    "a closed run takes no more": no(late), "two were kept": is(kept[0]?.["n"] === 2, kept),
  };
}));

// What must not be learned
/** Everything Cam can ask, by our calls and by plain SQL, in words that do not hold the business's own name. */
const everythingCamLearns = (secret: boolean) => Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist", cam: "investor" }), b = x.b;
  if (secret) {
    yield* x.change("ada", "icp", "a", 0, icp("a customer nobody told Cam about"));
    x.waits(yield* x.change("ben", "icp", "b", 0, icp("another")));
    yield* x.decide("ada", x.waits(yield* x.change("ben", "icp", "c", 0, icp("a third"))));
  }
  yield* x.change("ben", "competitor", "rival", 0, rival("one"), secret ? [{ type: "icp", id: "a", n: 1 }] : []);
  if (secret) {
    yield* x.change("ada", "icp", "a", 1, icp("changed since"));
    yield* plain(x.key("ben"), `insert into answer (business, task, type, id, n, answer, person) values ('${b}', 't', 'icp', 'a', 1, 'yes', '${b}-ben')`, `insert into task_done (business, task, inputs, person) values ('${b}', 't', 'x', '${b}-ben')`);
    yield* said(Effect.flatMap(x.session("ada"), (s) => x.r.file(s, { title: "Customers", reader: "Ada", body: "secret", reads: [{ type: "icp", id: "a", n: 1 }] })));
    yield* said(Effect.flatMap(x.session("ada"), (s) => x.r.file(s, { title: "Board notes", reader: "Ada", body: "secret", reads: [] })));
  }
  // A change to what Cam may read, waiting, that names what Cam may not.
  yield* tell(`insert into gated values ('${b}', 'competitor')`);
  const d = x.waits(yield* x.change("ben", "competitor", "rival", 1, rival("two"), secret ? [{ type: "icp", id: "a", n: 1 }] : []));
  const cam = yield* x.session("cam"), k = x.key("cam"), learned: Record<string, unknown> = {};
  for (const t of ["business", "person", "member", "role_right", "gated", "access", "version", "rests_on", "draft", "answer", "task_done", "document"]) learned[`rows of ${t}`] = yield* plain(k, `select count(*)::int from ${t}`);
  learned["whole versions"] = yield* plain(k, "select * from version"); learned["whole drafts"] = yield* plain(k, "select * from draft");
  learned.names = yield* plain(k, "select name from person order by 1");
  for (const f of ["newest('icp', 'a')", "newest_is_approved('icp', 'a')", "needs_approval('icp', 'a')", "someone_else_approves('icp')", `person_can('${b}-ada', 'read', 'icp')`, `draft_allows('${d}', 'icp', 'a', '{}', 1)`]) learned[f.replaceAll(b, "").replaceAll(d, "")] = yield* plain(k, `select ${f} as x`);
  for (const f of ["shaken('icp', 'a')", "shaken('competitor', 'rival')", `draft_reads('${d}')`]) learned[f.replaceAll(d, "")] = yield* plain(k, `select * from ${f}`);
  for (const id of ["a", "b"]) {
    learned[`a version over ${id}`] = yield* plain(k, `insert into version (business, type, id, n, value, person, approved) values ('${b}', 'icp', '${id}', 1, '{}', '${b}-cam', false) on conflict do nothing`);
    learned[`a link to ${id}`] = yield* plain(k, `insert into rests_on values ('${b}', 'competitor', 'rival', 1, 'icp', '${id}', 1)`);
    learned[`a draft over ${id}`] = yield* plain(k, `insert into draft (business, type, id, base, value, reads, person) values ('${b}', 'icp', '${id}', 0, '{}', '[]', '${b}-cam')`);
    learned[`an answer about ${id}`] = yield* plain(k, `insert into answer (business, task, type, id, n, answer, person) values ('${b}', 't', 'icp', '${id}', 1, 'x', '${b}-cam')`);
    learned[`a document from ${id}`] = yield* plain(k, `insert into document (business, title, reader, body, sha256, reads, person) values ('${b}', 't', 'r', 'b', encode(sha256('b'), 'hex'), '[{"type":"icp","id":"${id}","n":1}]', '${b}-cam')`);
    learned[`file from ${id}`] = yield* said(x.r.file(cam, { title: "t", reader: "r", body: "b", reads: [{ type: "icp", id, n: 1 }] }));
    learned[`history of ${id}`] = yield* said(x.r.history(cam, "icp", id));
    learned[`change ${id}`] = yield* said(x.r.change(cam, { type: "icp", id, base: 0, value: icp("x"), reads: [] }));
  }
  learned["an error that quotes a value"] = yield* plain(k, "select (value ->> 'who')::int from version where type = 'icp'");
  learned["columns behind the rows"] = yield* plain(k, "select max(ctid::text) as c from version");
  learned["planner statistics"] = yield* plain(k, "select most_common_vals::text from pg_stats where tablename in ('version', 'draft')");
  learned.list = yield* said(x.r.list(cam, "icp")); learned.competitors = yield* said(x.r.list(cam, "competitor")); learned.waiting = yield* said(x.r.waiting(cam));
  learned["a done step"] = yield* plain(k, `insert into task_done (business, task, inputs, person) values ('${b}', 't', 'x', '${b}-cam')`);
  const plainly = (v: unknown) => String(JSON.stringify(v)).replaceAll(b, "B").replaceAll(d, "D").replace(/\d{4}-\d\d-\d\d[T ][\d:.]+(Z|\+00)?/g, "WHEN").replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "ID");
  return Object.fromEntries(Object.entries(learned).map(([q, v]) => [q, plainly(v)]));
});
holds("an investor gets the same answer to everything whether or not hidden records exist", Effect.gen(function* () {
  const there = yield* everythingCamLearns(true), not = yield* everythingCamLearns(false);
  return { "and does see the competitor": there.competitors!.includes("Test rival"), ...Object.fromEntries(Object.keys(there).map((q) => [q, is(there[q] === not[q], `with: ${there[q]!.slice(0, 160)} without: ${not[q]!.slice(0, 160)}`)])) };
}));
holds("a change cannot claim to rest on what its writer may not read, and the refusal does not say whether it exists", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ann: "analyst" }, { gated: ["icp", "competitor"] });
  yield* x.change("ada", "icp", "a", 0, icp("one"));
  const [real, none] = [yield* x.change("ann", "competitor", "rival", 0, rival("one"), [{ type: "icp", id: "a", n: 1 }]), yield* x.change("ann", "competitor", "rival", 0, rival("one"), [{ type: "icp", id: "z", n: 1 }])];
  return { "both refused": is(no(real) && no(none), { real, none }), "in the same words": is(String(real).replace(" a ", " z ") === none, { real, none }) };
}));

// What a record rests on
holds("a record tidied by someone who may not read beneath it keeps the link", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ann: "analyst", rae: "reviewer" });
  yield* x.change("ada", "icp", "a", 0, icp("one"));
  yield* x.change("ada", "competitor", "rival", 0, rival("one"), [{ type: "icp", id: "a", n: 1 }]);
  const tidy = yield* x.change("ann", "competitor", "rival", 1, rival("two"), "as before");
  const links = (n: number) => truth(`select on_id, on_n from rests_on where business = '${x.b}' and id = 'rival' and n = ${n}`);
  const second = yield* links(2);
  yield* tell(`insert into gated values ('${x.b}', 'competitor')`);
  const d = x.waits(yield* x.change("ann", "competitor", "rival", 2, rival("three"), "as before")), yes = yield* x.decide("rae", d);
  const third = yield* links(3), sees = yield* plain(x.key("ann"), "select * from rests_on");
  yield* x.change("ada", "icp", "a", 1, icp("two"));
  const ada = (yield* x.list("ada", "competitor")) as readonly Kept[];
  return { "saved": is(!no(tidy), tidy), "the link is there": is(count(second) === 1, second), "and after an approval": is(!no(yes) && count(third) === 1, { yes, third }), "Ann sees no link": is(count(sees) === 0, sees), "Ada is told it may no longer hold": is(ada[0]?.shaken.length === 1, ada) };
}));
holds("a person may approve work that rests on what they may not read", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", rae: "reviewer", ben: "strategist" }, { gated: ["competitor"] });
  yield* x.change("ada", "icp", "a", 0, icp("one"));
  const d = x.waits(yield* x.change("ben", "competitor", "rival", 0, rival("one"), [{ type: "icp", id: "a", n: 1 }])), yes = yield* x.decide("rae", d);
  return { "it is saved": is(!no(yes), yes), "with its link": is(count(yield* truth(`select 1 from rests_on where business = '${x.b}'`)) === 1, "no link") };
}));
holds("what an approved record rests on cannot be added to later", Effect.gen(function* () {
  const x = yield* business({ ada: "owner" });
  yield* x.change("ada", "icp", "a", 0, icp("one")); yield* x.change("ada", "icp", "b", 0, icp("two"));
  const got = yield* plain(x.key("ada-ai"), `insert into rests_on values ('${x.b}', 'icp', 'a', 1, 'icp', 'b', 1)`);
  return { "refused": is(no(got), "the AI added a link") };
}));
holds("nothing kept can be changed, taken out or dated by the app", Effect.gen(function* () {
  const x = yield* business({ ada: "owner" }), k = x.key("ada");
  yield* x.change("ada", "competitor", "rival", 0, rival("one"));
  const tries = { "changing a version": "update version set value = '{}'", "deleting one": "delete from version", "emptying the table": "truncate version cascade",
    "dating a version": `insert into version (business, type, id, n, value, person, approved, at) values ('${x.b}', 'competitor', 'z', 1, '{}', '${x.b}-ada', false, '2001-01-01')`,
    "dating an answer": `insert into answer (business, task, type, id, n, answer, person, at) values ('${x.b}', 't', 'competitor', 'rival', 1, 'x', '${x.b}-ada', '2001-01-01')`,
    "a document whose fingerprint is not its own": `insert into document (business, title, reader, body, sha256, reads, person) values ('${x.b}', 't', 'r', 'b', 'c', '[]', '${x.b}-ada')`,
    "a document from a version that never was": `insert into document (business, title, reader, body, sha256, reads, person) values ('${x.b}', 't', 'r', 'b', encode(sha256('b'), 'hex'), '[{"type":"icp","id":"q","n":9}]', '${x.b}-ada')` };
  const out: Record<string, boolean | string> = {};
  for (const [what, q] of Object.entries(tries)) out[`refused: ${what}`] = is(no(yield* plain(k, q)), "it was kept");
  return out;
}));
holds("handing in an approved record again, word for word, neither clears its mark nor tells a stranger its words", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist", ina: "intake" }, { gated: ["icp", "competitor"] });
  yield* x.change("ada", "icp", "a", 0, icp("one"));
  yield* x.change("ada", "competitor", "rival", 0, rival("one"), [{ type: "icp", id: "a", n: 1 }]);
  yield* x.change("ada", "icp", "a", 1, icp("two"));
  const again = yield* x.change("ben-ai", "competitor", "rival", 1, rival("one"), [{ type: "icp", id: "a", n: 2 }]);
  const list = (yield* x.list("ada", "competitor")) as readonly Kept[];
  const guess = yield* x.change("ina-ai", "icp", "a", 2, icp("two"));
  return { "it is unchanged": is(has(again, "unchanged"), again), "and still marked": is(list[0]?.n === 1 && list[0].shaken.length === 1, list), "a writer who may not read it learns nothing": is(has(guess, "waits"), guess) };
}));
holds("a value of 1 MB is kept, waits, is approved and is read back whole", Effect.gen(function* () {
  const x = yield* business({ ada: "owner", ben: "strategist" });
  let s = 7; const big = Array.from({ length: 1 << 20 }, () => { s = (s * 48271) % 2147483647; return String.fromCharCode(97 + (s % 26)); }).join("");
  const t = Date.now(), d = x.waits(yield* x.change("ben", "icp", "a", 0, icp(big))), yes = yield* x.decide("ada", d);
  const back = (yield* x.list("ada", "icp")) as readonly Kept[];
  const doc = yield* said(Effect.flatMap(x.session("ada"), (a) => x.r.file(a, { title: "t", reader: "r", body: big, reads: [{ type: "icp", id: "a", n: 1 }] })));
  return { "approved": is(!no(yes), String(yes).slice(0, 200)), "whole": back[0]?.value.who === `Test customer: ${big}`, "a document too": is(!no(doc), doc), "in under 5 s": is(Date.now() - t < 5000, Date.now() - t) };
}));

// Erasing (proposed in ./erase.sql)
holds("what is erased is gone from every version, draft and document, and from the files on disk", Effect.gen(function* () {
  yield* tell(`do $erase$ begin\n${readFileSync(new URL("./erase.sql", import.meta.url), "utf8")}\nend $erase$`);
  const x = yield* business({ ada: "owner", ben: "strategist" }), b = x.b, name = `Testname "Q" Zyxwv${b}`;
  yield* x.change("ada", "icp", "a", 0, icp(`${name} said so`)); yield* x.change("ada", "icp", "a", 1, icp("no name now"));
  yield* x.change("ben", "icp", "b", 0, icp(`met ${name}`));
  yield* said(Effect.flatMap(x.session("ada"), (s) => x.r.file(s, { title: "t", reader: name, body: `Dear ${name}`, reads: [{ type: "icp", id: "a", n: 1 }] })));
  const root = (q: string) => Effect.promise(() => disk.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe<Row>(q))));
  const onDisk = root("checkpoint").pipe(Effect.andThen(root(`select c.relname, position(convert_to('Zyxwv${b}', 'UTF8') in pg_read_binary_file(pg_relation_filepath(c.oid))) > 0 as found from pg_class c where c.relkind in ('r', 't', 'i') and pg_relation_filepath(c.oid) is not null and pg_relation_size(c.oid) > 0`)));
  const before = yield* onDisk;
  const byApp = yield* plain(x.key("ada"), `select * from erase('${b}', 'x', array['Testname'])`), short = yield* tell(`select * from erase('${b}', 'x', array['a'])`);
  const did = yield* tell(`select * from erase('${b}', '${b}-ada', array['${name}'])`);
  const left = yield* truth(`select (select count(*)::int from version where value::text like '%Zyxwv${b}%') + (select count(*)::int from draft where value::text like '%Zyxwv${b}%') + (select count(*)::int from document where body || reader like '%Zyxwv${b}%') as n, (select value ->> 'who' from version where business = '${b}' and id = 'a' and n = 1) as who`);
  // Asked until it is finished, because a write of another test on the same server keeps the old rows for as long as it is open.
  const gone = yield* said(Effect.tryPromise({ try: () => owner.runPromise(emptyFiles.pipe(Effect.retry({ schedule: Schedule.spaced("250 millis"), times: 400 }))), catch: (e) => e as Error }));
  const files = yield* onDisk;
  return { "the app may not": is(no(byApp), byApp), "nor a word too short to be safe": is(no(short), short), "two versions' places and the rest are named": is(count(did) === 3, did), "no row holds it": is(left[0]?.n === 0, left), "the rest of the sentence stays": is(left[0]?.who === "Test customer: [erased] said so", left),
    "the files held it before": is(before.some((f) => f.found), "they did not"), "the erasing says it is finished": is(!no(gone), gone), "no file of the database holds it": is(files.length > 20 && files.every((f) => !f.found), files.filter((f) => f.found)) };
}));

const wanted = process.argv.slice(2).join(" ");
let failed = 0, ran = 0;
try {
  for (const [claim, work] of cases) {
    if (!claim.includes(wanted)) continue;
    ran++;
    const got = await app.runPromise(said(work));
    if (got !== true) failed++;
    console.log(`${got === true ? "pass" : "FAIL"}  ${claim}${got === true ? "" : `\n      ${String(got).replaceAll("; not true", "\n      not true")}`}`);
  }
} finally {
  await app.dispose(); await owner.dispose(); await disk.dispose();
  await admin(`drop database ${DB} with (force)`); await server.dispose();
  pg.stop();
}
console.log(`${ran - failed} of ${ran} hold`);
process.exit(failed || !ran ? 1 : 0);
