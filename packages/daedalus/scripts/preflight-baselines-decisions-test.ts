// The check of the lists that may only shrink reads the decisions a change writes in one go too (EE-409).
//   node packages/daedalus/scripts/preflight-baselines-decisions-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("./preflight-baselines.ts", import.meta.url));
const GIT = execFileSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();

/** How often the check starts git for a change that writes `n` decisions. */
function calls(t: TestContext, n: number): number {
  const dir = mkdtempSync(join(tmpdir(), "baselines-decisions-")); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, "repo"), bin = join(dir, "bin"), log = join(dir, "calls");
  mkdirSync(join(repo, "docs/decisions"), { recursive: true }); mkdirSync(bin);
  writeFileSync(join(bin, "git"), `#!/bin/sh\necho x >> '${log}'\nexec '${GIT}' "$@"\n`); chmodSync(join(bin, "git"), 0o755);
  const git = (...a: string[]): string => execFileSync(GIT, a, { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  git("init", "-q", "-b", "main"); git("config", "user.email", "t@example.invalid"); git("config", "user.name", "t");
  git("commit", "-q", "--allow-empty", "-m", "main"); git("checkout", "-q", "-b", "work");
  for (let i = 0; i < n; i += 1) writeFileSync(join(repo, `docs/decisions/EE-${900 + i}.json`), `${JSON.stringify({ id: `EE-${900 + i}` })}\n`);
  git("add", "-A"); git("commit", "-q", "-m", "decisions");
  const r = spawnSync(process.execPath, [SCRIPT, "--root", repo, "--base", "main", "--head", "work"], { cwd: repo, encoding: "utf8", env: { ...process.env, PATH: `${bin}${delimiter}${process.env["PATH"] ?? ""}` } });
  // The lists are not in this small repository, so the check names them; it has to have got that far.
  assert.match(`${r.stdout}${r.stderr}`, /placement\.json/);
  return readFileSync(log, "utf8").trim().split("\n").length;
}

test("a change that writes twenty-one decisions starts no more git processes than one that writes one", (t) => {
  assert.equal(calls(t, 21), calls(t, 1));
});
