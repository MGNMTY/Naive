// Acceptance tests for B1 R5 version pinning (docs/master/B1-levels-0-to-6/models/version-pin/VersionPin.tla).
// Covers vp-design.cfg, vp-nomigration.cfg, vp-noupcast.cfg, vp-noguard.cfg, vp-nocachekey.cfg, and B1 section 7.1.

import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import {
  checkSchemaEvolution,
  isBreakingChange,
  validateAgainstSchema,
  type RecordMigration,
  type RecordSchemaVersion,
} from "../../records/schema-version.ts";
import {
  canRetireVersion,
  codeHash,
  derivedCacheKey,
  endPinnedRun,
  initVersionPinState,
  publishSchemaVersion,
  readDerived,
  retireVersion,
  startPinnedRun,
  writeThroughDoor,
} from "./version-pin.ts";

const budgetV1: RecordSchemaVersion = {
  type: "finance/budget",
  version: 1,
  schema: {
    type: "object",
    required: ["limit", "period"],
    additionalProperties: false,
    properties: {
      limit: { type: "number" },
      period: { type: "string" },
      schema_version: { type: "number" },
    },
  },
};

const budgetV2: RecordSchemaVersion = {
  type: "finance/budget",
  version: 2,
  schema: {
    type: "object",
    required: ["amount", "currency", "period"],
    additionalProperties: false,
    properties: {
      amount: { type: "number" },
      currency: { type: "string" },
      period: { type: "string" },
      schema_version: { type: "number" },
    },
  },
};

const budgetV1ToV2: RecordMigration = {
  type: "finance/budget",
  from: 1,
  to: 2,
  description: "Split budget.limit into amount and currency (USD default)",
  migrate: (rec) => {
    const { limit, ...rest } = rec;
    return {
      ...rest,
      amount: typeof limit === "number" ? limit : 0,
      currency: "USD",
    };
  },
};

test("B1 7.1 (vp-design.cfg): budget v1 -> v2 while Finance 9.2.1 run waits on founder", async () => {
  let state = initVersionPinState({ current: 1, schemas: [budgetV1] });

  // An initial v1 budget is stored by a prior run on v1.
  const r0 = startPinnedRun(state, "run-9.2.1-prior");
  state = r0.state;
  const w0 = await Effect.runPromise(
    writeThroughDoor(state, {
      runId: "run-9.2.1-prior",
      recordId: "budget-q1",
      type: "finance/budget",
      payload: { limit: 50000, period: "2026-Q1" },
    }),
  );
  state = endPinnedRun(w0.state, "run-9.2.1-prior");

  // Finance 9.2.1 run starts pinned to v1 and waits on the founder.
  const r1 = startPinnedRun(state, "run-9.2.1-waiting");
  state = r1.state;
  assert.equal(r1.pinnedVersion, 1);

  // Release publishes v2 with pure v1 -> v2 migration.
  state = await Effect.runPromise(publishSchemaVersion(state, budgetV2, [budgetV1ToV2]));
  assert.equal(state.current, 2);
  assert.ok(state.loaded.has(1), "v1 stays loaded while a live run is pinned to it");
  assert.ok(state.loaded.has(2), "v2 is loaded");

  // Stored budget-q1 was migrated to v2 shape, and prior timeline lines were not mutated.
  const migratedStored = state.records.get("budget-q1");
  assert.ok(migratedStored);
  assert.equal(migratedStored.version, 2);
  assert.deepEqual(validateAgainstSchema(migratedStored.data, budgetV2.schema), []);
  assert.equal(migratedStored.data.amount, 50000);
  assert.equal(migratedStored.data.currency, "USD");
  const migrationLine = state.timeline.find((e) => e.kind === "schema-migration");
  assert.ok(migrationLine, "timeline records the schema migration act");
  assert.equal(migrationLine.from, 1);
  assert.equal(migrationLine.to, 2);
  assert.deepEqual(migrationLine.migratedIds, ["budget-q1"]);
  assert.equal(state.timeline[0]?.kind, "record");
  assert.equal(state.timeline[0]?.version, 1, "original v1 timeline entry is preserved append-only");

  // Retiring v1 while run-9.2.1-waiting is still live is refused.
  const retireEarly = await Effect.runPromise(Effect.flip(retireVersion(state, 1)));
  assert.equal(retireEarly._tag, "VersionInUse");
  assert.deepEqual(retireEarly.liveRuns, ["run-9.2.1-waiting"]);

  // Founder confirms draft; resumed v1 run writes finance/budget in v1 shape with basedOn.
  const w1 = await Effect.runPromise(
    writeThroughDoor(state, {
      runId: "run-9.2.1-waiting",
      recordId: "budget-q2",
      type: "finance/budget",
      payload: { limit: 75000, period: "2026-Q2" },
      basedOn: "sha256:draft-q2",
    }),
  );
  state = w1.state;
  assert.equal(w1.migratedFrom, 1);
  assert.equal(w1.stored.version, 2);
  assert.equal(w1.stored.basedOn, "sha256:draft-q2", "basedOn is preserved across door write-migration");
  assert.equal(w1.stored.data.amount, 75000);
  assert.equal(w1.stored.data.currency, "USD");
  assert.deepEqual(validateAgainstSchema(w1.stored.data, budgetV2.schema), []);

  // Run ends; now no run pins v1, so the retire guard allows unloading v1.
  state = endPinnedRun(state, "run-9.2.1-waiting");
  assert.equal(canRetireVersion(state, 1).allowed, true);
  state = await Effect.runPromise(retireVersion(state, 1));
  assert.equal(state.loaded.has(1), false);
  assert.equal(state.loaded.has(2), true);
});

