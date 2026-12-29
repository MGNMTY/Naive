// HP-6: the same process run on a folder and on Postgres leaves the same records
// (docs/master/D13-hosted-platform/running-on-neon.md). The whole of 1.1.1 runs on both from the same empty business to
// its end, with a person answering everything it asks, and every record and draft it leaves is compared.
//
// TEST ONLY: the person is a test person, and the model's answers and the pages are the saved ones in fixtures/, so that
// both runs get the same words. They are about another business, and nothing in them is a decision or a fact of
// Magnanimity's.
//   node packages/naive/src/functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/same-records-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, Redacted } from "effect";
import { NodeFs } from "../../../../core/effect/fs.ts";
import { runPromise } from "../../../../core/effect/run.ts";
import type { NaiveError } from "../../../../core/effect/errors.ts";
import type { VentureServices } from "../../../../core/effect/runtime.ts";
import { Keeper } from "../../../../engine/program/keeper.ts";
import { typesOf } from "../../../../engine/program/program.ts";
import { answerTo, openQuestions } from "../../../../engine/program/questions.ts";
import { type SavedAnswers, startRun } from "../../../../engine/program/start.ts";
import "../../../../router/router.ts";
import { makeJobTables } from "../../../../store/postgres/jobs.ts";
import { found, makeTables } from "../../../../store/postgres/tables.ts";
import { startPostgres } from "../../../../store/postgres/postgres-for-tests.ts";
import { signedIn, signOut } from "../../../../interfaces/signed-in.ts";
import { NONE_FOUND, program } from "./program.ts";

const saved = JSON.parse(readFileSync(new URL("./fixtures/p1-1-1.json", import.meta.url), "utf8").replaceAll("steadfast", "magnanimity")) as SavedAnswers;
/** Words for what a question wants, by the field's name. The industry is called what the saved answers call theirs, so that they are about it. */
const word = (k: string): unknown => WORDS[k] ?? `TEST ONLY ${k}`;
const WORDS: Readonly<Record<string, unknown>> = { name: "primary" };

/** The saved answers, for a market where the search finds nobody, so that a person has to approve that finding. */
const nobody: SavedAnswers = { ...saved, answers: { ...saved.answers, identifyCompetitors: ["[]"], noneFound: [JSON.stringify([{
  id: NONE_FOUND, status: "in-review", question: "TEST ONLY who serves this customer?", searches: [{ query: "TEST ONLY", where: "https://example.com", on: "2026-12-16", results: 0 }],
  findings: [{ id: "none", statement: "TEST ONLY nobody was found", confidence: "low" }], conclusion: "TEST ONLY none", limitations: "TEST ONLY none",
}])] } };

const INTERVIEWS = "validation/interviews";

type Left = { readonly ended: string; readonly asked: readonly string[]; readonly live: Readonly<Record<string, unknown>>; readonly held: Readonly<Record<string, unknown>>; readonly costs: readonly string[] };
/** Runs the process as `by` until nothing is asked any more, and gives back everything it left. A customer interview is never made up, so the person says they do not have one yet. */
const walk = (dir: string, by: string, saved: SavedAnswers): Effect.Effect<Left, NaiveError, VentureServices> => Effect.gen(function* () {
  const asked: string[] = [];
  let ran = yield* startRun(program, dir, { saved });
  for (let i = 0; i < 40; i++) {
    const q = (yield* openQuestions(dir)).find((x) => !x.lacks?.later && !x.lacks?.told);
    if (q === undefined) break;
    const a = q.asks;
    asked.push(a.kind === "retry" ? `retry ${q.activity}: ${a.why}` : `${a.record.id}: ${a.fill.join(", ")}${a.record.back ? ` (sent back: ${a.record.back})` : ""}`);
    ran = yield* startRun(program, dir, { saved, answer: answerTo(q, a.kind === "retry" ? "end" : a.record.id === INTERVIEWS ? { answer: "reject", why: "TEST ONLY not yet" } : { answer: "confirm", fill: Object.fromEntries(a.fill.filter((k) => a.record.value[k] === undefined).map((k) => [k, word(k)])) }, by) });
  }
  const keeper = (yield* Keeper)(dir), live: Record<string, unknown> = {}, held: Record<string, unknown> = {};
  for (const place of [...typesOf(program), "operations/requests"]) {
    for (const r of yield* keeper.read(place)) live[`${place}/${r.id}`] = r.value;
    for (const r of yield* keeper.held(place)) held[`${place}/${r.id}`] = r.value;
  }
  // What each answer used, and not when or in which run, which differ between any two runs.
  const costs = (yield* keeper.runs.costs()).map((e) => `${e.step} ${e.attempt}: ${e.model}, ${e.tokens_in ?? "unknown"} in and ${e.tokens_out ?? "unknown"} out${e.estimate ? ", counted by Naive" : ""}`);
  return { ended: ran.kind === "ran" ? `${ran.trace.outcome}: ${ran.trace.why}` : ran.why, asked, live, held, costs };
});

