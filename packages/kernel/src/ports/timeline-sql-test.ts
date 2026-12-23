// The SQL adapter over node:sqlite: the frozen contract, the cases of `sqlTimelineCases`, and a process killed inside its
// transaction. The same contract and cases run inside a Durable Object through `durableSql`.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { nodeSql } from "./sql-node.ts";
import { type DurableStorage, durableSql, SqlStore } from "./sql.ts";
import { act, timelineContract } from "./timeline-contract.ts";
import { sqlTimelineCases } from "./timeline-sql-cases.ts";
import { sqlTimeline } from "./timeline-sql.ts";
import { Timeline } from "./timeline.ts";

const [, , killIn] = process.argv;
if (killIn !== undefined) await Effect.runPromise(killedInAppend(killIn));
else {
  // A new layer each time, because Effect builds one layer once and a restored host's store is another one.
  for (const [what, run] of timelineContract((from) => sqlTimeline(from).pipe(Layer.provide(nodeSql(":memory:"))))) test(`node:sqlite: ${what}`, () => Effect.runPromise(run));
  for (const [what, run] of sqlTimelineCases(nodeSql(":memory:"))) test(`node:sqlite: ${what}`, () => Effect.runPromise(run));

  test("node:sqlite: a process killed inside its transaction leaves the head it started from, and the act then lands", () => {
    const dir = mkdtempSync(join(tmpdir(), "timeline-sql-")), file = join(dir, "box.sqlite");
    try {
      const child = spawnSync(process.execPath, ["--no-warnings", import.meta.filename, file], { encoding: "utf8" });
      assert.equal(child.signal, "SIGKILL", child.stderr);
      assert.equal(child.stdout, "written, not committed\n");
      return Effect.runPromise(Effect.gen(function* () {
        const t = yield* Timeline;
        assert.deepEqual((yield* t.read(0)).map((l) => l.envelope.id), ["kept"]);
        assert.equal((yield* t.append(act("lost", { entryclass: "observation" }), 1)).seq, 2);
      }).pipe(Effect.provide(sqlTimeline().pipe(Layer.provide(nodeSql(file)))))).finally(() => rmSync(dir, { recursive: true }));
    } catch (e) { rmSync(dir, { recursive: true, force: true }); throw e; }
  });

  test("a Durable Object's storage: statements go to sql.exec, a transaction to transactionSync, and a throw comes back as an error", () => Effect.runPromise(Effect.gen(function* () {
    const asked: unknown[] = [];
    const storage: DurableStorage = {
      sql: { exec: (text, ...values) => { asked.push([text, ...values]); return { toArray: () => [{ n: 1 }] }; } },
      transactionSync: (body) => { asked.push("begin"); try { return body(); } finally { asked.push("end"); } },
    };
    const store = yield* SqlStore.pipe(Effect.provide(durableSql(storage)));
    assert.deepEqual(yield* store.transact((sql) => sql("SELECT ? AS n", 1)), [{ n: 1 }]);
    assert.deepEqual(asked, ["begin", ["SELECT ? AS n", 1], "end"]);
    assert.equal((yield* Effect.flip(store.transact(() => { throw new Error("no"); })))._tag, "SqlError");
  })));
}

/** Lands one line, then stops this process after the next one's rows are written and before they are committed. */
function killedInAppend(file: string) {
  return Effect.gen(function* () {
    const store = yield* SqlStore;
    yield* (yield* Timeline.pipe(Effect.provide(sqlTimeline()))).append(act("kept", { entryclass: "observation" }), 0);
    const dying: typeof SqlStore.Service = { transact: (body) => store.transact((sql) => {
      const out = body(sql);
      if (Number(sql("SELECT count(*) AS n FROM line")[0]?.["n"]) === 2) {
        process.stdout.write("written, not committed\n");
        process.kill(process.pid, "SIGKILL");
      }
      return out;
    }) };
    yield* (yield* Timeline.pipe(Effect.provide(sqlTimeline().pipe(Layer.provide(Layer.succeed(SqlStore, dying)))))).append(act("lost", { entryclass: "observation" }), 1);
  }).pipe(Effect.provide(nodeSql(file)));
}
