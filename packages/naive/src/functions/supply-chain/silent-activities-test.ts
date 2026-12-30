// What Supply Chain's silent activities should write (./silent-activities.ts), asked of the real programs on a real
// Postgres. Each case (./silent-activities-cases.ts) keeps some records, runs the one activity through the real runner,
// and reads back every version of every record the business then has. A case that
// expects nothing counts only once its activity has written something in another case, so an activity with no task fails.
//   - Every activity runs a second time and must leave no more than before.
//   - Where a record changes or is taken back between two runs, both runs are read.
//   - Where a person answers what was written, the next run must leave that record exactly as the person left it.
//   node packages/naive/src/functions/supply-chain/silent-activities-test.ts [activity]
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { onPostgres } from "../../engine/program/postgres-keeper.ts";
import type { Facts, Program } from "../../engine/program/program.ts";
import { startRun } from "../../engine/program/start.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";
import { programs } from "./programs.ts";
import { CASES, good, TRIALS, type Case, type Left, type Row } from "./silent-activities-cases.ts";
import { SILENT } from "./silent-activities.ts";
import "../../router/router.ts";

const TODAY = "2026-01-15T12:00:00.000Z";
/** How a case goes on after its first run: nothing changes, a record moves, or a person answers. */
type Play = Case & { readonly answer?: "approved" | "rejected" | "retired" | "decided" };

let pass = 0, fail = 0;
const ok = (holds: boolean, says: string, saw = ""): void => {
  if (holds) { pass += 1; console.log(`pass  ${says}`); } else { fail += 1; console.log(`FAIL  ${says}${saw ? `\n      ${saw}` : ""}`); }
};

/** The process with one activity in it, which takes the ones before it as met. Its tasks, guard and check are the real ones. */
const alone = (activity: string): Program => {
  const p = programs.find((x) => activity.startsWith(`${x.id}.`)), a = p?.activities[activity];
  if (!p || !a) throw new Error(`no program holds ${activity}`);
  const before = (f: Facts): Facts => ({ ...f, met: new Set([...f.met, ...Object.keys(p.activities).filter((x) => x !== activity)]) });
  const written = Object.keys(a.tasks).length > 0;
  return { ...p, activities: { [activity]: written ? { ...a, entry: { ...a.entry, needs: [], holds: (f: Facts) => a.entry.holds(before(f)) } } : a } };
};

const pg = await startPostgres(), db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.provide(NodeFs)));
await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
const dir = mkdtempSync(join(tmpdir(), "naive-silent-"));
writeFileSync(join(dir, "naive.config.json"), "{}");
Object.assign(process.env, { NAIVE_NOW: TODAY, NAIVE_JOBS_URL: pg.url("naive_jobs", db) });
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));

const held = await app.runPromise(Effect.context<Layer.Success<typeof RecordsLive> | Layer.Success<ReturnType<typeof PgClient.layer>>>());

type Kept = { readonly type: string; readonly id: string; readonly n: number; readonly value: Row };
/** Every record the business has at its newest version, of any type, and every draft. */
const everything = (key: string): Promise<readonly Kept[]> => app.runPromise(Effect.gen(function* () {
  const r = yield* Records, sql = yield* SqlClient.SqlClient, who = yield* r.connect(key);
  const kept = yield* r.as(who, sql<Kept>`select distinct on (type, id) type, id, n, value from version order by type, id, n desc`);
  const waiting = yield* r.waiting(who);
  return [...kept, ...waiting.map((d) => ({ type: `draft of ${d.type}`, id: d.id, n: d.rev, value: d.value as Row }))];
}));

