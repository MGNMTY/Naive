// One database shared by every business, or one database for each. The businesses are generated load, not real ones.
// A small business has 200 versions of 100 records in five types; each record rests on another type's record.
//   node packages/hosted-neon/bench/one-or-many.ts reads | large 20000 | large 200000 | move      each part makes its own Postgres and takes about a minute
import { spawnSync } from "node:child_process";
import { cpus, loadavg } from "node:os";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted, Schedule } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { Records, RecordsLive, type Session } from "../../naive/src/store/postgres/records.ts";
import { makeDatabase, startPostgres } from "../test/postgres.ts";

const TYPES = ["competitor", "icp", "validation-problem", "industry-anatomy", "goal"] as const;
const MANY = Number(process.env["MANY"] ?? 1000);
const pg = await startPostgres(6100 + (process.pid % 90));
const q = <A = Record<string, unknown>>(db: string, text: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A & object>(text)));
const clock = async <A>(work: () => Promise<A>): Promise<[number, A]> => { const t = performance.now(); const a = await work(); return [performance.now() - t, a]; };
const middle = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return `${s[Math.floor(s.length / 2)]!.toFixed(1)} ms (${s[0]!.toFixed(1)} to ${s.at(-1)!.toFixed(1)}, ${s.length} runs)`; };
const say = (l: string) => console.log(l);

/** Adds businesses `from`..`to`, each with `records` records of two versions in every type. */
const fill = async (db: string, from: number, to: number, records: number) => {
  const who = `b${from}`;
  await q(db, `insert into business select 'b' || b, 'load ' || b from generate_series(${from}, ${to}) b`);
  await q(db, `insert into person values ('p', 'load') on conflict do nothing`);
  await q(db, `insert into member (business, person, role) select 'b' || b, 'p', 'owner' from generate_series(${from}, ${to}) b`);
  await q(db, `insert into role_right select 'b' || b, 'owner', '*', c from generate_series(${from}, ${to}) b, unnest(array['read', 'write', 'approve']) c`);
  const types = `unnest(array[${TYPES.map((t) => `'${t}'`)}]) with ordinality t (type, i)`;
  await q(db, `insert into version (business, type, id, n, value, person, approved) select 'b' || b, type, 'r' || r, n, jsonb_build_object('id', 'r' || r, 'name', 'Record ' || r, 'text', repeat(md5(b || type || r || n), 16)), 'p', false from generate_series(${from}, ${to}) b, ${types}, generate_series(1, ${records}) r, generate_series(1, 2) n`);
  await q(db, `insert into rests_on select 'b' || b, t.type, 'r' || r, n, u.type, 'r' || r, 1 from generate_series(${from}, ${to}) b, ${types} join unnest(array[${TYPES.map((t) => `'${t}'`)}]) with ordinality u (type, i) on u.i = t.i - 1, generate_series(1, ${records}) r, generate_series(1, 2) n`);
  await q(db, `analyze`);
  return who;
};
const open = (db: string) => ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)), maxConnections: 5 }))));
type Open = ReturnType<typeof open>;
const who = (business: string): Session => ({ business, person: "p", via: null });
const list = (o: Open, b: string, expect: number) => o.runPromise(Effect.flatMap(Records, (r) => r.list(who(b), "industry-anatomy"))).then((rows) => { if (rows.length !== expect || rows.some((r) => r.shaken.length === 0)) throw new Error(`read ${rows.length} of ${expect}`); });
const shaken = (o: Open, b: string, id = "r7") => o.runPromise(Effect.flatMap(Records, (r) => r.as(who(b), Effect.flatMap(SqlClient.SqlClient, (s) => s`select * from shaken('goal', ${id})`)))).then((rows) => { if (rows.length !== 4) throw new Error(`shaken gave ${rows.length}`); });
/** The same answer as `list`, asked in one query. */
const listAtOnce = (o: Open, b: string, expect: number) => o.runPromise(Effect.flatMap(Records, (r) => r.as(who(b), Effect.flatMap(SqlClient.SqlClient, (s) => s`select v.*, (select json_agg(x) from shaken(v.type, v.id) x) as shaken from (select distinct on (id) * from version where type = 'industry-anatomy' order by id, n desc) v`)))).then((rows) => { if (rows.length !== expect) throw new Error(`read ${rows.length}`); });
const size = async (db: string) => Number((await q<{ mb: string }>(db, `select (pg_database_size(current_database()) / 1048576.0)::numeric(10,1)::text as mb`))[0]!.mb);
const watch = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")), maxConnections: 1 }));
const connections = async () => Number((await watch.runPromise(Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<{ n: number }>( `select count(*)::int as n from pg_stat_activity where usename in ('naive_app', 'naive_jobs')`))))[0]!.n);

