// The daily shipping lesson is an issue, and never a pull request (EE-802): the job that writes it can change nothing in the
// repository, and its instructions ask for one issue with the line for the ledger.
//   node --test packages/daedalus/scripts/ship/lesson-as-issue-test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const workflow = readFileSync(new URL("../../../../.github/workflows/ship-steward.yml", import.meta.url), "utf8");
/** The text of the job `learn`, up to the next job or the end of the file. */
const job = /^ {2}learn:\n(?:(?: {3,}.*)?\n)*/m.exec(workflow)?.[0] ?? "";
const granted = new Map([...(/^ {4}permissions:\n((?: {6}.*\n)+)/m.exec(job)?.[1] ?? "").matchAll(/^ {6}([\w-]+): (\w+)$/gm)].map((m) => [m[1], m[2]]));

test("the job may write an issue, and only read the code and the pull requests", () => {
  assert.equal(granted.get("issues"), "write");
  assert.equal(granted.get("contents"), "read");
  assert.equal(granted.get("pull-requests"), "read");
});

test("the model works with the job's own token, so these rights are the ones it has", () => {
  assert.match(job, /^ {10}github_token: \$\{\{ github\.token \}\}$/m);
  assert.equal(granted.has("id-token"), false);
});

test("its instructions ask for one issue that is edited while it is open, and for no branch, file or pull request", () => {
  assert.match(job, /Open one issue with `gh issue create`/);
  assert.match(job, /If an open issue with that label is there, edit it/);
  assert.match(job, /You change no file, push no branch and open no PR/);
  assert.doesNotMatch(job, /open a PR/i);
});

test("the ledger is the one list of lessons: the ship loop keeps none of its own", () => {
  const skill = (name: string) => readFileSync(new URL(`../../../../.claude/skills/${name}/SKILL.md`, import.meta.url), "utf8");
  assert.doesNotMatch(skill("ship-loop"), /^## Lessons/m);
  assert.match(skill("self-improve"), /^## Ledger/m);
});