/** What is wrong with what one run left, or null: records it should not have touched, then each record it owes. */
const wrong = (activity: string, before: readonly Kept[], after: readonly Kept[], leaves: readonly Left[], beside: (_id: string) => boolean = () => false): string | null => {
  const spec = SILENT.find((s) => s.activity === activity), type = spec?.writes.id ?? "";
  const was = new Map(before.map((r) => [`${r.type}/${r.id}`, r]));
  const touched = after.filter((r) => { const b = was.get(`${r.type}/${r.id}`); return b !== undefined && !isDeepStrictEqual(b, r); }).map((r) => `${r.type}/${r.id}`);
  if (touched.length) return `it wrote over ${touched.join(", ")}`;
  const made = after.filter((r) => !was.has(`${r.type}/${r.id}`));
  const owed = leaves.filter((l) => !was.has(`${type}/${l.id}`));
  const extra = made.filter((r) => r.type !== type || !(owed.some((l) => l.id === r.id) || beside(r.id))).map((r) => `${r.type}/${r.id}`);
  if (extra.length) return `it also wrote ${extra.join(", ")}`;
  for (const l of owed) {
    const kept = made.find((x) => x.id === l.id), r = kept?.value;
    if (!r) return `no ${type} ${l.id} was written`;
    if (kept.n !== 1) return `${l.id} was written ${kept.n} times`;
    const own: readonly string[] = type === "request" ? ["from", "wants", "raised"] : [];
    const unasked = Object.keys(r).filter((k) => !["id", "status", ...own, ...Object.keys(spec?.holds ?? {})].includes(k));
    if (unasked.length) return `${l.id} also says ${unasked.join(", ")}, which the specification does not`;
    if (type === "request" && (r["from"] !== activity || r["status"] !== "requested" || r["wants"] !== l.wants)) return `${l.id} is from ${String(r["from"])}, wants ${String(r["wants"])} and is ${String(r["status"])}`;
    const options = (r["options"] as readonly string[] | undefined) ?? [];
    if (type === "decision-record" && (r["status"] !== "open" || !isDeepStrictEqual(options.map((o) => o.toLowerCase()), l.options?.map((o) => o.toLowerCase())))) return `${l.id} is ${String(r["status"])} with options ${JSON.stringify(options)}`;
    if (type === "request" && !isDeepStrictEqual([...(r["basis"] as readonly string[] | undefined) ?? []].toSorted(), [...l.basis ?? []].toSorted())) return `${l.id} rests on ${JSON.stringify(r["basis"])} and not on ${(l.basis ?? []).join(", ")}`;
    if (type === "forecast") {
      const lines = r["lines"] as readonly { readonly period: string; readonly product: string; readonly quantity: number; readonly measure: string }[], months = lines.map((x) => x.period).toSorted();
      if (r["status"] !== "draft" || r["kind"] !== "demand" || r["scenario"] !== "base" || lines.some((x) => x.measure !== "units")) return `${l.id} is a ${String(r["status"])} forecast of ${String(r["kind"])}, scenario ${String(r["scenario"])}`;
      if (!isDeepStrictEqual(lines.map((x) => [x.period, x.product, x.quantity]), l.lines)) return `${l.id} forecasts ${JSON.stringify(lines)} and not ${JSON.stringify(l.lines)}`;
      const [year = 0, month = 0] = (months.at(-1) ?? "").split("-").map(Number), last = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
      if (r["period_start"] !== `${months[0]}-01` || r["period_end"] !== last) return `${l.id} runs from ${String(r["period_start"])} to ${String(r["period_end"])}, which its months do not`;
      const rests = [...new Set((r["assumptions"] as readonly string[]).join("\n").match(/\b(?:forecast|sales-order)\/[\w-]+/g) ?? [])].toSorted();
      if (!isDeepStrictEqual(rests, [...l.basis ?? []].toSorted())) return `${l.id} rests on ${JSON.stringify(rests)} and not on ${(l.basis ?? []).join(", ")}`;
    }
    const empty = Object.keys(spec?.holds ?? {}).filter((k) => !r[k]);
    if (empty.length) return `${l.id} has no ${empty.join(", ")}`;
    const words = [r["about"], r["question"], r["note"], ...options, ...(r["assumptions"] as readonly string[] | undefined) ?? []].filter(Boolean).join("\n");
    const unsaid = l.says.filter((x) => !x.test(words));
    if (unsaid.length) return `${l.id} does not say ${unsaid.join(" or ")}: ${words}`;
    const loose = [...words.replaceAll(/\d{4}-\d{2}(-\d{2})?/g, " ").replaceAll(/[\w-]*[A-Za-z_-]\d[\w-]*/g, " ").matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0])).filter((x) => !(l.figures ?? []).includes(x));
    if (loose.length) return `${l.id} gives a figure nothing supports, ${loose.join(", ")}: ${words}`;
  }
  return null;
};

