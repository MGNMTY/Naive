import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

const workflows = new URL("../../../../.github/workflows/", import.meta.url);
const read = (name: string): string => readFileSync(new URL(name, workflows), "utf8");
const agent = read("verifier-agent.yml");
const instructions = readFileSync(new URL("verifier.md", import.meta.url), "utf8");
const rule = /word=\$\(printf '%s' "\$\{OUT:-\}" \| jq -r '([^']+)'/.exec(agent)?.[1] ?? assert.fail("the workflow holds no verdict rule");
const verdict = (answer: unknown): string => execFileSync("jq", ["-r", rule], { input: JSON.stringify(answer), encoding: "utf8" }).trim();

const checked = [{ claim: "the retry stops after three", evidence: "retry-test.ts:14" }];
const defects = [{ where: "a.ts:3", problem: "never releases the lock" }];
const unsettled = [{ claim: "TLC holds on 81 states", needs: "a TLC run" }];

test("a change with everything settled passes", () => assert.equal(verdict({ checked, defects: [], unsettled: [] }), "PASS"));
test("one doubt fails, however much else was checked", () => assert.equal(verdict({ checked, defects: [], unsettled }), "FAIL"));
test("one defect fails", () => assert.equal(verdict({ checked, defects, unsettled: [] }), "FAIL"));
test("an answer that checked nothing fails", () => assert.equal(verdict({ checked: [], defects: [], unsettled: [] }), "FAIL"));
test("an answer missing a list is no verdict", () => assert.equal(verdict({ checked, defects: [] }), ""));
test("no workflow accepts a pass with notes, and none files an issue from a verdict", () => {
  for (const name of readdirSync(workflows).filter((f) => f.endsWith(".yml"))) {
    assert.doesNotMatch(read(name), /PASS\\?\+NOTES/, name);
    assert.doesNotMatch(read(name), /verifier-notes/, name);
  }
});
test("the job that runs the pull request's code holds no secret and cannot write", () => {
  const evidence = agent.slice(agent.indexOf("  evidence:\n"), agent.indexOf("  verify:\n"));
  assert.match(evidence, /permissions:\n {6}contents: read\n {4}steps:/);
  assert.doesNotMatch(evidence, /secrets\.|github\.token|: write/);
});
const evidence = agent.slice(agent.indexOf("  evidence:\n"), agent.indexOf("  verify:\n"));
test("the evidence is judged from the newest commit of the base the branch holds, not the stale one the event carries", () => {
  assert.match(evidence, /BASE=\$\(git merge-base "origin\/\$BASE_REF" "\$HEAD"\)/);
  assert.doesNotMatch(evidence, /pull_request\.base\.sha/);
});
test("the verifier settles what it can read before it calls a claim unsettled, and leaves the other required checks to themselves", () => {
  assert.match(instructions, /A file you have not opened is not an unsettled claim: open it\./);
  assert.match(instructions, /The checks `test`, `docs-required` and `preflight` are required beside you/);
  assert.match(instructions, /A number with nothing to show it stays unsettled\./);
});
test("the verifier reads the whole change and its commits as files, so a refused git command settles nothing and blocks nothing", () => {
  assert.match(evidence, /git diff "\$BASE\.\.\.\$HEAD" > "\$RUNNER_TEMP\/evidence\/change\.diff"/);
  assert.match(evidence, /run commits git log /);
  assert.match(instructions, /all of `\.verifier-evidence\/change\.diff`/);
  assert.doesNotMatch(instructions, /`git (diff|log)/);
});
test("a claim a required check settles does not fail the change, and every other doubt does", () => {
  const doubt = (settled_by: string) => ({ claim: "TLC holds on 81 states", needs: "a TLC run", settled_by });
  assert.equal(verdict({ checked, defects: [], unsettled: [doubt("test"), doubt("preflight"), doubt("docs-required")] }), "PASS");
  assert.equal(verdict({ checked, defects: [], unsettled: [doubt("test"), doubt("nothing")] }), "FAIL");
  assert.equal(verdict({ checked, defects: [], unsettled: [doubt("evidence")] }), "FAIL", "only a required check settles a claim");
  assert.equal(verdict({ checked, defects, unsettled: [doubt("test")] }), "FAIL", "a defect is not settled by a check");
  assert.match(agent, /"settled_by":\{"type":"string","enum":\["test","docs-required","preflight","nothing"\]\}/);
});
test("the verifier follows main's instructions, never the branch's", () => {
  assert.match(agent, /git show origin\/main:packages\/daedalus\/scripts\/ship\/verifier\.md/);
  assert.match(agent, /prompt: \$\{\{ steps\.prompt\.outputs\.text \}\}/);
});
test("a quick check that runs too long is stopped inside the evidence job's own limit, so the verifier still answers", () => {
  const job = Number(/timeout-minutes: (\d+)/.exec(evidence)?.[1]);
  const quick = Number(/run quick-check timeout --kill-after=10s (\d+)m node packages\/daedalus\/scripts\/quick-check\.ts/.exec(evidence)?.[1]);
  assert.ok(quick >= 10 && job - quick >= 10, `quick check ${quick} min inside a job of ${job} min`);
  assert.match(instructions, /`exit 124` in `quick-check\.txt` means it was stopped at its time limit\./);
  assert.match(instructions, /A `FAIL` line above it is still a defect\./);
});
test("the evidence job installs Postgres 18 before the quick check, which runs the database tests a change touches (EE-546)", () => {
  const install = evidence.indexOf("sudo apt-get install -y postgresql-18"), quick = evidence.indexOf("run quick-check ");
  assert.ok(install > 0 && install < quick);
});
