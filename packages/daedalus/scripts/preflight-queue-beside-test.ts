// The merge queue squashes a pull request onto a main that changed lines beside the pull request's own (D11). Every change
// lands whole, so the preflight takes the pull request's head as the proof of its skeleton (EE-339). A squash that is not
// exactly what git makes of the two is still no proof.
//   node packages/daedalus/scripts/preflight-queue-beside-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runPromise } from "../../effect-base/src/run.ts";
import { lands } from "./preflight.ts";

/** Types written one after another, as the generated type file holds them, so what is new in one can sit right before what is new in the next. */
const types = (all: Readonly<Record<string, readonly string[]>>): string => Object.entries(all).map(([name, fields]) => `type ${name} = {\n${fields.map((f) => `  ${f};\n`).join("")}};\n`).join("\n");
const OURS = ["a", "ours"];

/** A pull request that adds a field to A, and a main that has since gained the type B right after A. */
function queue(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "queue-beside-")); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...a: string[]): string => execFileSync("git", a, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const commit = (all: Readonly<Record<string, readonly string[]>>): string => { writeFileSync(join(dir, "types.d.ts"), types(all)); git("add", "-A"); git("commit", "-q", "-m", "c"); return git("rev-parse", "HEAD"); };
  git("init", "-q", "-b", "main"); git("config", "user.name", "t"); git("config", "user.email", "t@example.invalid");
  commit({ A: ["a"], Z: ["z"] });
  git("checkout", "-q", "-b", "pr"); const proof = commit({ A: OURS, Z: ["z"] });
  git("checkout", "-q", "main"); commit({ A: ["a"], B: ["b"], Z: ["z"] });
  return (all: Readonly<Record<string, readonly string[]>>): Promise<boolean> => runPromise(lands(dir, proof, commit(all)));
}

test("a pull request lands whole when main gained something right beside its own change", async (t) => {
  assert.equal(await queue(t)({ A: OURS, B: ["b"], Z: ["z"] }), true);
});
test("a squash that changed the pull request's line, or main's, or gained one of nobody's, is no proof", async (t) => {
  for (const other of [{ A: ["a", "other"], B: ["b"], Z: ["z"] }, { A: OURS, B: ["c"], Z: ["z"] }, { A: OURS, B: ["b"], Z: ["z", "nobody"] }]) assert.equal(await queue(t)(other), false, JSON.stringify(other));
});
