// The activities of category 3.0 that have a specification, each held to it on a real Postgres: the same example, runner
// and comparison as in a folder (what-each-activity-writes-acceptance-test.ts), with the business kept as
// a-business-on-postgres-for-tests.ts says. An activity whose folder run passes and whose run here fails works for nobody
// whose business is on the hosted platform.
//
// It needs a Postgres 18 it may make databases on, at NAIVE_OWNER_URL, because the tables of master records need that
// version. With no address it starts one of its own and removes it. Several activities run at once, each on its own thread
// with a database of its own, because the business's time is one setting of a whole thread.
//
//   node packages/naive/src/functions/marketing-and-sales/what-each-activity-writes-on-postgres-test.ts
//   node packages/naive/src/functions/marketing-and-sales/what-each-activity-writes-on-postgres-test.ts 3.2.6.1   only that one
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { availableParallelism } from "node:os";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { startPostgres, type TestServer } from "../../store/postgres/postgres-for-tests.ts";
import { onPostgres, templateOn } from "./a-business-on-postgres-for-tests.ts";
import { elements } from "./elements.ts";
import { programs } from "./programs.ts";
import { problemsOf } from "./run-one-activity-for-tests.ts";
import { SPECIFIED } from "./silent-activities.ts";
import type { Specification } from "./what-an-activity-writes.ts";

/** The cases that cannot be tried here, each in the words `problemsOf` says it with. A case that can be tried again makes this test fail until its line goes. */
const NOT_ASKED: Readonly<Record<string, readonly string[]>> = {
  "3.3.7.2": ["after pre-registration changed: not asked, because this business cannot be there: test-packaging-trial was registered at 2026-04-20T09:00:00Z by Test Founder, so what stands in results does not change: add the change to deviations, or register a new test that supersedes this one and says why"],
};
/** An activity to try, and whether its example is made wrong first, so a comparison that finds nothing here is found. */
type Ask = { readonly activity: string; readonly wrong: boolean };
type Said = { readonly problems: readonly string[] } | { readonly crashed: string };

const problemsHere = async (server: TestServer, template: string, { activity, wrong }: Ask): Promise<readonly string[]> => {
  const s = SPECIFIED.find((x) => x.activity === activity), element = elements.find((e) => e.id === activity), program = programs.find((p) => activity === p.id || activity.startsWith(`${p.id}.`));
  if (!s || !element || !program) throw new Error(`${activity} is no activity of this function`);
  const asked: Specification = wrong ? { ...s, example: { ...s.example, leaves: s.example.leaves.map((r) => ({ ...r, value: { ...r.value, title: "TEST ONLY other words" } })), missing: [], notGoodEnough: [], changed: [], takenBack: [], answered: [] } } : s;
  const business = await onPostgres(server, template);
  try { return await problemsOf(asked, element, program, business.open); } finally { await business.drop(); }
};

const given: unknown = workerData;
if (!isMainThread && typeof given === "object" && given !== null && "template" in given && typeof given.template === "string") {
  const server = await startPostgres(), { template } = given;
  parentPort!.on("message", (ask: Ask) => {
    void problemsHere(server, template, ask).then((problems): Said => ({ problems }), (e: unknown): Said => ({ crashed: e instanceof Error ? e.stack ?? e.message : String(e) })).then((said) => { parentPort!.postMessage(said); });
  });
} else {
  const only = process.argv.slice(2), asks: readonly Ask[] = [...SPECIFIED.filter((s) => !only.length || only.includes(s.activity)).map((s) => ({ activity: s.activity, wrong: false })), ...(only.length ? [] : [{ activity: "3.5.2.1", wrong: true }])];
  const server = await startPostgres(), template = await templateOn(server), waiting = [...asks], tell = new Map<Ask, (_said: Said) => void>();
  const answers = new Map(asks.map((a) => [a, new Promise<Said>((done) => { tell.set(a, done); })] as const));
  const threads = Array.from({ length: Math.min(asks.length, Math.max(2, availableParallelism()) + 2) }, () => {
    const thread = new Worker(new URL(import.meta.url), { workerData: { template }, env: { ...process.env, NAIVE_OWNER_URL: server.url("owner", "postgres") } });
    let at: Ask | undefined;
    const next = (): void => { at = waiting.shift(); if (at) thread.postMessage(at); };
    thread.on("message", (said: Said) => { if (at) tell.get(at)?.(said); next(); });
    // Another thread takes what is left, so only the activity it was at is lost.
    thread.on("error", (e) => { if (at) tell.get(at)?.({ crashed: String(e) }); });
    next();
    return thread;
  });
  after(async () => {
    await Promise.all(threads.map((t) => t.terminate()));
    await server.sql("postgres", Effect.flatMap(SqlClient.SqlClient, (sql) => sql`drop database ${sql(template)} with (force)`));
    server.stop();
  });

  for (const ask of asks) void test(ask.wrong ? `${ask.activity} is found when it does not write what its example says` : `${ask.activity}: ${SPECIFIED.find((s) => s.activity === ask.activity)!.says}`, async () => {
    const said = await answers.get(ask)!;
    if ("crashed" in said) assert.fail(said.crashed);
    if (ask.wrong) assert.match(said.problems.join("\n"), /title is .* and not "TEST ONLY other words"/);
    else assert.deepEqual(said.problems, NOT_ASKED[ask.activity] ?? []);
  });
}
