// What the quick check prints reaches a program that reads it through a pipe whole, however long it is (EE-515).
// Node writes to a pipe in the background on Linux, so a script that calls process.exit straight after console.log cuts
// off what the pipe has not taken yet. The plan grows with every step test.ts gains, so one day it passes what a pipe holds.
// This test makes the plan and the list far longer than that, in a throwaway repository.
//
//   node packages/daedalus/scripts/quick-check-pipe-test.ts

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { cheap, steps } from "../../../test.ts";

const root = new URL("../../..", import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), "quick-check-pipe-"));
const sh = (cmd: string, ...args: string[]) => {
  const r = spawnSync(cmd, args, { cwd: dir, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  assert.equal(r.status, 0, `${cmd} ${args.join(" ")}: ${r.stderr.slice(0, 2000)}`);
  return r.stdout;
};
const git = (...args: string[]) => sh("git", "-c", "user.name=t", "-c", "user.email=t@example.com", ...args);

// Long names on many steps: one script that exists, asked for again and again under other names.
const EXTRA = 400;
const LAST = `padding step ${EXTRA - 1}`;
const padding = Array.from({ length: EXTRA }, (_, i) => `  ["padding step ${i}: ${"a long name ".repeat(200)}", "node", ["packages/naive/src/records/validate.ts", "--${i}"]],\n`).join("");

try {
  const scripts = new Set([...cheap, ...steps].flatMap((s) => s[2]).filter((a) => /\.(ts|mjs)$/.test(a) && existsSync(join(root, a))));
  // The two folders go over whole, so a new import beside the quick check or test.ts needs no word here.
  for (const f of ["packages/daedalus/scripts", "packages/daedalus/src/testing", "test.ts", ...scripts]) cpSync(join(root, f), join(dir, f), { recursive: true });
  const before = readFileSync(join(dir, "test.ts"), "utf8");
  const anchor = '  ["decision ids are unique"';
  assert.equal(before.split(anchor).length, 2, "one place in test.ts to put the padding");
  writeFileSync(join(dir, "test.ts"), before.replace(anchor, `${padding}${anchor}`));
  git("init", "-q", "-b", "main");
  git("add", "-A");
  git("commit", "-q", "-m", "base");
  git("checkout", "-q", "-b", "work");

  // A change to what is installed plans every step.
  writeFileSync(join(dir, "package-lock.json"), "{}\n");
  const text = sh("node", "packages/daedalus/scripts/quick-check.ts", "--base", "main", "--reads", "--plan");
  assert.ok(text.endsWith("}\n"), `the plan is cut off after ${text.length} characters`);
  const plan: { shards: number, steps: string[] } = JSON.parse(text);
  assert.ok(text.length > 512 * 1024, `the plan is ${text.length} characters, too short to fill a pipe`);
  assert.equal(plan.steps.filter((name) => name.startsWith("padding step ")).length, EXTRA);
  console.log("ok a plan longer than a pipe holds is read whole");

  // A change to the script every padding step runs lists all of them.
  rmSync(join(dir, "package-lock.json"));
  const script = join(dir, "packages/naive/src/records/validate.ts");
  writeFileSync(script, `${readFileSync(script, "utf8")}\n// changed\n`);
  const list = sh("node", "packages/daedalus/scripts/quick-check.ts", "--list");
  assert.ok(list.length > 512 * 1024, `the list is cut off, or too short to fill a pipe: ${list.length} characters`);
  assert.ok(list.includes(LAST) && list.endsWith("\n"), `the list is cut off after ${list.length} characters`);
  assert.equal(list.split("\n").filter((line) => line.startsWith("  padding step ")).length, EXTRA);
  console.log("ok a list longer than a pipe holds is read whole");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
