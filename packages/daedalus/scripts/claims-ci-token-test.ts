// The claim check reads claim refs with `gh api` (ClaimRefsGit in claims.ts), so its preflight step needs a token.
// Without GH_TOKEN every pull request labelled open-build would fail preflight.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../../..", import.meta.url).pathname;

test("the preflight step that checks claims gives gh api a token", () => {
  const yml = readFileSync(`${root}.github/workflows/preflight.yml`, "utf8");
  const step = yml.split("\n      - ").find((s) => s.includes("--claims"));
  assert.ok(step, "a preflight step passes --claims");
  assert.match(step!, /GH_TOKEN: \$\{\{ (github\.token|secrets\.GITHUB_TOKEN) \}\}/);
});
