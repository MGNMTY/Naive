// The preflight (D11 gate 6) reads a corrected locked test from the change's head in a checkout made at the skeleton. A
// person and the verifier's workflow give no --head, so the head goes by the name HEAD, and in that checkout HEAD is the
// skeleton itself. The verdict has to be the same whether the head is given by its commit, by the name HEAD or not at all.
// The case is a real repository, and the check is `preflight.ts` in a process of its own.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const PREFLIGHT = new URL("./preflight.ts", import.meta.url).pathname;
const RECORD = "docs/master/daedalus/builds/b2.json", TEST = "src/add-test.mjs", BODY = "src/add.mjs";
const root = mkdtempSync(join(tmpdir(), "head-name-"));
after(() => rmSync(root, { recursive: true, force: true }));

type Texts = Readonly<Record<string, string>>;
const git = (...args: string[]): string => {
  const r = spawnSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.test", ...args], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
};
const commit = (texts: Texts): string => {
  for (const [path, text] of Object.entries(texts)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
  git("add", "--all");
  git("commit", "--quiet", "--message", Object.keys(texts).join(", "));
  return git("rev-parse", "HEAD");
};
const body = (text: string): Texts => ({ [BODY]: `export const add = (a, b) => ${text};\n` });
const asserts = (sum: number): Texts => ({ [TEST]: `import { add } from "./add.mjs";\nimport assert from "node:assert/strict";\nassert.equal(add(2, 3), ${sum});\n` });
const record = (over: object): Texts => ({ [RECORD]: JSON.stringify({
  id: "b2", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test",
  spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: [TEST], skeleton: "", frozen: [TEST], agreed_by: "cmsg_1", ...over },
}) });

// The code at the skeleton passes the first text of the test, which was wrong, and not the corrected one. So a run that
// takes the test from the skeleton itself says that it passes there.
git("init", "--quiet", "--initial-branch=main");
commit({
  "docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |\n",
  "docs/decisions/EE-1.json": JSON.stringify({ status: "in-force" }),
  "docs/decisions/EE-2.json": JSON.stringify({ status: "in-force", decision: "Add multiplies" }),
  "docs/master/five-step/e1.json": JSON.stringify({ id: "e1", date: "2026-12-26", lines: [{ paths: "src/**", verdict: "add", why: "a test" }] }),
  "docs/master/no-spec-builds.json": JSON.stringify({ about: "builds older than specs", builds: [] }),
});
git("switch", "--quiet", "--create", "build");
const skeleton = commit({ ...body("a + b"), ...asserts(5), ...record({}) });
const at = commit({ ...body("a * b"), ...asserts(6) });
const head = commit(record({ skeleton, corrections: [{ file: TEST, at, what: "add multiplies, as agreed", agreed_by: "EE-2" }] }));

for (const [name, args] of [["by its commit", ["--head", head]], ["by the name HEAD", ["--head", "HEAD"]], ["not at all", []]] as const) {
  test(`a corrected test that fails at the skeleton counts as failing there, with the head given ${name}`, () => {
    const r = spawnSync(process.execPath, [PREFLIGHT, "--root", root, "--base", "main", ...args, "--json"], { encoding: "utf8" });
    assert.ok(r.stdout.startsWith("{"), r.stdout + r.stderr);
    assert.deepEqual((JSON.parse(r.stdout) as { failing: string[] }).failing, []);
    assert.equal(r.status, 0);
  });
}
