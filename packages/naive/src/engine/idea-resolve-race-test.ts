// Two commands on one idea at once (EE-271, EE-114): one has read the idea and is about to write, another lands, and
// then the first goes on. One idea grows into one business unless the person overrides, a resolution keeps what landed
// in venture.json meanwhile, and an idea someone just started is never rewritten.
//
//   node packages/naive/src/engine/idea-resolve-race-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { Deferred, Effect, Exit } from "effect";
import type { NaiveError } from "../core/effect/errors.ts";
import { nodeFs, readJson, VentureFs, type VentureFsShape } from "../core/effect/fs.ts";
import { runPromise } from "../core/effect/run.ts";
import type { FounderIdea, Venture } from "../records/types/records.d.ts";
import { withRecordLockEffect, writeRecordEffect } from "../store/record-write.ts";
import { newIdea } from "./idea.ts";
import { resolveIdeaEffect } from "./idea-resolve.ts";

for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, v);
type Op = (...args: unknown[]) => Effect.Effect<unknown, unknown>;
type Doing<A> = Effect.Effect<A, NaiveError, "kernel/Files">;
const MUTATES = new Set(["writeText", "append", "createExclusive", "rename", "remove", "link"]);

/** Stops `slow` when it is about to change its first file under `at`, runs `quick` from start to end, then lets `slow` go on. */
const during = <A, B>(slow: Doing<A>, quick: Doing<B>, at = "") => runPromise(Effect.gen(function* () {
  const aboutToWrite = yield* Deferred.make<void>();
  const quickDone = yield* Deferred.make<void>();
  const paused = Object.fromEntries(Object.entries(nodeFs).map(([op, f]) => [op, (...args: unknown[]) => MUTATES.has(op) && String(args[0]).startsWith(at)
    ? Deferred.succeed(aboutToWrite, undefined).pipe(Effect.andThen(Deferred.await(quickDone).pipe(Effect.timeoutOption("3 seconds"))), Effect.andThen((f as Op)(...args)))
    : (f as Op)(...args)])) as unknown as VentureFsShape;
  return yield* Effect.all([
    Effect.exit(slow.pipe(Effect.provideService(VentureFs, paused))),
    Deferred.await(aboutToWrite).pipe(Effect.andThen(Effect.exit(quick)), Effect.tap(() => Deferred.succeed(quickDone, undefined))),
  ], { concurrency: "unbounded" });
}));

const IDEA = "people/p-1/ideas/avocados.json";
const said = (e: Exit.Exit<unknown, unknown>): string => (Exit.isSuccess(e) ? "" : String(e.cause));

/** A workspace with one idea of p-1, whose industry and ambition they confirmed, and businesses to resolve it into. */
function workspace(...businesses: readonly string[]) {
  const ws = mkdtempSync(join(tmpdir(), "idea-resolve-race-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(join(ws, rel, ".."), { recursive: true }); writeFileSync(join(ws, rel), JSON.stringify(v, null, 2) + "\n"); };
  const json = (rel: string): unknown => JSON.parse(readFileSync(join(ws, rel), "utf8"));
  put("naive-workspace.json", { schema: "everything-ecosystem", name: "W", ventures: businesses });
  put(IDEA, { id: "avocados", text: "Avocados near Austin", captured: "2026-12-01", status: "open" });
  const confirmed = { confidence: 1, source: "person", confirmed: true, confirmed_by: "p-1", confirmed_at: "2026-12-01T00:00:00Z" };
  put(IDEA.replace(/\.json$/, ".profile.json"), { idea: "avocados", slots: { industry: { value: { system: "naics", code: "11" }, ...confirmed }, ambition: { value: "lifestyle", ...confirmed } } });
  for (const b of businesses) {
    const init = spawnSync(process.execPath, [join(import.meta.dirname, "init-venture.ts"), join(ws, b), b], { encoding: "utf8" });
    assert.equal(init.status, 0, init.stderr);
    put(`${b}/people/people.json`, { venture: b, mode: "solo", people: [{ id: "founder", name: "Torian", role: "founder" }] });
  }
  return {
    ws,
    idea: () => json(IDEA) as FounderIdea,
    venture: (b: string) => json(`${b}/venture.json`) as Venture & Record<string, unknown>,
    lines: (): number => (existsSync(join(ws, "provenance.jsonl")) ? readFileSync(join(ws, "provenance.jsonl"), "utf8").trim().split("\n").length : 0),
    into: (b: string, over: { override?: boolean; why?: string } = {}) => resolveIdeaEffect(ws, { idea: "avocados", venture: join(ws, b), by: "Torian", ...over }),
  };
}

test("EE-271: two resolutions at once, and one idea is resolved into one business", async () => {
  const { into, idea, lines, venture } = workspace("one", "two");
  const [slow, quick] = await during(into("one"), into("two"));
  assert.equal([slow, quick].filter(Exit.isSuccess).length, 1, "one of the two lands");
  const [won, lost] = Exit.isSuccess(slow) ? ["one", "two"] : ["two", "one"];
  assert.match(said(slow) + said(quick), /was resolved into/, "the other is told where the idea went");
  assert.equal(idea().resolved?.venture, won);
  assert.equal(lines(), 1, "one provenance line");
  assert.equal(venture(won).ambition, "lifestyle");
  assert.equal(venture(lost).ambition, undefined, "a business the idea did not grow into is not seeded");
});

test("EE-271: an override that lost the race keeps the resolution it replaced", async () => {
  const { into, idea } = workspace("one", "two");
  const [slow, quick] = await during(into("one", { override: true, why: "it is the first business" }), into("two"));
  assert.ok(Exit.isSuccess(slow), said(slow));
  if (Exit.isSuccess(quick)) assert.equal(idea().resolved?.replaces?.venture, "two");
  else assert.match(said(quick), /was resolved into/);
  assert.equal(idea().resolved?.venture, "one");
});

test("EE-279: seeding a business keeps what landed in venture.json meanwhile", async () => {
  const { ws, into, venture } = workspace("one");
  const dir = join(ws, "one");
  const rename = withRecordLockEffect(dir, "venture.json", Effect.gen(function* () {
    const now = (yield* readJson(join(dir, "venture.json"))) as Venture;
    return yield* writeRecordEffect(dir, "venture.json", { ...now, name: "Avocado House" }, { agent: { kind: "person", id: "Torian" }, note: "renamed" });
  }));
  const [slow, quick] = await during(into("one"), rename, dir);
  assert.ok(Exit.isSuccess(slow) && Exit.isSuccess(quick), said(slow) + said(quick));
  assert.equal(venture("one").name, "Avocado House");
  assert.equal(venture("one").ambition, "lifestyle");
});

test("EE-114: two new ideas under one id at once, and the first one's words stand", async () => {
  const { ws, lines } = workspace();
  const start = (words: string) => newIdea(ws, { idea: "lemons", by: "p-1", words });
  const [slow, quick] = await during(start("Lemons by post"), start("Lemons at the market"));
  assert.equal([slow, quick].filter(Exit.isSuccess).length, 1, "one of the two lands");
  assert.match(said(slow) + said(quick), /already holds an idea/);
  const kept = JSON.parse(readFileSync(join(ws, "people/p-1/ideas/lemons.json"), "utf8")) as FounderIdea;
  assert.equal(kept.text, Exit.isSuccess(slow) ? "Lemons by post" : "Lemons at the market");
  assert.equal(lines(), 1);
});
