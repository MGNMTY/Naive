// Which lists may only shrink is written in the branch's own copy of the gate, while the files are read joined with main (EE-409).
// So a list main added since the branch was made, or took away, is not the branch's to answer for. One the branch adds
// without registering it, or takes away and leaves registered, still is.
//   node packages/daedalus/scripts/preflight-baselines-registry-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BASELINES } from "./preflight-baselines.ts";

const SCRIPT = fileURLToPath(new URL("./preflight-baselines.ts", import.meta.url));
const LIST = "packages/daedalus/src/placement.json", FOLDER = "packages/daedalus/src/citations/a.json", NEW = "packages/daedalus/src/checks/a-new-list.json";
const list = { entries: ["a.ts"] };

/** What the gate says on a branch after main and the branch each made their change. `null` takes a file away. */
function said(t: TestContext, main: Readonly<Record<string, object | null>>, branch: Readonly<Record<string, object | null>>) {
  const dir = mkdtempSync(join(tmpdir(), "baselines-registry-")); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...a: string[]) => execFileSync("git", a, { cwd: dir, stdio: "ignore" });
  const commit = (files: Readonly<Record<string, object | null>>): void => {
    for (const [p, v] of Object.entries(files)) {
      if (v === null) { rmSync(join(dir, p)); continue; }
      mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), JSON.stringify({ says: "may only shrink", ...v }));
    }
    git("add", "-A"); git("commit", "-q", "--allow-empty", "-m", "c");
  };
  git("init", "-q", "-b", "main"); git("config", "user.email", "t@example.invalid"); git("config", "user.name", "t");
  commit(Object.fromEntries(BASELINES.map((x) => [x.file.endsWith("/") ? `${x.file}a.json` : x.file, x.moves === undefined ? list : { no_writer: [], unproved: [] }])));
  git("checkout", "-q", "-b", "work"); commit(branch);
  git("checkout", "-q", "main"); commit(main); git("checkout", "-q", "work");
  const r = spawnSync(process.execPath, [SCRIPT, "--root", dir, "--base", "main", "--head", "work"], { cwd: dir, encoding: "utf8" });
  return { status: r.status, text: `${r.stdout}${r.stderr}` };
}

test("a list main took away, a folder of lists it took away and a list it added are no finding on a branch that is behind", (t) => {
  const r = said(t, { [LIST]: null, [FOLDER]: null, [NEW]: list }, {});
  assert.equal(r.status, 0, r.text);
});
test("a list the branch adds and does not register is a finding, with main moved on", (t) => {
  const r = said(t, { [LIST]: null }, { [NEW]: list });
  assert.equal(r.status, 1); assert.match(r.text, /a-new-list\.json: says it may only shrink but is not in the registry/);
});
test("a list the branch takes away and leaves registered is a finding", (t) => {
  const r = said(t, {}, { [LIST]: null, [FOLDER]: null });
  assert.equal(r.status, 1); assert.match(r.text, /placement\.json: registered but not found/); assert.match(r.text, /citations\/: registered but not found/);
});