/** Keeps the given records in a test business of the case's own, plays its runs, and says what was wrong with any of them. */
const play = async (c: Play, n: number): Promise<{ readonly problem: string | null; readonly why: string; readonly wrote: boolean }> => {
  const key = `test-key-${n}`;
  await pg.sql(db, found({
    business: { id: `test-business-${n}`, name: "Test Business" }, people: [{ id: `test-person-${n}`, name: "Test Person", role: "founder", key }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  }));
  const keep = (rows: Readonly<Record<string, Row>>, over: readonly Kept[] = []) => app.runPromise(Effect.gen(function* () {
    const r = yield* Records, who = yield* r.connect(key);
    for (const [at, value] of Object.entries(rows)) {
      const [type = "", id = ""] = at.split("/");
      yield* r.change(who, { type, id, base: over.find((x) => x.type === type && x.id === id)?.n ?? 0, value: { id, ...value }, reads: [] });
    }
  }));
  const takeBack = (at: string, over: readonly Kept[]) => app.runPromise(Effect.gen(function* () {
    const r = yield* Records, sql = yield* SqlClient.SqlClient, who = yield* r.connect(key), [type = "", id = ""] = at.split("/");
    yield* r.as(who, sql`select take_back(${type}, ${id}, ${over.find((x) => x.type === type && x.id === id)?.n ?? 0}, 'test only')`);
  }));
  let why = "";
  const goes = async (): Promise<readonly Kept[]> => {
    why = await runPromise(onPostgres(key, () => startRun(alone(c.activity), dir, { saved: {} })).pipe(Effect.provideContext(held),
      Effect.map((s) => s.kind === "under-way" ? s.why : `${s.trace.outcome}: ${s.trace.why}`), Effect.catch((e) => Effect.succeed(`refused: ${e.message}`))));
    return everything(key);
  };
  await keep(c.given);
  const given = await everything(key), one = await goes();
  const said = (problem: string | null) => ({ problem, why, wrote: problem === null && one.length > given.length });
  const early = wrong(c.activity, given, one, c.leaves);
  if (early !== null) return said(early);
  if (c.then) {
    if (c.then.change) await keep(c.then.change, one);
    if (c.then.takeBack) await takeBack(c.then.takeBack, one);
    const moved = await everything(key), two = await goes(), late = wrong(c.activity, moved, two, c.then.leaves);
    if (late !== null) return said(`after the change, ${late}`);
  }
  if (c.answer) {
    const made = one.filter((r) => !given.some((g) => g.type === r.type && g.id === r.id));
    const by = { status: c.answer, ...(c.answer === "decided" ? { decided_by: "test-person", decided_at: TODAY } : {}) };
    // A draft forecast goes to a person before it is approved, never straight there.
    const steps = c.answer === "approved" && made.some((r) => r.type === "forecast");
    if (steps) await keep(Object.fromEntries(made.map((r) => [`${r.type}/${r.id}`, { ...r.value, status: "in-review" }])), one);
    await keep(Object.fromEntries(made.map((r) => [`${r.type}/${r.id}`, { ...r.value, ...by, ...(c.answer === "decided" ? { answer: (r.value["options"] as readonly string[])[0] } : {}) }])), steps ? await everything(key) : one);
    const answered = await everything(key), two = await goes();
    const late = wrong(c.activity, answered, two, c.leaves, (id) => made.some((m) => id.startsWith(m.id)));
    if (late !== null) return said(`after a person answered, ${late}`);
    return said(null);
  }
  const last = await everything(key), again = await goes(), more = wrong(c.activity, last, again, []);
  return said(more === null ? null : `run once more, ${more}`);
};

const ANSWERS = { request: ["approved", "rejected"], forecast: ["approved", "retired"], "decision-record": ["decided"] } as const;
const ANSWERED: readonly Play[] = SILENT.flatMap((s) => (ANSWERS[s.writes.id as keyof typeof ANSWERS]).map((answer) => ({ ...good(s.activity), says: `what it wrote is ${answer} by a person`, answer })));
const only = process.argv[2], cases: readonly Play[] = [...CASES, ...TRIALS, ...ANSWERED].filter((c) => !only || c.activity === only), wrote = new Set<string>();
const played: { readonly c: Play; readonly problem: string | null; readonly why: string }[] = [];
for (const [n, c] of cases.entries()) {
  const p = await play(c, n);
  if (p.wrote) wrote.add(c.activity);
  played.push({ c, problem: p.problem, why: p.why });
}
for (const { c, problem, why } of played) {
  const idle = problem === null && !wrote.has(c.activity) ? "it has never written anything, so writing nothing here proves nothing" : problem;
  ok(idle === null, `${c.activity} ${c.says}`, `${idle ?? ""} (the run: ${why.slice(0, 160)})`);
}
console.log(`${pass} pass, ${fail} fail; ${wrote.size} of the ${new Set(cases.map((c) => c.activity)).size} activities write what they should`);
await app.dispose();
await pg.stop();
if (fail > 0) process.exitCode = 1;
