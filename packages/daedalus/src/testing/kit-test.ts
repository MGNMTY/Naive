// The acceptance test of build record daedalus-ci-pin: which Daedalus checks a pull request runs from the released
// kit, and which from the branch under test (EE-371, docs/master/daedalus/models/inherit). The rules are pure, so this test
// reads them directly; test.ts turns each answer into a step and .github/workflows/test.yml provides the checkout.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { atLeast, branchCanaryRuns, CHECKS, kitRun, kitTold, type KitCheck, verdictRuns } from "./kit.ts";

const ROOT = new URL("../../../../", import.meta.url).pathname;
const IDS: KitCheck[] = ["placement", "deletions", "canary", "verdict"];

test("every check in the table names a script this checkout holds", () => {
  for (const id of IDS) {
    assert.ok(existsSync(`${ROOT}${CHECKS[id].script}`), `${id} names ${CHECKS[id].script}, which this checkout does not hold`);
  }
});

test("no check waits for a release this kit has not reached, so a check that runs from the branch always has an end (EE-451, EE-565)", () => {
  const { version } = JSON.parse(readFileSync(`${ROOT}packages/daedalus/package.json`, "utf8")) as { version: string };
  for (const id of IDS) assert.ok(atLeast(version, CHECKS[id].since), `${id} waits for ${CHECKS[id].since}, and the kit here is ${version}`);
});

test("atLeast compares the three parts as numbers and reads a version it cannot parse as older", () => {
  assert.equal(atLeast("0.2.0", "0.2.0"), true);
  assert.equal(atLeast("0.2.1", "0.2.0"), true);
  assert.equal(atLeast("1.0.0", "0.9.9"), true);
  assert.equal(atLeast("0.10.0", "0.9.0"), true);
  assert.equal(atLeast("0.1.0", "0.2.0"), false);
  assert.equal(atLeast("0.2", "0.2.0"), false);
  assert.equal(atLeast("v0.2.0", "0.2.0"), false);
});

test("with no kit checkout every check runs from the branch and says why", () => {
  for (const id of IDS) {
    const r = kitRun(id, null, "9.9.9", "/repo");
    assert.equal(r.from, "branch", `${id} has no kit to run from`);
    assert.match(r.why, /DAEDALUS_KIT/);
    assert.equal(r.argv[0], CHECKS[id].script);
    assert.deepEqual(r.argv.slice(-2), ["--root", "/repo"]);
  }
});

test("with no release pinned every check runs from the branch and says why", () => {
  for (const id of IDS) {
    const r = kitRun(id, "/kit", null, "/repo");
    assert.equal(r.from, "branch", `${id} has no release to run from`);
    assert.match(r.why, /pins no release/);
    assert.equal(r.argv[0], CHECKS[id].script);
  }
});

test("a pin older than the release a check needs runs it from the branch, naming both versions", () => {
  for (const id of IDS) {
    const r = kitRun(id, "/kit", "0.1.0", "/repo");
    assert.equal(r.from, "branch", `${id} must not be judged by the 0.1.0 kit`);
    assert.match(r.why, /0\.1\.0/);
    assert.match(r.why, new RegExp(CHECKS[id].since.replaceAll(".", "\\.")));
    assert.equal(r.argv[0], CHECKS[id].script);
  }
});

test("a pin at the release a check needs runs it from the kit checkout, against the root", () => {
  for (const id of IDS) {
    const r = kitRun(id, "/tmp/kit/", CHECKS[id].since, "/repo");
    assert.equal(r.from, "release", `${id} is judged by its own release`);
    assert.equal(r.why, "");
    assert.equal(r.argv[0], `/tmp/kit/${CHECKS[id].script}`);
    assert.deepEqual(r.argv.slice(1), [...CHECKS[id].argv, "--root", "/repo"]);
  }
});

test("the branch's own canary runs beside the release's, and only then", () => {
  const release = kitRun("canary", "/kit", CHECKS.canary.since, "/repo");
  const branch = kitRun("canary", null, CHECKS.canary.since, "/repo");
  assert.equal(branchCanaryRuns(release, true), true);
  assert.equal(branchCanaryRuns(release, false), false);
  assert.equal(branchCanaryRuns(branch, true), false);
});

test("the last release judges a change to the kit, and nothing stands in for it", () => {
  assert.equal(verdictRuns(kitRun("verdict", "/kit", "0.3.11", "/repo"), true), true);
  assert.equal(verdictRuns(kitRun("verdict", "/kit", "0.3.11", "/repo"), false), false, "a change elsewhere is judged by the checks main holds");
  assert.equal(verdictRuns(kitRun("verdict", "/kit", "0.3.10", "/repo"), true), false, "an older release can't judge another checkout, and the branch would judge itself");
  assert.equal(verdictRuns(kitRun("verdict", null, "0.3.11", "/repo"), true), false);
  assert.equal(verdictRuns(kitRun("verdict", "/kit", "0.3.11", "/repo", "pull_request"), true), true);
  const queued = kitRun("verdict", "/kit", "0.3.11", "/repo", "merge_group");
  assert.equal(verdictRuns(queued, true), false, "the queue squashes the change, and the release's preflight finds no skeleton commit there");
  assert.equal(kitTold(queued, "/kit"), "daedalus verdict: left out (the merge queue squashes a pull request, and the release judged it before)");
  assert.equal(kitRun("canary", "/kit", "0.3.11", "/repo", "merge_group").from, "release", "the queue still runs every other check from the release");
});

test("a run says which release or branch each check comes from, and that the verdict is left out when no release can give it", () => {
  const told = (check: KitCheck, kit: string | null, pin: string | null) => kitTold(kitRun(check, kit, pin, "/repo"), kit);
  assert.equal(told("verdict", "/kit", "0.3.11"), "daedalus verdict: from the release kit at /kit");
  assert.match(told("verdict", "/kit", "0.3.10"), /^daedalus verdict: left out \(the pin is 0\.3\.10 and verdict needs 0\.3\.11/);
  for (const [kit, pin] of [[null, "0.3.11"], ["/kit", null]] as const) {
    assert.match(told("verdict", kit, pin), /^daedalus verdict: left out \(.*no release judges this change\)$/);
    assert.match(told("canary", kit, pin), /^daedalus canary: from the branch \(.*canary runs from the branch under test\)$/);
  }
});
