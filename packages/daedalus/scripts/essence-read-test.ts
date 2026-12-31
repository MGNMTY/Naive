/**
 * What judge.ts writes is a digest of what was judged, and essence-state.ts compares it with one of its own (EE-789).
 * Both read a build through `buildOf`, which settles by itself whose code a change's commits are: all of it when the
 * change carries one build, and only what the build's own commits change when it carries more.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect } from "effect";
import { NodeProcessLive } from "../../effect-base/src/process.ts";
import { JUDGED } from "../src/essence/build-things.ts";
import { buildOf } from "./essence-read.ts";

const OTHERS_USE_IT = JUDGED[3];
const record = (id: string) => JSON.stringify({ id, realizes: ["D11"], five_step: "f", decisions: ["EE-1"] });

test("a change with one build is all that build's, and with a second build only its own commits are", async () => {
  const root = mkdtempSync(join(tmpdir(), "essence-read-"));
  const git = (...args: readonly string[]) => { const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: root, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); };
  const put = (path: string, text: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
  const commit = (message: string) => { git("add", "-A"); git("commit", "-qm", message); };
  const look = () => Effect.runPromise(buildOf(root, { base: "base", head: "HEAD" }, "one", []).pipe(Effect.provide(NodeProcessLive)));
  try {
    git("init", "-q", "-b", "main"); put("README.md", "x"); commit("base"); git("tag", "base");
    put("docs/master/daedalus/builds/one.json", record("one"));
    commit("one\n\nClaim: one claude-code:builder");
    // Code whose commit names no build, and the README that says how to use it.
    put("packages/x/README.md", "`src/a.ts` adds."); put("packages/x/src/a.ts", "export const a = 1;\n");
    commit("no claim line");
    const alone = await look();
    assert.deepEqual(alone.evidence.shown.changes, ["packages/x/src/a.ts"]);
    put("docs/master/daedalus/builds/two.json", record("two"));
    commit("two\n\nClaim: two claude-code:other");
    const shared = await look();
    assert.deepEqual(shared.evidence.shown.changes, []);
    assert.notEqual(shared.evidence.digests[OTHERS_USE_IT], alone.evidence.digests[OTHERS_USE_IT]);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