test("vp-nomigration.cfg: breaking schema change without migration is refused; additive optional passes", async () => {
  assert.equal(isBreakingChange(budgetV1.schema, budgetV2.schema), true);

  // Missing migration fails evolution check and catalog CI check.
  const evoBad = checkSchemaEvolution(budgetV1, budgetV2, []);
  assert.equal(evoBad.ok, false);
  assert.ok(evoBad.reasons.length > 0);

  // Publishing without a migration fails closed with BreakingSchemaChange.
  const state = initVersionPinState({ current: 1, schemas: [budgetV1] });
  const pubBad = await Effect.runPromise(Effect.flip(publishSchemaVersion(state, budgetV2, [])));
  assert.equal(pubBad._tag, "BreakingSchemaChange");

  // With the pure v1 -> v2 migration, evolution check passes.
  const evoGood = checkSchemaEvolution(budgetV1, budgetV2, [budgetV1ToV2]);
  assert.equal(evoGood.ok, true);

  // Additive optional property is non-breaking and requires no migration.
  const budgetV1Optional: RecordSchemaVersion = {
    type: "finance/budget",
    version: 1,
    schema: {
      ...budgetV1.schema,
      properties: {
        ...budgetV1.schema.properties,
        notes: { type: "string" },
      },
    },
  };
  assert.equal(isBreakingChange(budgetV1.schema, budgetV1Optional.schema), false);
  const evoAdditive = checkSchemaEvolution(budgetV1, budgetV1Optional, []);
  assert.equal(evoAdditive.ok, true);
});

