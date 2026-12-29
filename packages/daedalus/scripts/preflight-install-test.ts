// The preflight installs with --ignore-scripts, so no package runs code of its own there. Microsoft's SARIF validator makes
// its program executable in such a script, and without it a build whose locked test starts the validator reads as not ready
// (EE-735, EE-339). The workflow's own step is run here, on a program that may not be started and where there is none.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { Effect } from "effect";
import { Files } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { runPromise } from "../../effect-base/src/run.ts";

const root = new URL("../../..", import.meta.url).pathname;
const TOOL = "node_modules/@microsoft/sarif-multitool-linux/Sarif.Multitool";
const steps = readFileSync(join(root, ".github/workflows/preflight.yml"), "utf8").split("\n      - ");
const install = steps.findIndex((s) => s.startsWith("run: npm ci"));
const at = steps.findIndex((s) => s.startsWith("name: Let the SARIF validator start"));

/** The step's own command, run in an empty folder that holds the program or doesn't. */
const runStep = Effect.fn("preflight-install-test.runStep")(function* (installed: boolean) {
  const fs = yield* Files;
  const dir = yield* fs.makeTempDirectory("preflight-install-");
  const sh = (command: string) => runProcess({ feature: "test", command: "bash", args: ["-e", "-c", command], cwd: dir });
  if (installed) {
    yield* sh(`mkdir -p ${dirname(TOOL)}`);
    yield* fs.writeText(join(dir, TOOL), "#!/bin/sh\necho started\n");
  }
  const before = yield* sh(`./${TOOL}`);
  const step = yield* sh(/^ +run: (.+)$/m.exec(steps[at]!)![1]!);
  const after = yield* sh(`./${TOOL}`);
  return { before: before.status, step: step.status, after: after.status, said: after.stdout.trim() };
});

test("the install runs no package's own scripts, and the step that lets the validator start comes straight after it", () => {
  assert.match(steps[install] ?? "", /^run: npm ci --ignore-scripts$/m);
  assert.equal(at, install + 1);
  assert.doesNotMatch(steps[at]!, /^ +if:/m, "it runs on a pull request and in the merge queue alike");
});

test("a validator that may not be started before the step starts after it", async () => {
  assert.ok(at > 0, "preflight.yml has no such step");
  assert.deepEqual(await runPromise(runStep(true)), { before: 126, step: 0, after: 0, said: "started" });
});

test("where the validator isn't installed the step passes and does nothing", async () => {
  assert.ok(at > 0, "preflight.yml has no such step");
  const r = await runPromise(runStep(false));
  assert.deepEqual([r.step, r.after], [0, 127]);
});
