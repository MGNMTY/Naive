// The preflight reads the builds of one change side by side, and a build that fails is still named. In a real
// repository two builds each have an acceptance test that passes only while the other's test runs too: each one leaves
// a file and waits for the other's. The check is `preflight.ts` in a process of its own.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const PREFLIGHT = new URL("./preflight.ts", import.meta.url).pathname;
const folders: string[] = [];
after(() => { for (const f of folders) rmSync(f, { recursive: true, force: true }); });
const folder = (): string => { const f = mkdtempSync(join(tmpdir(), "side-by-side-")); folders.push(f); return f; };

type Texts = Readonly<Record<string, string>>;
const SECONDS = 20;
/** A test that leaves `mine` in `dir` and passes once `other` is there too, within SECONDS. */
const waits = (dir: string, mine: string, other: string): string => [
  'import { existsSync, writeFileSync } from "node:fs";',
  `writeFileSync(${JSON.stringify(join(dir, mine))}, "");`,
  `const end = Date.now() + ${SECONDS * 1000};`,
  `while (!existsSync(${JSON.stringify(join(dir, other))}) && Date.now() < end) await new Promise((r) => setTimeout(r, 50));`,
  `process.exitCode = existsSync(${JSON.stringify(join(dir, other))}) ? 0 : 1;`, "",
].join("\n");

/** What the preflight says of a change that brings one build for each of these tests. */
function check(tests: Texts, workers: number): { readonly state: string; readonly failing: readonly string[] } {
  const root = folder();
  const git = (...args: string[]): string => {
    const r = spawnSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.test", ...args], { cwd: root, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
    return r.stdout.trim();
  };
  const commit = (texts: Texts): string => {
    for (const [path, text] of Object.entries(texts)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
    git("add", "--all");
    git("commit", "--quiet", "--message", "a step");
    return git("rev-parse", "HEAD");
  };
  const records = (skeleton: string): Texts => Object.fromEntries(Object.keys(tests).map((id) => [`docs/master/daedalus/builds/${id}.json`, JSON.stringify({
    id, realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test", buy_or_build: { explored: [{ name: "a library", where: "its page", outcome: "a test" }], decided: "build", decided_by: "EE-1" }, outside: [],
    spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: [`src/${id}-test.mjs`], skeleton, frozen: [], agreed_by: "cmsg_1" },
  })]));
  git("init", "--quiet", "--initial-branch=main");
  commit({
    "docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |\n", "docs/decisions/EE-1.json": JSON.stringify({ status: "in-force" }),
    "docs/master/five-step/e1.json": JSON.stringify({ id: "e1", date: "2026-12-30", lines: [{ paths: "src/**", verdict: "add", why: "a test" }] }),
    "docs/master/no-spec-builds.json": JSON.stringify({ about: "builds older than specs", builds: [] }),
  });
  git("switch", "--quiet", "--create", "build");
  const skeleton = commit({ ...Object.fromEntries(Object.entries(tests).map(([id, text]) => [`src/${id}-test.mjs`, text])), ...records("") });
  commit(records(skeleton));
  const r = spawnSync(process.execPath, [PREFLIGHT, "--root", root, "--base", "main", "--head", "build", "--json"], { encoding: "utf8", env: { ...process.env, TEST_WORKERS: String(workers) } });
  assert.ok(r.stdout.startsWith("{"), r.stdout + r.stderr);
  return JSON.parse(r.stdout) as { state: string; failing: string[] };
}

test("two builds whose tests each wait for the other both pass, because they run side by side", () => {
  const dir = folder();
  const r = check({ b1: waits(dir, "one", "two"), b2: waits(dir, "two", "one") }, 2);
  assert.deepEqual(r.failing, []);
  assert.equal(r.state, "ready");
});
test("of builds read side by side, only the one whose test fails is refused", () => {
  const r = check({ b1: "", b2: "process.exitCode = 1;\n", b3: "" }, 3);
  assert.notEqual(r.state, "ready");
  assert.deepEqual(r.failing, ["test/src/b2-test.mjs"]);
});
