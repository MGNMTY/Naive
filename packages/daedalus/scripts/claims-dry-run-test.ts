// `take --dry-run` (D11, EE-415): an open build is cut only when a builder could take it. The dry run gives the take's
// verdict and writes no claim ref, and the preflight workflow runs it on every open-build pull request.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dryRun } from "./claims.ts";

const root = new URL("../../..", import.meta.url).pathname;

test("a ready build is claimable and the dry run says so", () => {
  assert.deepEqual(dryRun("box", "claude/open-build-box", "ready"), { ok: true, line: "box is claimable on claude/open-build-box" });
});
test("a build that is not ready is refused with its reason", () => {
  const d = dryRun("box", "claude/open-build-box", "spec incomplete: context pack 42324 tokens over 40000");
  assert.equal(d.ok, false);
  assert.match("message" in d ? d.message : "", /^box is not claimable: spec incomplete/);
});
test("the dry run returns before the claim ref is written", () => {
  const src = readFileSync(`${root}packages/daedalus/scripts/claims.ts`, "utf8");
  const dry = src.indexOf('args.includes("--dry-run")');
  const take = src.indexOf("yield* takeClaim(");
  assert.ok(dry > 0 && take > dry, "the --dry-run branch comes before takeClaim");
  assert.match(src.slice(dry, take), /return;\s*\}/, "the --dry-run branch returns");
  assert.match(src.slice(dry, take), /rule: "ready"/, "a refusal carries the ready rule");
});
test("the preflight workflow runs the dry run on every build record an open-build pull request adds", () => {
  const yml = readFileSync(`${root}.github/workflows/preflight.yml`, "utf8");
  const step = yml.split("\n      - ").find((s) => s.startsWith("name: Check the open build is claimable"));
  assert.ok(step, "a preflight step checks the open build is claimable");
  assert.match(step!, /claims\.ts take .*--dry-run/);
  assert.match(step!, /open-build/);
  assert.match(step!, /--diff-filter=A/);
  assert.match(step!, /builds\//);
});
