// Verifier notes become tracked follow-ups (gaps-first item 8): a PASS+NOTES verdict lands the pull request, so its
// notes would vanish at merge. A workflow that runs after the verifier agent files them as one issue, owned by the pull
// request's author and labelled verifier-notes, so they stay open until someone closes them. It is its own workflow
// because the Claude action refuses to run on a pull request that changes the workflow holding it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const yml = readFileSync(new URL("../../../../.github/workflows/verifier-notes.yml", import.meta.url), "utf8");

test("it runs when the verifier agent finishes", () => {
  assert.match(yml, /workflow_run:\s*\n\s*workflows: \[verifier-agent\]/);
  assert.match(yml, /types: \[completed\]/);
});
test("a PASS+NOTES verdict for the run's head opens an issue labelled verifier-notes, assigned to the author", () => {
  assert.match(yml, /PASS\+NOTES/);
  assert.match(yml, /head_sha/);
  assert.match(yml, /labels\[\]=verifier-notes/);
  assert.match(yml, /assignees\[\]=/);
});
test("the workflow may write issues and checks out no code", () => {
  assert.match(yml, /issues: write/);
  assert.doesNotMatch(yml, /actions\/checkout/);
});