const MARKETS = { "with a competitor": saved, "where nobody is found, which a person approves": nobody } as const;
type Market = keyof typeof MARKETS;
// Each walk is a program of its own, because a program reads its environment once.
if (process.argv[2] === "walk") {
  const [, , , market, dir] = process.argv, answers = MARKETS[market as Market];
  const left = await runPromise(dir ? walk(dir, "Test Person", answers) : signedIn((at) => walk(at, "test-person", answers)));
  await signOut();
  process.stdout.write(`\n${JSON.stringify(left)}\n`, () => process.exit(0));
  await new Promise(() => {});
}
const walked = (market: Market, dir: string, env: Readonly<Record<string, string>>): Promise<Left> => new Promise((done, fail) => {
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), "walk", market, dir], { env: { ...process.env, NODE_TEST_CONTEXT: undefined, ...env }, stdio: ["ignore", "pipe", "inherit"] });
  let out = "";
  child.stdout.setEncoding("utf8").on("data", (x: string) => { out += x; });
  child.on("close", () => { try { done(JSON.parse(out.trim().split("\n").at(-1)!) as Left); } catch { fail(new Error(`the walk ended with no word of what it left: ${out.slice(-1000)}`)); } });
});

const inFolder = (market: Market): Promise<Left> => {
  const dir = join(mkdtempSync(join(tmpdir(), "naive-same-")), "magnanimity");
  for (const [rel, v] of Object.entries({
    "venture.json": { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } },
    "people/people.json": { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: "Test Person", role: "founder" }], updated: "2026-12-25" },
  })) { const f = join(dir, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(v)); }
  return walked(market, dir, {});
};

const pg = await startPostgres();
after(() => { pg.stop(); });
const onPostgres = async (market: Market): Promise<Left> => {
  const db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "magnanimity", name: "Magnanimity" }, rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
    people: [{ id: "test-person", name: "Test Person", role: "founder", key: "test-key-founder" }],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  return walked(market, "", { NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db), NAIVE_KEY: "test-key-founder" });
};

/** What two runs may differ in: the run's own id, and how the person is named, by id or by name. */
const plain = (v: Left): unknown => JSON.parse(JSON.stringify(v).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "<run>").replaceAll("Test Person", "test-person"));

for (const market of Object.keys(MARKETS) as Market[]) test(`HP-6: 1.1.1 leaves the same records on a folder and on Postgres, in a market ${market}`, async () => {
  const [folder, postgres] = await Promise.all([inFolder(market), onPostgres(market)]);
  if (process.env["SHOW"]) console.log(JSON.stringify({ folder, postgres }, null, 1));
  assert.ok(folder.asked.some((q) => q.startsWith(INTERVIEWS)), JSON.stringify(folder.asked));
  assert.deepEqual(plain(postgres), plain(folder));
});
