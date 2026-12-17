// The README template is in the build kit (EE-359, EE-361): the acceptance test of build record
// zones-daedalus-template. It holds the move itself, not what the template says: the file sits at
// packages/daedalus/readme-template.md and not at docs/readme-template.md, it still carries the README shape the
// docs checks hold a README to, and the two docs that send a writer to it name it at its new path.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../..", import.meta.url).pathname;
/** Where the template was, and where it is. */
export const WAS = "docs/readme-template.md";
export const NOW = "packages/daedalus/readme-template.md";
/** The docs that send a writer to the template, each of which must name it at its new path. */
export const CALLERS: readonly string[] = ["AGENTS.md", "packages/naive/src/engine/README.md"];

test("the README template is in the build kit and not under docs/", () => {
  assert.equal(existsSync(join(root, WAS)), false, `${WAS} is still there`);
  assert.equal(existsSync(join(root, NOW)), true, `${NOW} is missing`);
});

test("the template still carries the README shape", () => {
  const text = readFileSync(join(root, NOW), "utf8");
  for (const heading of ["## What this is", "## Where things are", "## Run and test", "## How it connects", "## Not built"]) {
    assert.ok(text.includes(heading), `${NOW} has no ${heading} section`);
  }
});

test("every doc that sends a writer to the template names its new path", () => {
  for (const caller of CALLERS) {
    const text = readFileSync(join(root, caller), "utf8");
    assert.ok(text.includes(NOW), `${caller} does not name ${NOW}`);
    assert.ok(!text.includes(WAS), `${caller} still names ${WAS}`);
  }
});
