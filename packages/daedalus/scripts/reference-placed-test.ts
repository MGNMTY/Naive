// The reference pages are generated on demand, not committed (EE-361, the zones five-step entry's docs/reference/**
// line): the acceptance test of build record zones-reference-on-demand. Every page under docs/reference/ is written
// by a generator from the code, so a committed copy can only go stale, and keeping it in step cost a regeneration in
// every pull request that touched a kind, a route, a check or the plan. The pages are deleted, the folder is ignored,
// and each generator renders its page to stdout for whoever wants to read it.
//
//   node packages/daedalus/scripts/reference-placed-test.ts
//
// It holds the change itself and not what the generators say: no page is tracked, the folder is ignored, nothing but
// the plan's own history names a page, the suite runs each generator instead of comparing a committed copy, and each
// generator still renders its page. The folder keeps one tracked file, its own .gitignore, which ignores the rest.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../..", import.meta.url).pathname;
const DIR = "docs/reference";

/** Each page, the command that renders it, and the first words of a fresh rendering. */
export const PAGES: readonly { readonly page: string; readonly argv: readonly string[]; readonly starts: string }[] = [
  { page: `${DIR}/AUTHORITY.md`, argv: ["packages/naive/src/engine/authority.ts", "--md"], starts: "# Authority" },
  { page: `${DIR}/ROADMAP.md`, argv: ["packages/daedalus/scripts/roadmap-state.ts", "--plan-chart"], starts: "# Roadmap" },
  { page: `${DIR}/ROUTES.md`, argv: ["packages/naive/src/router/router.ts", "--md"], starts: "## Routes" },
  { page: `${DIR}/RULE_MAP.md`, argv: ["packages/naive/src/checks/rule-map.ts", "--md"], starts: "# Rule map" },
];

/** Where the plan keeps its own history, which names a page as it was and is never rewritten. */
const HISTORY: readonly string[] = ["docs/decisions", "docs/master/five-step", "docs/master/builds", "docs/master/roadmap"];

const git = (...args: string[]) => spawnSync("git", args, { cwd: root, encoding: "utf8" });
const lines = (text: string): string[] => text.split("\n").filter(Boolean);

test("no generated reference page is committed", () => {
  const tracked = lines(git("ls-files", "--", `${DIR}/*.md`).stdout);
  assert.deepEqual(tracked, [], "a generated page is still in git; delete it and let the generator write it");
});

test("the folder is ignored, so a rendering left in the tree is never committed", () => {
  const ignored = PAGES.filter((p) => git("check-ignore", "-q", p.page).status !== 0).map((p) => p.page);
  assert.deepEqual(ignored, [], ".gitignore does not ignore these");
});

test("no doc links a page: each names the command that renders it", () => {
  const found = PAGES.flatMap((p) => lines(git("grep", "-l", "-F", p.page, "--", "*.md", ...HISTORY.map((h) => `:!${h}`)).stdout).map((f) => `${f} names ${p.page}`));
  assert.deepEqual(found, [], "a doc links a page that is no longer committed; name the command that renders it instead");
});

test("the suite runs each generator instead of comparing a committed copy", () => {
  const suite = readFileSync(join(root, "test.ts"), "utf8");
  const missing = PAGES.filter((p) => !suite.includes(`"${p.argv[0]}"`));
  assert.deepEqual(missing.map((p) => p.page), [], "test.ts runs no step that renders these");
  assert.equal(/rendered\("docs\/reference/.test(suite), false, "test.ts still holds a generated page to a committed copy");
});

test("each generator renders its page on demand", () => {
  for (const { page, argv, starts } of PAGES) {
    const r = spawnSync(process.execPath, [...argv], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    assert.equal(r.status, 0, `node ${argv.join(" ")} failed: ${r.stderr}`);
    assert.ok(r.stdout.trimStart().startsWith(starts), `node ${argv.join(" ")} does not render ${page}: ${r.stdout.slice(0, 120)}`);
  }
});
