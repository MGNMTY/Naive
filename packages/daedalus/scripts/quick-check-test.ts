// The quick check runs every test that lists the checkers when a checker or gate is new, though no test names the new file.
// Each case runs `quick-check.ts --list` in a throwaway git repository that holds a copy of every step's script.
//
//   node packages/daedalus/scripts/quick-check-test.ts

import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { cheap, exclusive, shardsFor, steps } from "../../../test.ts";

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
// test.ts imports the build kit's shard seconds and its pin module, and the quick check its failed lines and the step reads map's pure part, which are no step's script, so the copy needs them by name.
for (const f of ["packages/daedalus/scripts/quick-check.ts", "packages/daedalus/scripts/failed-lines.ts", "test.ts", "packages/daedalus/src/testing/shard-seconds.ts", "packages/daedalus/src/testing/kit.ts", "packages/daedalus/src/testing/step-reads-map.ts", ...scripts]) cpSync(join(root, f), join(dir, f), { recursive: true });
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

// A step node test.ts runs alone runs alone in the quick check too. The steps are read from test.ts's `exclusive`, so a
// step added there is held here with no second list. --list prints the order the run follows.
const HEADER = "alone, after the others:";
const scriptOf = (name: string) => (steps.find(([n]) => n === name) ?? ["", "", []])[2].find((a) => /\.(ts|mjs)$/.test(a)) ?? "";
const bump = (path: string) => writeFileSync(join(dir, path), `${readFileSync(join(dir, path), "utf8")}\n// changed\n`);
{
  reset();
  const beside = steps.find(([name, , a]) => !exclusive.has(name) && a.length === 1 && a[0].endsWith("-test.ts") && existsSync(join(root, a[0])));
  assert.ok(beside, "a step that runs beside others");
  assert.ok(exclusive.size > 0, "test.ts names steps that run alone");
  for (const name of exclusive) { assert.ok(existsSync(join(dir, scriptOf(name))), `${name}: its script is in the copy`); bump(scriptOf(name)); }
  bump(beside[2][0]);
  const plan = planned();
  const at = plan.indexOf(HEADER);
  assert.ok(at >= 0, `the list marks the steps that run alone\n${plan.join("\n")}`);
  for (const name of exclusive) {
    assert.equal(plan.filter((l) => l === name).length, 1, `${name}: planned once`);
    assert.ok(plan.indexOf(name) > at, `${name}: runs beside other steps`);
  }
  assert.ok(plan.indexOf(beside[0]) >= 0 && plan.indexOf(beside[0]) < at, `${beside[0]}: held back to run alone`);
  reset();
  bump(beside[2][0]);
  assert.ok(!planned().includes(HEADER), "a change that touches no such step lists none as alone");
  passed++;
  console.log("ok a step test.ts runs alone runs alone, after the others, and a step beside it does not");
}

// CI's plan for a pull request (EE-515). The reads map stands in for the one main publishes, and is as large as the real one.
const check = (name: string, body: () => void) => { reset(); body(); passed++; console.log(`ok ${name}`); };
const reader = "decision ids are unique";
const readFile = "docs/only-a-traced-read-finds-this.md";
const map = { sha: git("rev-parse", "main").trim(), paths: [readFile, ...Array.from({ length: 60_000 }, (_, i) => `packages/padding/path-number-${i}.ts`)], steps: { [reader]: { files: [0], dirs: [] } } };
put("step-reads.json", JSON.stringify(map));
git("add", "step-reads.json");
git("commit", "-q", "-m", "map");
git("update-ref", "refs/remotes/origin/daedalus/step-reads", "HEAD");
git("reset", "-q", "--hard", "main");
const planFile = join(dir, "../", `${dir.split("/").at(-1)}-plan.json`);
const ciPlan = (): { shards: number, steps: string[] } => JSON.parse(sh("node", "packages/daedalus/scripts/quick-check.ts", "--base", "main", "--reads", "--plan"));

