// Claims hardening (gaps-first item 6): CI enforces claims where outside builders work, and expired claims go away on
// a schedule instead of waiting for a person. Reads the workflow files GitHub runs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const root = new URL("../../..", import.meta.url).pathname;
const read = (path: string): string => readFileSync(`${root}${path}`, "utf8");

test("the preflight workflow checks claims on a pull request labelled open-build", () => {
  const yml = read(".github/workflows/preflight.yml");
  const step = yml.split("\n      - ").find((s) => s.includes("--claims"));
  assert.ok(step, "a preflight step passes --claims");
  assert.match(step!, /open-build/);
  assert.match(step!, /preflight\.ts/);
});
test("a scheduled workflow runs the claim expiry job with the right to delete claim refs", () => {
  const path = ".github/workflows/claims-expiry.yml";
  assert.ok(existsSync(`${root}${path}`));
  const yml = read(path);
  assert.match(yml, /schedule:\s*\n\s*- cron:/);
  assert.match(yml, /contents: write/);
  assert.match(yml, /claims\.ts expire/);
});
