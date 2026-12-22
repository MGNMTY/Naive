// The quick check runs every test that lists the checkers when a checker or gate is new, though no test names the new file.
// Each case runs `quick-check.ts --list` in a throwaway git repository that holds a copy of every step's script.
//
//   node packages/daedalus/scripts/quick-check-test.ts

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { cheap, steps } from "../../../test.ts";

const root = new URL("../../..", import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), "quick-check-"));
const sh = (cmd: string, ...args: string[]) => {
  const r = spawnSync(cmd, args, { cwd: dir, encoding: "utf8" });
  assert.equal(r.status, 0, `${cmd} ${args.join(" ")}: ${r.stdout}${r.stderr}`);
  return r.stdout;
};
const git = (...args: string[]) => sh("git", "-c", "user.name=t", "-c", "user.email=t@example.com", ...args);
const put = (path: string, text = "export {};\n") => { mkdirSync(join(dir, dirname(path)), { recursive: true }); writeFileSync(join(dir, path), text); };

const scripts = [...new Set([...cheap, ...steps].flatMap((s) => s[2]).filter((a) => /\.(ts|mjs)$/.test(a) && existsSync(join(root, a))))];
// test.ts imports the build kit's shard seconds and its pin module, and the quick check the step reads map's pure part, which are no step's script, so the copy needs them by name.
for (const f of ["packages/daedalus/scripts/quick-check.ts", "test.ts", "packages/daedalus/src/testing/shard-seconds.ts", "packages/daedalus/src/testing/kit.ts", "packages/daedalus/src/testing/step-reads-map.ts", ...scripts]) cpSync(join(root, f), join(dir, f), { recursive: true });
git("init", "-q", "-b", "main");
git("add", "-A");
git("commit", "-q", "-m", "base");
git("checkout", "-q", "-b", "work");

// The tests that list every checker in its folder, which CI ran and the quick check did not on 2026-12-15.
const registries = ["packages/naive/src/terms/bypass-guard-test.ts", "packages/naive/src/interfaces/tests/naive-cli-test.ts", "packages/naive/src/checks/rule-map.ts"];
const registryNames = [...cheap, ...steps].filter((s) => registries.includes(s[2][0])).map((s) => s[0]);
assert.equal(registryNames.length, registries.length, "each registry is a step of test.ts");

const planned = () => sh("node", "packages/daedalus/scripts/quick-check.ts", "--list").split("\n").map((l) => l.trim());
const reset = () => { git("reset", "-q", "--hard", "main"); git("clean", "-qfd"); };
let passed = 0;
const test = (name: string, change: () => void, selected: boolean) => {
  reset();
  change();
  const plan = planned();
  for (const n of registryNames) assert.equal(plan.includes(n), selected, `${name}: ${n} ${selected ? "not run" : "run"}\n${plan.join("\n")}`);
  passed++;
  console.log(`ok ${name}`);
};

test("an untracked new checker runs every test that lists the checkers", () => put("packages/naive/src/checks/check-quick-fixture.ts"), true);
test("a staged new lint in platform runs them", () => { put("packages/naive/src/platform/lint-quick-fixture.ts"); git("add", "-A"); }, true);
test("a new gate committed on the branch runs them", () => { put("packages/naive/src/engine/quick-fixture-gate.ts"); git("add", "-A"); git("commit", "-q", "-m", "gate"); }, true);
test("a new helper beside the checkers runs none of them", () => put("packages/naive/src/checks/quick-fixture-helper.ts"), false);

rmSync(dir, { recursive: true, force: true });
console.log(`${passed} passed`);
