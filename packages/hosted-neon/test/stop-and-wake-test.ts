// Kills a job at every point it has, and runs two copies on the same jobs. Every act must reach the outside world,
// twice at most and only when its copy died between the act and saving it.
//   node packages/hosted-neon/test/stop-and-wake-test.ts [words]      runs only the cases whose name holds the words
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { byTimer, type Copy, startCopy } from "./copies.ts";
import { makeDatabase, startPostgres } from "./postgres.ts";

const STEPS = ["draft", "email", "pay", "record"] as const;
const pause = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const pg = await startPostgres(5600 + (process.pid % 300));
const acts = (db: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s<{ key: string; asked: number }>`select key, asked from world.act order by key`));
const result = async (c: Copy, id: string): Promise<string | undefined> => ((await (await c.at(`/result?id=${id}`)).json()) as { value?: { exit?: { value?: string } } }).value?.exit?.value;
/** What Neon's schedule does: post, and post again to a new copy when the one that answered died. */
const until = async (what: string, ok: () => Promise<boolean>, each: () => Promise<unknown>, limit = 45_000) => {
  for (const t = Date.now(); Date.now() - t < limit;) { if (await ok().catch(() => false)) return Date.now() - t; await each().catch(() => undefined); await pause(100); }
  throw new Error(`${what}: not done after ${limit} ms`);
};
const said: string[] = [];
const say = (l: string) => { said.push(l); console.log(l); };

/** One job, whose copy is killed at `die`. Only the schedule brings it back. */
const killedAt = async (die: string) => {
  const db = `kill_${die.replaceAll(/\W/g, "_")}`;
  await makeDatabase(pg, db, []);
  let c = await startCopy(pg, db, { DIE: die }), died = 0, back = 0;
  const alive = async () => { if (c.process.exitCode !== null || c.process.signalCode !== null) { died++; const t = Date.now(); c = await startCopy(pg, db, { DIE: die }); await c.at("/wake", byTimer); back = Math.max(back, Date.now() - t); } };
  const wake = async () => { await alive(); await c.at("/wake", byTimer); };
  const did = async (key: string) => (await acts(db)).some((a) => a.key === key);
  await c.at("/start?id=j");
  await until(`${die}, waiting`, async () => await did("j:email") && (await c.at("/wake", byTimer)).ok, wake);
  if (die === "waiting") { await c.kill(); await alive(); }
  // A person whose copy died under them presses again. The second yes changes nothing.
  await until(`${die}, approve`, async () => (await c.at("/approve?id=j").catch(() => ({ ok: false }))).ok, alive);
  if (die === "timer") { await until("pay", () => did("j:pay"), wake); await c.kill(); }
  await until(`${die}, end`, async () => await result(c, "j") === "approved by Ada", wake);
  const seen = await acts(db);
  await c.end();
  assert.deepEqual(seen.map((a) => a.key), STEPS.map((s) => `j:${s}`).sort(), die);
  for (const a of seen) assert.equal(a.asked, die === `after-${a.key.slice(2)}` ? 2 : 1, `${die}: ${a.key} asked ${a.asked} times`);
  assert.equal(died, 1, `${die}: the copy should die once, and died ${died} times`);
  say(`killed ${die.padEnd(13)} finished; asked twice: ${seen.filter((a) => a.asked > 1).map((a) => a.key.slice(2)).join() || "none"}; back in ${back} ms`);
};

