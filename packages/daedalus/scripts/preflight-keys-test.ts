// A key in a document is refused too (EE-729): GitHub skips the tests of a change to documents alone, and the scan for
// keys is one of them, so the preflight, which runs on every pull request, looks for keys itself there.
//   node packages/daedalus/scripts/preflight-keys-test.ts
// The scanner of the first cases is a STAND-IN that marks what it is told to. The last case runs the real preflight with
// the real Gitleaks on a made-up key, put together here so that no file of this repository holds it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { runPromise } from "../../effect-base/src/run.ts";
import type { Scanner } from "../src/scan/scanners.ts";
import { keysInDocuments, keysLine } from "./preflight-keys.ts";

const dir = (t: { after(f: () => void): void }): string => { const d = mkdtempSync(join(tmpdir(), "preflight-keys-test-")); t.after(() => { rmSync(d, { recursive: true, force: true }); }); return d; };
const git = (cwd: string, ...args: string[]): string => {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], { cwd, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
};

/** A stand-in for Gitleaks that marks one line of README.md, and a repository that tracks that file. */
function setUp(top: string, status = 3): { root: string; scanner: Scanner; ran: () => boolean } {
  const root = join(top, "repo"), cache = join(top, "cache", "naive"), noted = join(top, "ran");
  mkdirSync(root); mkdirSync(cache, { recursive: true });
  process.env["XDG_CACHE_HOME"] = join(top, "cache");
  git(root, "init", "-q"); writeFileSync(join(root, "README.md"), "a\n"); git(root, "add", "-A");
  const log = JSON.stringify({ version: "2.1.0", runs: [{ results: [{ ruleId: "aws-key", message: { text: "hunter2" }, locations: [{ physicalLocation: { artifactLocation: { uri: "README.md" }, region: { startLine: 1 } } }] }] }] });
  const tool = `#!/bin/sh\ntouch '${noted}'\nwhile [ $# -gt 0 ]; do case "$1" in --report-path) printf '%s' '${log}' > "$2";; esac; shift; done\nexit ${status}\n`;
  writeFileSync(join(cache, "1-tool"), tool, { mode: 0o755 });
  const scanner: Scanner = { name: "stand-in", version: "1", from: "https://nowhere.invalid", files: { [`${process.platform}-${process.arch}`]: { file: "tool", sha256: createHash("sha256").update(tool).digest("hex") } } };
  return { root, scanner, ran: () => { try { readFileSync(noted); return true; } catch { return false; } } };
}

test("a change to documents alone is scanned, and a key is named by file, line and kind, never by its words", async (t) => {
  const { root, scanner } = setUp(dir(t));
  const found = await runPromise(keysInDocuments(root, ["README.md", "docs/a.md"], scanner));
  assert.deepEqual(found?.map((f) => [f.file, f.line]), [["README.md", 1]]);
  const line = keysLine(found!);
  assert.match(line, /^FAIL {2}keys: README\.md:1: looks like a key or password \(aws-key\)/);
  assert.doesNotMatch(line, /hunter2/);
  assert.match(keysLine([]), /^pass {2}keys: /);
});

test("a change that starts the tests is left to them, and so is one of no file: the scanner is not started", async (t) => {
  const { root, scanner, ran } = setUp(dir(t));
  for (const files of [["README.md", "packages/a.ts"], ["docs/master/D11-build-readiness/build-interface.json"], ["docs/decisions/EE-1.json"], []])
    assert.equal(await runPromise(keysInDocuments(root, files, scanner)), null, files.join(" "));
  assert.equal(ran(), false);
});

test("a scanner that fails is no pass", async (t) => {
  const { root, scanner } = setUp(dir(t), 9);
  await assert.rejects(runPromise(keysInDocuments(root, ["README.md"], scanner)), CannotRun);
});

test("the preflight itself refuses a key in a document and passes the document without it", (t) => {
  const root = dir(t), says = (text: string) => {
    writeFileSync(join(root, "README.md"), text); git(root, "add", "-A"); git(root, "commit", "-qm", "a");
    const env = { ...process.env }; delete env["XDG_CACHE_HOME"];
    return spawnSync("node", [fileURLToPath(new URL("preflight.ts", import.meta.url)), "--root", root, "--base", "HEAD~1", "--head", "HEAD"], { encoding: "utf8", env });
  };
  git(root, "init", "-q"); git(root, "commit", "-q", "--allow-empty", "-m", "first");
  const clean = says("a page\n");
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);
  assert.match(clean.stdout, /^pass {2}keys: /m);
  const key = ["AKIA", "QYLPMN5HHHFPZAM2"].join("");
  const held = says(`a page\naws_key = "${key}"\n`);
  assert.equal(held.status, 1, held.stdout + held.stderr);
  assert.match(held.stdout, /^FAIL {2}keys: README\.md:2: /m);
  assert.ok(!(held.stdout + held.stderr).includes(key));
});

test("a document with an accent in its name is a document too: it needs no build record, and its key is refused", (t) => {
  const root = dir(t), page = join(root, "docs", "caf\u00e9.md");
  const says = (text: string) => {
    mkdirSync(join(root, "docs"), { recursive: true }); writeFileSync(page, text); git(root, "add", "-A"); git(root, "commit", "-qm", "a");
    const env = { ...process.env }; delete env["XDG_CACHE_HOME"];
    return spawnSync("node", [fileURLToPath(new URL("preflight.ts", import.meta.url)), "--root", root, "--base", "HEAD~1", "--head", "HEAD"], { encoding: "utf8", env });
  };
  git(root, "init", "-q"); git(root, "commit", "-q", "--allow-empty", "-m", "first");
  const clean = says("a page\n");
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);
  assert.match(clean.stdout, /^pass {2}keys: /m);
  const held = says(`a page\naws_key = "${["AKIA", "QYLPMN5HHHFPZAM2"].join("")}"\n`);
  assert.equal(held.status, 1, held.stdout + held.stderr);
  assert.match(held.stdout, /^FAIL {2}keys: docs\/caf\u00e9\.md:2: /m);
});