check("a map past one megabyte selects the step that read the changed file, and only when asked", () => {
  put(readFile, "changed\n");
  assert.ok(JSON.stringify(map).length > 1024 * 1024);
  assert.ok(!planned().includes(reader), "the local check selects by names");
  assert.ok(ciPlan().steps.includes(reader), "CI's plan selects by reads too");
});
check("a small change is planned on one shard and leaves most of the suite to the merge queue", () => {
  put(readFile, "changed\n");
  const plan = ciPlan();
  assert.equal(plan.shards, 1);
  assert.ok(plan.steps.length < steps.length / 10, `${plan.steps.length} steps`);
  for (const name of plan.steps) assert.ok([...cheap, ...steps].some(([n]) => n === name), `node test.ts has no step named ${name}`);
});
check("a change to what is installed plans every step on eight shards", () => {
  put("package-lock.json", "{}\n");
  const plan = ciPlan();
  // On a change to the kit, CI's own run of this test holds one step more, the branch's canary, which needs the released kit's checkout.
  const every = [...cheap, ...steps].map(([name]) => name).filter((name) => !name.startsWith("the branch's own canary"));
  assert.deepEqual(plan.steps, every);
  assert.equal(plan.shards, 8);
});
check("a step new to test.ts is planned though no file it runs changed", () => {
  const text = readFileSync(join(dir, "test.ts"), "utf8");
  const added = `["a step added by this change", "node", ["packages/naive/src/records/validate.ts", "--again"]],\n`;
  writeFileSync(join(dir, "test.ts"), text.replace('  ["decision ids are unique"', `  ${added}  ["decision ids are unique"`));
  assert.ok(ciPlan().steps.includes("a step added by this change"));
});
check("node test.ts --plan runs the planned steps once across the shards, and nothing else", () => {
  const chosen = [steps[0], steps[1], steps[2], steps.find(([name]) => exclusive.has(name))].flatMap((s) => s ? [s[0]] : []);
  writeFileSync(planFile, JSON.stringify({ shards: 2, steps: chosen }));
  const ran = ["1/2", "2/2"].flatMap((shard) => spawnSync("node", [join(root, "test.ts"), "--shard", shard, "--plan", planFile, "--list"], { cwd: dir, encoding: "utf8" }).stdout.split("\n"));
  assert.deepEqual(ran.filter((l) => l.startsWith("  ")).map((l) => l.trim()).filter((n) => !n.startsWith("the compiled package")).sort(), [...chosen].sort());
});
check("no steps still fill one shard, and every step fills eight", () => {
  assert.equal(shardsFor([]), 1);
  assert.equal(shardsFor(steps), 8);
});
check("a pull request runs the plan, and the merge queue and main run every step", () => {
  const workflow = readFileSync(join(root, ".github/workflows/test.yml"), "utf8");
  assert.match(workflow, /if: github\.event_name == 'pull_request'[^\n]*\n(?:.*\n){0,8}? +node packages\/daedalus\/scripts\/quick-check\.ts --base HEAD\^1 --reads --plan/);
  assert.match(workflow, /node test\.ts --shard \$\{\{ matrix\.shard \}\}\/\$\{\{ needs\.classify\.outputs\.shard_count \}\} \$\{\{ github\.event_name == 'pull_request' && format\('--plan /);
  assert.match(workflow, /shards=\[1,2,3,4,5,6,7,8\]/);
});

// The groundwork check (EE-557) reads every view and every design under packages/ and names none of them: on 2026-12-26
// fifteen views it refuses were added, and the quick check said "all passing".
const groundwork = [...cheap, ...steps].filter((s) => s[2][0] === "packages/daedalus/src/checks/check-groundwork.ts").map((s) => s[0]);
assert.equal(groundwork.length, 1, "the groundwork check is one step of test.ts");
for (const [what, path, selected] of [
  ["a new view", "docs/master/Z9-quick-fixture/README.md", true],
  ["a new view of the build kit", "docs/master/daedalus/quick-fixture/README.md", true],
  ["a design", "packages/naive/src/quick/quick.design.ts", true],
  ["what a design's look back found", "packages/naive/src/quick/quick.before.json", true],
  ["the steps of a use", "packages/naive/src/quick/quick.use.ts", true],
  ["a decision, which a design may rest on", "docs/decisions/EE-99999.json", true],
  ["code a design may stand on", "packages/naive/src/quick/quick.ts", true],
  ["a note on the site", "company/site/quick-fixture.md", false],
  ["a note beside the docs", "docs/quick-fixture.md", false],
] as const) {
  check(`${what} ${selected ? "runs" : "does not run"} the groundwork check`, () => {
    put(path, "{}\n");
    assert.equal(planned().includes(groundwork[0]!), selected, planned().join("\n"));
  });
}

{
  // Every step is planned, which is more than a pipe holds, and whoever asked reads it a second late.
  reset();
  put("package.json", "{}\n");
  const late = spawn("node", ["packages/daedalus/scripts/quick-check.ts", "--plan"], { cwd: dir, stdio: ["ignore", "pipe", "ignore"] });
  await once(late.stdout, "readable");
  await new Promise((go) => { setTimeout(go, 1000); });
  let text = "";
  for await (const part of late.stdout) text += String(part);
  check("a long plan arrives whole at a reader who is late", () => assert.equal(JSON.parse(text).steps.length, cheap.length + steps.length));
}

rmSync(planFile, { force: true });
rmSync(dir, { recursive: true, force: true });
console.log(`${passed} passed`);
