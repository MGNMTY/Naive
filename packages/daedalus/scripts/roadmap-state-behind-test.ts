// The plan check judges what a branch changed, not what main gained since the branch left it (EE-360). Real git
// histories in a folder of their own. Frozen by docs/master/daedalus/builds/roadmap-from-where-it-left.json.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { checkPlan } from "./roadmap-state.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { runPromise } from "../../effect-base/src/run.ts";

const root = mkdtempSync(join(tmpdir(), "roadmap-behind-"));
after(() => { rmSync(root, { recursive: true, force: true }); });

const git = async (...args: readonly string[]): Promise<void> => {
  const r = await runPromise(runProcess({ feature: "test", command: "git", args: ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], cwd: root }));
  assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
};
const put = (path: string, value: unknown): void => {
  mkdirSync(join(root, dirname(path)), { recursive: true });
  writeFileSync(join(root, path), `${JSON.stringify(value, null, 2)}\n`);
};
/** Commits a standing item that lists these builds, and a record for each. */
const commit = async (builds: readonly string[]): Promise<void> => {
  put("docs/master/roadmap/plan.json", { says: "", phases: [{ phase: 0, title: "zero" }], agreed_by: "EE-1" });
  put("docs/master/roadmap/items/maintenance.json", { id: "maintenance", phase: 0, title: "maintenance", after: [], standing: true, builds, agreed_by: "EE-1" });
  for (const id of builds) put(`docs/master/builds/${id}.json`, { id });
  await git("add", "-A");
  await git("commit", "-q", "--allow-empty", "-m", builds.join(" "));
};
const check = (base: string, head: string): Promise<string[]> => runPromise(checkPlan(root, base, head));
const lost = (found: readonly string[], build: string): boolean => found.some((p) => p.startsWith(`build ${build} was listed by maintenance`));

await git("init", "-q", "-b", "main");
await commit(["one", "two"]);
await git("branch", "adds");
await git("branch", "drops");
await commit(["one", "two", "landed-since"]);
await git("checkout", "-q", "adds");
await commit(["one", "two", "mine"]);
await git("checkout", "-q", "drops");
await commit(["one"]);

test("main gained a build since the branch left: the branch took nothing away and passes", async () => {
  assert.deepEqual(await check("main", "adds"), []);
});

test("a branch that itself drops a listed build is still refused, and only for that build", async () => {
  const found = await check("main", "drops");
  assert.ok(lost(found, "two"), found.join("; "));
  assert.ok(!lost(found, "landed-since"), found.join("; "));
});

test("a branch that joined main and lost main's line on the way is refused", async () => {
  await git("checkout", "-q", "-b", "joined", "adds");
  await git("merge", "-q", "--no-commit", "-s", "ours", "main");
  await commit(["one", "two", "mine"]);
  const found = await check("main", "joined");
  assert.ok(lost(found, "landed-since"), found.join("; "));
});
