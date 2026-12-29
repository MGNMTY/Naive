// Tests that a verdict which waits for the quotes settles though GitHub's list shows a write late (EE-661,
// docs/master/daedalus/models/quotes/lateread.cfg). It runs the workflows' own steps with a `gh` whose list of statuses
// leaves out each new status for the first few reads, to the job that wrote it as well.
//   node packages/daedalus/scripts/ship/quotes-late-read-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url)), root = join(here, "../../../.."), SCRIPT = join(here, "settle-quotes.sh");
const HEAD = "0123456789abcdef0123456789abcdef01234567";
/** Each status is kept with the number of reads made before it. The list shows it once LATE more reads have gone by. */
const GH = `#!/usr/bin/env node
const fs = require("node:fs"), { execFileSync } = require("node:child_process");
const args = process.argv.slice(3), path = args[0], file = process.env.STATUSES, late = Number(process.env.LATE);
const kept = JSON.parse(fs.readFileSync(file, "utf8"));
const fields = Object.fromEntries(args.flatMap((a, i) => a === "-f" ? [[args[i + 1].split("=")[0], args[i + 1].slice(args[i + 1].indexOf("=") + 1)]] : []));
const jq = args.includes("--jq") ? args[args.indexOf("--jq") + 1] : null;
let out = {};
if (fields.state) kept.all.unshift({ ...fields, at: kept.reads });
else if (/\\/statuses/.test(path)) { out = kept.all.filter((s) => kept.reads - s.at >= late); kept.reads += 1; }
else if (/\\/pulls\\//.test(path)) out = { head: { sha: process.env.HEAD } };
fs.writeFileSync(file, JSON.stringify(kept));
if (jq) process.stdout.write(execFileSync("jq", ["-r", jq], { input: JSON.stringify(out) }));
`;
const SLEEP = `#!/bin/sh\necho "$1" >> "$SLEPT"\n`;
const step = (workflow: string, name: string): string => {
  const lines = readFileSync(join(root, ".github/workflows", workflow), "utf8").split("\n");
  const at = lines.indexOf("        run: |", lines.indexOf(`      - name: ${name}`));
  const end = lines.findIndex((l, i) => i > at && l !== "" && !l.startsWith("          "));
  return lines.slice(at + 1, end < 0 ? undefined : end).map((l) => l.slice(10)).join("\n");
};
interface Status { readonly context: string; readonly state: string; readonly description: string }
interface Ran { readonly verdicts: readonly string[]; readonly posted: readonly Status[]; readonly slept: readonly number[] }
type Event = "agent" | "PASS" | "FAIL";
/** Runs the agent's step and the comments' steps one after the other, and gives the verdict that stands after each. */
const play = (late: number, events: readonly Event[], env: Readonly<Record<string, string>> = {}): Ran => {
  const dir = mkdtempSync(join(tmpdir(), "quotes-late-"));
  try {
    for (const [name, text] of [["gh", GH], ["sleep", SLEEP]] as const) { writeFileSync(join(dir, name), text); chmodSync(join(dir, name), 0o755); }
    writeFileSync(join(dir, "statuses.json"), JSON.stringify({ reads: 0, all: [] }));
    writeFileSync(join(dir, "slept"), "");
    const all = (): Status[] => JSON.parse(readFileSync(join(dir, "statuses.json"), "utf8")).all;
    const verdicts = events.map((event) => {
      const script = event === "agent"
        ? step("verifier-agent.yml", "Post the verdict").replace("git show origin/main:packages/daedalus/scripts/ship/settle-quotes.sh", `cat ${SCRIPT}`).replaceAll("comment.md", join(dir, "comment.md"))
        : step("verifier.yml", "Post the quotes status");
      const r = spawnSync("bash", ["-c", script], { cwd: root, encoding: "utf8", env: {
        PATH: `${dir}:${process.env.PATH}`, STATUSES: join(dir, "statuses.json"), SLEPT: join(dir, "slept"), LATE: String(late), GITHUB_REPOSITORY: "o/r", HEAD, PR: "1",
        OUT: JSON.stringify({ checked: [{ claim: "c", evidence: "e" }], defects: [], unsettled: [], quoted: [{ record: "EE-1", message: "cmsg_yes" }] }),
        BODY: `QUOTES ${event} ${HEAD}`, ...env } });
      assert.equal(r.stderr, "");
      assert.equal(r.status, 0);
      return all().find((s) => s.context === "verifier")?.state ?? "none";
    });
    return { verdicts, posted: all(), slept: readFileSync(join(dir, "slept"), "utf8").split("\n").filter(Boolean).map(Number) };
  } finally { rmSync(dir, { recursive: true, force: true }); }
};

test("the comparison's own status shows late, and the verdict that waits is still settled", () => {
  for (const late of [1, 3]) {
    assert.deepEqual(play(late, ["agent", "PASS"]).verdicts, ["pending", "success"], `${late} reads late`);
    assert.deepEqual(play(late, ["agent", "FAIL"]).verdicts, ["pending", "failure"], `${late} reads late`);
  }
});
test("the verifier's own status shows late, and the comparison that came first is still found", () => {
  assert.deepEqual(play(2, ["PASS", "agent"]).verdicts, ["none", "success"]);
  assert.deepEqual(play(2, ["FAIL", "agent"]).verdicts, ["none", "failure"]);
});
test("a second comparison that shows late replaces the first, so a refused quote never keeps a pass", () => {
  assert.deepEqual(play(2, ["agent", "PASS", "FAIL"]).verdicts, ["pending", "success", "failure"]);
});
test("a verdict nobody compared the quotes for goes on waiting, and nothing is written over it", () => {
  const { verdicts, posted } = play(2, ["agent"]);
  assert.deepEqual(verdicts, ["pending"]);
  assert.equal(posted.length, 1);
});
test("on GitHub's machines each settling looks for twenty seconds at least before it ends, and on others it does not wait", () => {
  const total = (ran: Ran): number => ran.slept.reduce((sum, s) => sum + s, 0);
  assert.ok(total(play(0, ["agent"], { GITHUB_ACTIONS: "true" })) >= 20);
  assert.equal(total(play(0, ["agent"])), 0);
});