const each = async (names: readonly string[], at: number, work: (_name: string, _i: number) => Promise<void>) => { let i = 0; await Promise.all(Array.from({ length: at }, async () => { while (i < names.length) { const j = i++; await work(names[j]!, j); } })); };

const reads = async () => {
  await makeDatabase(pg, "small", []); await fill("small", 0, 0, 20);
  const names = Array.from({ length: MANY }, (_, i) => `d${i}`);
  const [made] = await clock(() => each(names, 4, async (n) => { await q("postgres", `create database ${n} template small`); }));
  for (const n of [1, 100, 1000]) { await makeDatabase(pg, `shared${n}`, []); await fill(`shared${n}`, 0, n - 1, 20); }
  say(`making ${MANY} databases: ${(made / 1000).toFixed(0)} s; an empty business takes ${await size("d1")} MB as a database; 1,000 shared take ${await size("shared1000")} MB together`);
  const sides = await Promise.all([...[1, 100, 1000].map(async (n) => ({ name: `shared by ${n}`, o: open(`shared${n}`), pick: (i: number) => `b${(i * 37) % n}` })), { name: `own database, ${MANY} of them`, o: open("d5"), pick: () => "b0" }]);
  for (const s of sides) for (let i = 0; i < 20; i++) { await list(s.o, s.pick(i), 20); await shaken(s.o, s.pick(i)); }
  const took = sides.map(() => ({ list: [] as number[], shaken: [] as number[] }));
  for (let i = 0; i < 60; i++) for (const [k, s] of sides.entries()) { took[k]!.list.push((await clock(() => list(s.o, s.pick(i), 20)))[0]); took[k]!.shaken.push((await clock(() => shaken(s.o, s.pick(i))))[0]); }
  for (const [k, s] of sides.entries()) say(`${s.name.padEnd(30)} read a type of 20: ${middle(took[k]!.list)}; shaken: ${middle(took[k]!.shaken)}`);
  await Promise.all(sides.map((s) => s.o.dispose()));

  await connections();
  // One copy that has answered every business once, keeping its connections, as a pool does.
  const shared = open("shared1000");
  await each(names.slice(0, 1000), 50, (_, i) => shaken(shared, `b${i}`));
  say(`one copy that answered 1,000 businesses holds ${await connections()} connections when they share a database`);
  await shared.dispose();
  let refused = 0;
  const raw = (db: string) => ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)), maxConnections: 1, idleTimeout: "10 minutes", connectRetrySchedule: Schedule.recurs(0) }));
  const some: ReturnType<typeof raw>[] = [];
  await each(names, 10, async (n) => { const o = raw(n); some.push(o); await o.runPromise(Effect.flatMap(SqlClient.SqlClient, (s) => s`select 1`).pipe(Effect.timeout("5 seconds"))).catch(() => { refused++; }); if (refused > 20) throw new Error("full"); }).catch(() => undefined);
  say(`with a database each and one kept connection: ${await connections()} of ${MANY} businesses connected, ${refused} refused before it gave up`);
  await Promise.all(some.map((o) => o.dispose()));
  const fresh: number[] = [];
  for (let i = 0; i < 40; i++) { const o = raw(names[(i * 7) % names.length]!); fresh.push((await clock(() => o.runPromise(Effect.flatMap(SqlClient.SqlClient, (s) => s`select 1`))))[0]); await o.dispose(); }
  say(`opening a connection for one question instead: ${middle(fresh)}`);

  const change = "alter table draft add column later text";
  const [once] = await clock(() => q("shared1000", change)), [all] = await clock(() => each(names, 4, async (n) => { await q(n, change); }));
  say(`changing a table: ${once.toFixed(0)} ms once; ${(all / 1000).toFixed(1)} s over ${MANY} databases`);
};

