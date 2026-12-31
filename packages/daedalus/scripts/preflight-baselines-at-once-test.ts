// The check of the lists that may only shrink reads its files in one go (EE-409): the number of git processes it starts
// does not follow the number of files, and what it reads is what git holds, bytes and all.
//   node packages/daedalus/scripts/preflight-baselines-at-once-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BASELINES } from "./preflight-baselines.ts";

const SCRIPT = fileURLToPath(new URL("./preflight-baselines.ts", import.meta.url));
const LIST = "packages/daedalus/src/placement.json";
const GIT = execFileSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();

/** Runs the check on a branch that adds `files` to a main where every list has two entries, behind a git that counts its calls. */
function run(t: TestContext, files: Readonly<Record<string, object>>, onMain: Readonly<Record<string, object>> = {}) {
  const dir = mkdtempSync(join(tmpdir(), "baselines-at-once-")); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, "repo"), bin = join(dir, "bin"), calls = join(dir, "calls");
  mkdirSync(repo); mkdirSync(bin);
  writeFileSync(join(bin, "git"), `#!/bin/sh\necho x >> '${calls}'\nexec '${GIT}' "$@"\n`); chmodSync(join(bin, "git"), 0o755);
  const git = (...a: string[]): string => execFileSync(GIT, a, { cwd: repo, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const commit = (held: Readonly<Record<string, object>>): void => {
    for (const [p, v] of Object.entries(held)) { mkdirSync(dirname(join(repo, p)), { recursive: true }); writeFileSync(join(repo, p), `${JSON.stringify(v, null, 2)}\n`); }
    git("add", "-A"); git("commit", "-q", "--allow-empty", "-m", "c");
  };
  git("init", "-q", "-b", "main"); git("config", "user.email", "t@example.invalid"); git("config", "user.name", "t");
  const lists = BASELINES.map((x) => [x.file.endsWith("/") ? `${x.file}a.json` : x.file, { says: "may only shrink", ...(x.moves === undefined ? { entries: ["a", "b"] } : { no_writer: ["a", "b"], unproved: [] }) }] as const);
  commit({ ...Object.fromEntries(lists), ...onMain });
  git("checkout", "-q", "-b", "work"); commit(files);
  const r = spawnSync(process.execPath, [SCRIPT, "--root", repo, "--base", "main", "--head", "work"], { cwd: repo, encoding: "utf8", env: { ...process.env, PATH: `${bin}${delimiter}${process.env["PATH"] ?? ""}` } });
  return { status: r.status, said: `${r.stdout}${r.stderr}`, calls: existsSync(calls) ? readFileSync(calls, "utf8").trim().split("\n").length : 0 };
}
const plain = (n: number): Record<string, object> => Object.fromEntries(Array.from({ length: n }, (_, i) => [`packages/x/src/f${i}.json`, { a: i }]));

test("forty more files start no more git processes", (t) => {
  const few = run(t, plain(1)), many = run(t, plain(41));
  assert.equal(few.status, 0, few.said); assert.equal(many.status, 0, many.said);
  assert.ok(few.calls > 0, "the counting git was not used");
  assert.equal(many.calls, few.calls);
});

test("a file with letters of several bytes does not shift what is read after it", (t) => {
  const odd = { "packages/a/src/odd.json": { says: "é ü 漢字 🙂", list: ["ß"] } };
  const held = run(t, odd);
  assert.equal(held.status, 0, held.said);
  const grown = run(t, { ...odd, [LIST]: { says: "may only shrink", entries: ["a", "b", "é"] } });
  assert.equal(grown.status, 1, grown.said); assert.match(grown.said, /placement\.json: grew from 2 to 3/);
});

test("a list that main does not hold yet and nobody registered is named, with files main lacks before and after it", (t) => {
  const r = run(t, { ...plain(2), "packages/m/src/new-list.json": { says: "This list may only shrink.", files: ["a"] }, "packages/z/src/last.json": { a: 1 } }, { "packages/x/src/f9.json": { a: 9 } });
  assert.equal(r.status, 1, r.said); assert.match(r.said, /packages\/m\/src\/new-list\.json/);
});