/** Two copies on the same twelve jobs, and one of them stopped halfway. */
const together = async (addresses: readonly [string, string], stop: "none" | "kill" | "end" | "freeze") => {
  const db = `two_${addresses[0] === addresses[1] ? "same" : "other"}_${stop}`, ids = Array.from({ length: 12 }, (_, i) => `j${i}`);
  await makeDatabase(pg, db, []);
  const start = (ADDRESS: string) => startCopy(pg, db, { ADDRESS, SLOW: "100", WAIT: "300", LOCK_EXPIRES: stop === "freeze" ? "6000" : "" });
  // The first copy takes the jobs before the second one comes, so the copy that is stopped below is one that holds them.
  const a = await start(addresses[0]);
  await a.at(`/start?id=${ids[0]}`);
  const b = await start(addresses[1]);
  await Promise.all(ids.flatMap((id) => [a.at(`/start?id=${id}`), b.at(`/start?id=${id}`)]));
  await until("all waiting", async () => (await acts(db)).filter((x) => x.key.endsWith(":email")).length === 12, () => Promise.all([a.at("/wake", byTimer), b.at("/wake", byTimer)]));
  await Promise.all(ids.map((id, i) => (i % 2 ? a : b).at(`/approve?id=${id}`)));
  if (stop !== "none") { await pause(150); if (stop === "freeze") a.process.kill("SIGSTOP"); else await a[stop](); }
  const live = stop === "none" ? [a, b] : [b];
  const took = await until(`${db}, end`, async () => (await acts(db)).filter((x) => x.key.endsWith(":record")).length === 12, () => Promise.race([pause(1000), ...live.map((c) => c.at("/wake", byTimer))]));
  await until("results", async () => (await Promise.all(ids.map((id) => result(b, id)))).every((r) => r === "approved by Ada"), () => b.at("/wake", byTimer));
  // The frozen copy comes back after its work was taken over, and must not do it again.
  if (stop === "freeze") { a.process.kill("SIGCONT"); await pause(3000); await a.end(); }
  const seen = await acts(db), twice = seen.filter((x) => x.asked > 1);
  await Promise.all(live.map((c) => c.end()));
  assert.equal(seen.length, 48);
  assert.ok(twice.every((x) => x.asked === 2) && (stop === "kill" || stop === "freeze" || twice.length === 0), `${db}: asked again: ${JSON.stringify(twice)}`);
  say(`two copies, ${addresses[0] === addresses[1] ? "same address  " : "two addresses "}, ${{ none: "both live   ", kill: "one killed  ", end: "one ended   ", freeze: "one frozen  " }[stop]} 12 jobs finished ${took} ms after approval; ${twice.length} of 48 acts asked twice`);
};

/** A session frozen inside a transaction holds a row. Another must get it, and not wait for ever. */
const frozenTransaction = async (role: string) => {
  const db = `frozen_${role}`;
  await makeDatabase(pg, db, []);
  await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => Effect.all([s`insert into world.act (key) values ('row')`, s`grant all on world.act to naive_app`, s`grant usage on schema world to naive_app`])));
  const as = <A>(work: Effect.Effect<A, unknown, SqlClient.SqlClient>) => Effect.runPromise(work.pipe(Effect.provide(PgClient.layer({ url: Redacted.make(pg.url(role, db)) }))) as Effect.Effect<A>);
  const take = (then: Effect.Effect<unknown>) => Effect.flatMap(SqlClient.SqlClient, (s) => s.withTransaction(Effect.andThen(s`select 1 from world.act where key = 'row' for update`, then)));
  const frozen = as(take(Effect.sleep(9000))).then(() => "kept", () => "ended by Postgres");
  await pause(500);
  const t = Date.now();
  await as(take(Effect.void));
  const waited = Date.now() - t;
  assert.ok(waited < 7000, `${role} waited ${waited} ms`);
  assert.equal(await frozen, "ended by Postgres");
  say(`frozen inside a transaction as ${role}: the row was free after ${waited} ms`);
};

try {
  const points = [...STEPS.flatMap((s) => [`before-${s}`, `after-${s}`, `saved-${s}`]), "waiting", "timer"];
  const failed: string[] = [];
  const all = [...points.map((p): readonly [string, () => Promise<void>] => [`killed ${p}`, () => killedAt(p)]), ...(["none", "kill", "end", "freeze"] as const).flatMap((s) => [[`same address ${s}`, () => together(["naive", "naive"], s)] as const, [`two addresses ${s}`, () => together(["one", "two"], s)] as const])]
    .concat(["naive_jobs", "naive_app"].map((r) => [`frozen transaction ${r}`, () => frozenTransaction(r)] as const))
    .filter(([name]) => name.includes(process.argv.slice(2).join(" ")));
  // The slowest first. Mostly waiting, so more run at once than there are cores.
  all.reverse();
  await Promise.all(Array.from({ length: 6 }, async () => { for (let f = all.shift(); f; f = all.shift()) await f[1]().catch((e: unknown) => { failed.push(`${f![0]}: ${String(e)} ${String((e as { cause?: { cause?: unknown } }).cause?.cause ?? "")}`); }); }));
  for (const f of failed) console.log(`FAILED ${f}`);
  if (failed.length) process.exitCode = 1; else console.log(`stop-and-wake-test: ${said.length} passed`);
} finally { pg.stop(); }
process.exit();