test("vp-noupcast.cfg: door write-migration enforces RecordReadable and rejects unloaded versions", async () => {
  let state = initVersionPinState({ current: 1, schemas: [budgetV1] });
  const r1 = startPinnedRun(state, "run-v1");
  state = r1.state;
  state = await Effect.runPromise(publishSchemaVersion(state, budgetV2, [budgetV1ToV2]));

  // Write from pinned v1 run is upcasted to v2 before storing.
  const res = await Effect.runPromise(
    writeThroughDoor(state, {
      runId: "run-v1",
      recordId: "budget-q3",
      type: "finance/budget",
      payload: { limit: 12000, period: "2026-Q3" },
      basedOn: "sha256:base-q3",
    }),
  );
  assert.equal(res.stored.version, 2);
  assert.equal(res.stored.basedOn, "sha256:base-q3");
  assert.deepEqual(validateAgainstSchema(res.stored.data, budgetV2.schema), []);

  // Write from an unknown / unloaded run fails with VersionNotLoaded.
  const badRun = await Effect.runPromise(
    Effect.flip(
      writeThroughDoor(res.state, {
        runId: "run-unknown",
        recordId: "budget-bad",
        type: "finance/budget",
        payload: { limit: 10, period: "2026-Q4" },
      }),
    ),
  );
  assert.equal(badRun._tag, "VersionNotLoaded");
});

test("vp-noguard.cfg: retire guard blocks unloading v1 while any run pins v1 and never unloads current", async () => {
  let state = initVersionPinState({ current: 1, schemas: [budgetV1] });
  state = startPinnedRun(state, "run-a").state;
  state = startPinnedRun(state, "run-b").state;
  state = await Effect.runPromise(publishSchemaVersion(state, budgetV2, [budgetV1ToV2]));

  // Ending only run-a still blocks retiring v1 because run-b pins v1.
  state = endPinnedRun(state, "run-a");
  const checkMid = canRetireVersion(state, 1);
  assert.equal(checkMid.allowed, false);
  if (!checkMid.allowed) assert.deepEqual(checkMid.liveRuns, ["run-b"]);

  const failMid = await Effect.runPromise(Effect.flip(retireVersion(state, 1)));
  assert.equal(failMid._tag, "VersionInUse");

  // Ending run-b allows retiring v1.
  state = endPinnedRun(state, "run-b");
  state = await Effect.runPromise(retireVersion(state, 1));
  assert.equal(state.loaded.has(1), false);

  // Current version (v2) can never be retired.
  const checkCurrent = canRetireVersion(state, 2);
  assert.equal(checkCurrent.allowed, false);
  const failCurrent = await Effect.runPromise(Effect.flip(retireVersion(state, 2)));
  assert.equal(failCurrent._tag, "VersionInUse");
});

test("vp-nocachekey.cfg: derived cache key includes module code hash so code changes recompute", () => {
  let state = initVersionPinState({ current: 1, schemas: [budgetV1] });
  const moduleV1 = "export const runway = (cash, burn) => cash / burn;";
  const moduleV2 = "export const runway = (cash, burn) => Math.floor(cash / burn);";
  const h1 = codeHash(moduleV1);
  const h2 = codeHash(moduleV2);
  assert.notEqual(h1, h2);
  assert.equal(derivedCacheKey("finance/runway", "in-1", h1), `finance/runway@${h1}:in-1`);

  let calls = 0;
  const first = readDerived(state, {
    moduleId: "finance/runway",
    inputsHash: "in-1",
    moduleSource: moduleV1,
    compute: () => {
      calls++;
      return 12.5;
    },
  });
  state = first.state;
  assert.equal(first.hit, false);
  assert.equal(first.value, 12.5);
  assert.equal(calls, 1);

  // Same code + same inputs hits cache.
  const second = readDerived(state, {
    moduleId: "finance/runway",
    inputsHash: "in-1",
    moduleSource: moduleV1,
    compute: () => {
      calls++;
      return 999;
    },
  });
  state = second.state;
  assert.equal(second.hit, true);
  assert.equal(second.value, 12.5);
  assert.equal(calls, 1);

  // Changed derived-module code recomputes instead of serving stale v1 cache value.
  const third = readDerived(state, {
    moduleId: "finance/runway",
    inputsHash: "in-1",
    moduleSource: moduleV2,
    compute: () => {
      calls++;
      return 12;
    },
  });
  assert.equal(third.hit, false);
  assert.equal(third.value, 12);
  assert.equal(calls, 2);
});
