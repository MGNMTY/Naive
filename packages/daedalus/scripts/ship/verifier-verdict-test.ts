import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

const workflows = new URL("../../../../.github/workflows/", import.meta.url);
const read = (name: string): string => readFileSync(new URL(name, workflows), "utf8");
const agent = read("verifier-agent.yml");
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
