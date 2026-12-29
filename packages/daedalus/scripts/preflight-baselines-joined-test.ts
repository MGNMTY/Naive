// A list that may only shrink is judged as it would stand on main once the branch is joined with it (EE-409). A branch that is
// only behind has added nothing, though main may have shortened a list since. One that adds an entry fails, behind or not.
//   node packages/daedalus/scripts/preflight-baselines-joined-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BASELINES } from "./preflight-baselines.ts";

const SCRIPT = fileURLToPath(new URL("./preflight-baselines.ts", import.meta.url));
const LIST = "packages/daedalus/src/placement.json", SHARD = "packages/daedalus/src/citations/a.json", HELD = "packages/naive/src/checks/record-placement.json";
const SIX = ["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "f.ts"], without = (x: string): string[] => SIX.filter((y) => y !== x);

/** A main where every list has six entries, a branch made from it, and a main that has moved on since. */
function moved(t: TestContext, { main, branch, joined = false }: { readonly main: Readonly<Record<string, object>>; readonly branch: Readonly<Record<string, object>>; readonly joined?: boolean }) {
  const dir = mkdtempSync(join(tmpdir(), "baselines-joined-")); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...a: string[]): string => execFileSync("git", a, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const commit = (files: Readonly<Record<string, object>>): void => {
    for (const [p, v] of Object.entries(files)) { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), `${JSON.stringify({ says: "may only shrink", ...v }, null, 2)}\n`); }
    git("add", "-A"); git("commit", "-q", "--allow-empty", "-m", "c");
  };
  git("init", "-q", "-b", "main"); git("config", "user.email", "t@example.invalid"); git("config", "user.name", "t");
  commit(Object.fromEntries(BASELINES.map((x) => [x.file.endsWith("/") ? `${x.file}a.json` : x.file, x.moves === undefined ? { entries: SIX } : { no_writer: SIX, unproved: [] }])));
  git("checkout", "-q", "-b", "work");
  if (!joined) commit(branch);
  git("checkout", "-q", "main"); commit(main); git("checkout", "-q", "work");
  if (joined) { git("merge", "-q", "main"); commit(branch); }
  const r = spawnSync(process.execPath, [SCRIPT, "--root", dir, "--base", "main", "--head", "work"], { cwd: dir, encoding: "utf8" });
  return { status: r.status, said: `${r.stdout}${r.stderr}` };
}

test("a branch that is only behind main has grown nothing, in a list, in a folder of lists and in one held entry by entry", (t) => {
  const main = { [LIST]: { entries: without("b.ts") }, [SHARD]: { entries: without("b.ts") }, [HELD]: { no_writer: without("b.ts"), unproved: ["b.ts"] } };
  const r = moved(t, { main, branch: { "other.json": { entries: [] } } });
  assert.equal(r.status, 0, r.said);
});
test("a branch that is behind and adds an entry fails, by the count main has now", (t) => {
  for (const [file, name] of [[LIST, /placement\.json: grew from 5 to 6/], [SHARD, /citations\/: grew from 5 to 6/]] as const) {
    const r = moved(t, { main: { [file]: { entries: without("b.ts") } }, branch: { [file]: { entries: [...SIX, "z.ts"] } } });
    assert.equal(r.status, 1, r.said); assert.match(r.said, name);
  }
  const held = moved(t, { main: { [HELD]: { no_writer: without("b.ts"), unproved: [] } }, branch: { [HELD]: { no_writer: SIX, unproved: ["z.ts"] } } });
  assert.equal(held.status, 1, held.said); assert.match(held.said, /z\.ts is new under unproved/);
});
test("a head that holds the newest main and adds an entry fails, as the merge queue judges it", (t) => {
  const r = moved(t, { main: { [LIST]: { entries: without("b.ts") } }, branch: { [LIST]: { entries: [...without("b.ts"), "z.ts"] } }, joined: true });
  assert.equal(r.status, 1, r.said); assert.match(r.said, /placement\.json: grew from 5 to 6/);
});
test("a list that cannot be joined with main without a conflict is judged as the branch has it", (t) => {
  const r = moved(t, { main: { [LIST]: { entries: without("b.ts") } }, branch: { [LIST]: { entries: ["a.ts", "b2.ts", "c.ts", "d.ts", "e.ts", "f.ts"] } } });
  assert.equal(r.status, 1, r.said); assert.match(r.said, /placement\.json: grew from 5 to 6/);
});