const large = async () => {
  await makeDatabase(pg, "shared", []); await fill("shared", 0, 999, 20); await fill("shared", 20_000, 20_000, 2000); await fill("shared", 200_000, 200_000, 20_000);
  const sizes = ([[20_000, 2000, 5], [200_000, 20_000, 1]] as const).filter(([n]) => String(n) === (process.argv[3] ?? "20000"));
  for (const [n, r, runs] of sizes) {
    await makeDatabase(pg, `own${n}`, []); await fill(`own${n}`, n, n, r);
    const s = open("shared"), o = open(`own${n}`), b = `b${n}`, sides = [["shared with 1,001 others", s], ["own database", o]] as const;
    const t = sides.map(() => ({ list: [] as number[], once: [] as number[], shaken: [] as number[] }));
    for (const [, x] of sides) for (let i = 0; i < 5; i++) await shaken(x, b);
    for (let i = 0; i < runs; i++) for (const [k, [, x]] of sides.entries()) { t[k]!.list.push((await clock(() => list(x, b, r)))[0]); t[k]!.once.push((await clock(() => listAtOnce(x, b, r)))[0]); }
    for (let i = 0; i < 60; i++) for (const [k, [, x]] of sides.entries()) t[k]!.shaken.push((await clock(() => shaken(x, b, `r${1 + i * 31}`)))[0]);
    for (const [k, [name]] of sides.entries()) say(`${n} versions, ${name.padEnd(24)} read a type of ${r}: ${middle(t[k]!.list)}; the same in one query: ${middle(t[k]!.once)}; shaken: ${middle(t[k]!.shaken)}`);
    if (n === 200_000) { const small: number[] = []; for (let i = 0; i < 60; i++) small.push((await clock(() => list(s, `b${i * 13}`, 20)))[0]); say(`a small business beside them reads a type of 20: ${middle(small)}`); }
    await Promise.all([s.dispose(), o.dispose()]);
  }
};

const TABLES = ["business", "member", "role_right", "gated", "access", "version", "rests_on", "draft", "answer", "task_done", "document"] as const;
const psql = (script: string) => { const r = spawnSync("bash", ["-c", `set -eo pipefail; ${script}`], { encoding: "utf8", maxBuffer: 1e9 }); if (r.status !== 0) throw new Error(r.stderr); return r.stdout; };
const move = async () => {
  await makeDatabase(pg, "shared", []); await fill("shared", 0, 999, 20); await fill("shared", 20_000, 20_000, 2000); await fill("shared", 200_000, 200_000, 20_000);
  for (const [n, versions] of [[7, 200], [20_000, 20_000], [200_000, 200_000]] as const) {
    const b = `b${n}`, to = `moved${n}`;
    await makeDatabase(pg, to, []);
    const [took] = await clock(async () => {
      const from = pg.url("owner", "shared"), into = pg.url("owner", to);
      psql(`psql -q "${from}" -c "copy (select * from person where id in (select person from member where business = '${b}')) to stdout" | psql -q "${into}" -c "copy person from stdin"`);
      for (const t of TABLES) psql(`psql -q "${from}" -c "copy (select * from ${t} where ${t === "business" ? "id" : "business"} = '${b}') to stdout" | psql -q "${into}" -c "copy ${t} from stdin"`);
    });
    const count = async (db: string) => (await q<{ n: number }>(db, `select count(*)::int as n from version where business = '${b}'`))[0]!.n;
    if (await count(to) !== versions || await count("shared") !== versions) throw new Error("the move lost versions");
    const whole = (await clock(async () => { psql(`pg_dump -Fc "${pg.url("owner", to)}" > /tmp/naive-move.dump`); await q("postgres", `create database back${n}`); psql(`pg_restore -d "${pg.url("owner", `back${n}`)}" /tmp/naive-move.dump`); }))[0];
    const [gone] = await clock(() => pg.sql("shared", Effect.flatMap(SqlClient.SqlClient, (s) => s.withTransaction(Effect.forEach([...TABLES].reverse(), (t) => s.unsafe(`delete from ${t} where ${t === "business" ? "id" : "business"} = '${b}'`))))));
    const [dropped] = await clock(() => q("postgres", `drop database ${to}`));
    if (await count("shared") !== 0) throw new Error("not deleted");
    say(`${versions} versions: moved out of the shared database in ${took.toFixed(0)} ms, a database of its own dumped and restored in ${whole.toFixed(0)} ms; deleted from the shared one in ${gone.toFixed(0)} ms, its own database dropped in ${dropped.toFixed(0)} ms`);
  }
};

try {
  const part = { reads, large, move }[process.argv[2] ?? ""];
  if (!part) throw new Error("say which part: reads, large or move");
  say(`${process.argv[2]}: ${cpus().length} cores, load ${loadavg()[0]!.toFixed(1)}, Node ${process.version}, Postgres of 112 connections`);
  await part();
} finally { pg.stop(); }
process.exit();
