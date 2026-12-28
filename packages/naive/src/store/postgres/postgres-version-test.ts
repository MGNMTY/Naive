// The database tests run on the Postgres version Naive runs on, and refuse any other with a reason a person can act on.
//
//   node packages/naive/src/store/postgres/postgres-version-test.ts
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { mustBeOurs, programs } from "./postgres-for-tests.ts";

const folder = mkdtempSync(join(tmpdir(), "naive-pg-version-"));
after(() => { rmSync(folder, { recursive: true, force: true }); });
/** A folder like /usr/lib/postgresql on a machine that has these versions. */
const machine = (...versions: string[]): string => {
  const root = mkdtempSync(join(folder, "m-"));
  for (const v of versions) mkdirSync(join(root, v, "bin"), { recursive: true });
  return root;
};
/** Runs with nothing on the path, so an initdb this machine happens to have there does not answer. */
const withEmptyPath = (run: () => void): void => {
  const path = process.env["PATH"];
  process.env["PATH"] = folder;
  try { run(); } finally { process.env["PATH"] = path; }
};
const refusal = (message: RegExp) => (e: unknown): boolean => {
  assert.equal((e as { _tag?: string })._tag, "Refused");
  assert.match((e as Error).message, message);
  return true;
};

test("a machine that also has 16 and 19 runs the tests on 18", () => {
  const root = machine("16", "18", "19");
  assert.equal(programs(root), join(root, "18", "bin"));
});

test("a machine with only 16 is refused, and told what it has and what it needs", () => {
  withEmptyPath(() => { assert.throws(() => programs(machine("16")), refusal(/need Postgres 18,.*this machine has Postgres 16\b.*README\.md/)); });
});

test("a machine with only 19 is refused, because Naive does not run on it", () => {
  withEmptyPath(() => { assert.throws(() => programs(machine("19")), refusal(/this machine has Postgres 19\b/)); });
});

test("a machine with no Postgres is refused, and told so", () => {
  withEmptyPath(() => { assert.throws(() => programs(machine()), refusal(/this machine has none/)); });
});

test("a server somebody names is held to the same version, whatever its minor version", () => {
  assert.doesNotThrow(() => { mustBeOurs("18.7 (Ubuntu 18.7-1.pgdg24.04+5)", "the server at NAIVE_OWNER_URL"); });
  assert.throws(() => { mustBeOurs("16.16", "the server at NAIVE_OWNER_URL"); }, refusal(/the server at NAIVE_OWNER_URL has Postgres 16\.16/));
});
