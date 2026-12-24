#!/usr/bin/env node
// Try approving on your own machine: a new test database, test people, two changes that wait, and the page.
//   NAIVE_OWNER_URL=<a Postgres on this machine that may make databases> node packages/naive/src/interfaces/approve/local/local.ts
import { PgClient } from "@effect/sql-pg";
import { Config, Effect, Layer, Redacted } from "effect";
import { CannotRun } from "../../../core/effect/errors.ts";
import { out } from "../../../core/effect/print.ts";
import { Records, RecordsLive } from "../../../store/postgres/records.ts";
import { aiKeyOf, keyOf, makeWorld, WorldServer } from "./world.ts";

/** Two test changes from the test strategist's AI. They say that they are tests, because nobody decided them. */
export const TESTS = [
  { type: "icp", id: "test-customer", value: { id: "test-customer", who: "TEST ONLY: a made-up customer, to try approving", customer: "b2b", jobs: ["TEST: the first job", "TEST: the second job"] } },
  { type: "competitor", id: "test-competitor", value: { id: "test-competitor", name: "TEST ONLY competitor", kind: "competitor", offering: "TEST: something it offers", sources: [{ url: "https://competitor.example/", read: "2026-12-24" }] } },
] as const;

if (import.meta.url === `file://${process.argv[1]}`) {
  const { runCliEffect } = await import("../../../../../kernel/src/ports/run.ts");
  await runCliEffect(Layer.empty as Layer.Layer<never>, Effect.gen(function* () {
    const w = yield* makeWorld(Redacted.value(yield* Config.Redacted("NAIVE_OWNER_URL")), "naive_approve_local", 4340);
    yield* Effect.gen(function* () {
      const records = yield* Records, ai = yield* records.connect(aiKeyOf("test-strategist"));
      for (const t of TESTS) yield* records.change(ai, { ...t, base: 0, reads: [] });
    }).pipe(Effect.provide(RecordsLive.pipe(Layer.provide(PgClient.layer({ url: w.app })))));
    yield* out(`Everything here is a test. The page is at ${w.origin}, until Control C.

1. Add a passkey for the test owner:  ${w.origin}/local/passkey/test-owner
2. In another terminal:               NAIVE_APPROVE_URL=${w.origin} NAIVE_ACCESS=${keyOf("test-owner")} node packages/naive/src/interfaces/cli/naive.ts approve
   As their AI would:                 the same with NAIVE_ACCESS=${aiKeyOf("test-owner")}`);
    return yield* Layer.launch(WorldServer(w));
  }).pipe(Effect.mapError((e) => (e instanceof CannotRun ? e : new CannotRun({ message: e.message, cause: e })))));
}
