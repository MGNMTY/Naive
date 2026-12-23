// Acceptance tests for schema-migrations.ts (B1 R5, VersionPin.tla vp-nomigration.cfg).
import assert from "node:assert/strict";
import { test } from "node:test";
import type { RecordMigration, RecordSchemaVersion } from "./schema-version.ts";
import { checkSchemaCatalog } from "./schema-migrations.ts";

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
    },
  },
};

const budgetV1ToV2: RecordMigration = {
  type: "finance/budget",
  from: 1,
  to: 2,
  description: "Split budget.limit into amount and currency",
  migrate: (rec) => {
    const { limit, ...rest } = rec;
    return { ...rest, amount: typeof limit === "number" ? limit : 0, currency: "USD" };
  },
};

test("checkSchemaCatalog refuses breaking change without migration and passes with unbroken v -> v + 1 chain", () => {
  const bad = checkSchemaCatalog([budgetV1], [budgetV2], []);
  assert.equal(bad.ok, false);
  assert.equal(bad.checked, 1);
  assert.equal(bad.findings.length, 1);
  assert.equal(bad.findings[0]?.type, "finance/budget");

  const good = checkSchemaCatalog([budgetV1], [budgetV2], [budgetV1ToV2]);
  assert.equal(good.ok, true);
  assert.equal(good.checked, 1);
  assert.equal(good.findings.length, 0);
});

test("checkSchemaCatalog allows non-breaking additive optional property and flags removed record types", () => {
  const additive: RecordSchemaVersion = {
    type: "finance/budget",
    version: 1,
    schema: {
      ...budgetV1.schema,
      properties: { ...budgetV1.schema.properties, notes: { type: "string" } },
    },
  };
  assert.equal(checkSchemaCatalog([budgetV1], [additive], []).ok, true);

  const removed = checkSchemaCatalog([budgetV1], [], []);
  assert.equal(removed.ok, false);
  assert.equal(removed.findings.length, 1);
  assert.match(removed.findings[0]?.reasons[0] ?? "", /removed/);
});

test("a const is a list of one: a list that still holds it breaks nothing, and one that lost it does", () => {
  const key = (alg: object): RecordSchemaVersion => ({ type: "signing-key", version: 1, schema: { type: "object", properties: { alg } } });
  assert.deepEqual(checkSchemaCatalog([key({ const: "ed25519" })], [key({ enum: ["ed25519", "webauthn"] })], []).findings, []);
  assert.equal(checkSchemaCatalog([key({ const: "ed25519" })], [key({ enum: ["webauthn"] })], []).ok, false);
  assert.equal(checkSchemaCatalog([key({ enum: ["ed25519", "webauthn"] })], [key({ const: "ed25519" })], []).ok, false);
  assert.equal(checkSchemaCatalog([key({ type: "string" })], [key({ const: "ed25519" })], []).ok, false);
});
