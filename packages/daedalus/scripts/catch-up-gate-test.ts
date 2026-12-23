// The catch-up gate (EE-485, docs/master/D11-build-readiness/gates-before-work.md part 1, CU-3 to CU-6 and CU-8): a
// pull request whose topic overlaps other open work carries, under the heading `Caught up`, one line for each, with
// `independent`, `after` or `replaces` and a reason. The rule is pure and every input is in memory, except the CU-6
// case, which runs the gate's read against a process stand-in that cannot reach GitHub. The two bug paths of the model
// (docs/master/daedalus/models/catch-up, cu-open-only.cfg and cu-newer-only.cfg) are cases here that the gate refuses.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Effect, Exit, Cause } from "effect";
import { answersOf, catchUpGate, EXCUSED, gateOf, overlaps, topicOf, type OpenWork, type WorkRef } from "./catch-up.ts";
import { BASELINES } from "./preflight-baselines.ts";
import { ProcessFake } from "../../kernel/src/ports/process.ts";
import { NodeFs } from "../../kernel/src/ports/fs.ts";
import { exitCode } from "../../kernel/src/ports/run.ts";

const root = new URL("../../..", import.meta.url).pathname;
const B15 = "docs/master/B15-programs/README.md";
const open = (pr: number, files: readonly string[]): OpenWork => ({ ref: { pr }, topic: topicOf(files, []), files });
const names = (...refs: WorkRef[]) => new Set(refs.map((r) => ("pr" in r ? `#${r.pr}` : r.branch)));
const run = (self: OpenWork, others: readonly OpenWork[], body: string, excused: readonly number[] = []) =>
  gateOf(self.ref, overlaps(self.topic, others, []), answersOf(body), names(self.ref, ...others.map((o) => o.ref)), new Set(excused));

test("answers: the lines under the heading Caught up, by number or branch, with the answer and the reason", () => {
  const body = [
    "## Why", "#9 after: not a Caught up line, it is above the heading.",
    "## Caught up", "", "- #12 independent: it changes the B15 runner and this one the B2 contract.",
    "* claude/x after: it adds the kind this build fills.", "#14 replaces", "", "## Verification", "#15 independent: below the section.",
  ].join("\n");
  const lines = answersOf(body);
  assert.deepEqual(lines.map((l) => [("pr" in l.ref ? l.ref.pr : l.ref.branch), l.answer]), [[12, "independent"], ["claude/x", "after"], [14, "replaces"]]);
  assert.match(lines[0]!.reason, /B15 runner/);
  assert.equal(lines[2]!.reason, "");
});

test("answers: a body with no Caught up heading answers nothing", () => {
  assert.deepEqual(answersOf("## Why\n#12 independent: reason here.\n"), []);
  assert.deepEqual(answersOf(""), []);
});

test("CU-3: an overlapping pull request with no line fails, and the gate names it", () => {
  const v = run(open(1, [B15]), [open(2, [B15])], "## Caught up\n");
  assert.equal(v.state, "unanswered");
  assert.equal(v.failing.length, 1);
  assert.match(v.failing[0]!, /#2/);
});

test("CU-3: a line with no reason fails, and the gate names it", () => {
  const v = run(open(1, [B15]), [open(2, [B15])], "## Caught up\n#2 independent\n");
  assert.equal(v.failing.length, 1);
  assert.match(v.failing[0]!, /#2/);
  assert.match(v.failing[0]!, /reason/);
});

test("CU-3: a line whose answer is not independent, after or replaces does not answer", () => {
  const v = run(open(1, [B15]), [open(2, [B15])], "## Caught up\n#2 unrelated: it changes something else.\n");
  assert.equal(v.failing.length, 1);
  assert.match(v.failing[0]!, /#2/);
});

test("CU-3: every overlap answered independent with a reason is caught up; no overlap owes nothing", () => {
  const caught = run(open(1, [B15]), [open(2, [B15]), open(3, ["test.ts"])], "## Caught up\n- #2 independent: it changes the runner, this one the docs.\n");
  assert.deepEqual(caught, { state: "caught up", failing: [] });
  assert.deepEqual(run(open(1, [B15]), [open(3, ["test.ts"])], ""), { state: "nothing owed", failing: [] });
  assert.deepEqual(run(open(1, ["test.ts"]), [open(2, ["test.ts"])], ""), { state: "nothing owed", failing: [] });
});

test("CU-4: an after line waits while the other is open, and a replaces line waits while the other is open", () => {
  const after = run(open(1, [B15]), [open(2, [B15])], "## Caught up\n#2 after: it builds on the runner that one adds.\n");
  assert.equal(after.failing.length, 1);
  assert.match(after.failing[0]!, /#2.*merged/);
  const replaces = run(open(1, [B15]), [open(2, [B15])], "## Caught up\n#2 replaces: this one does the same work in one place.\n");
  assert.equal(replaces.failing.length, 1);
  assert.match(replaces.failing[0]!, /#2.*closed/);
});

test("CU-4: an after line on an open pull request that does not overlap still waits", () => {
  const v = run(open(1, [B15]), [open(3, ["test.ts"])], "## Caught up\n#3 after: it moves the test list first.\n");
  assert.equal(v.failing.length, 1);
  assert.match(v.failing[0]!, /#3/);
});

test("CU-4: a line that names something no longer open is ignored", () => {
  const v = run(open(1, [B15]), [], "## Caught up\n#2 after: it landed the runner.\n#5 replaces: it was closed for this one.\n#6 independent\n");
  assert.deepEqual(v, { state: "nothing owed", failing: [] });
});

test("bug path cu-newer-only: the older pull request answers the newer one too, so both sides owe a line", () => {
  const older = open(1, [B15]);
  const newer = open(2, [B15]);
  assert.match(run(older, [newer], "").failing.join("\n"), /#2/);
  assert.match(run(newer, [older], "").failing.join("\n"), /#1/);
  assert.equal(run(older, [newer], "## Caught up\n#2 independent: the runner, not the docs.\n").failing.length, 0);
});

test("bug path cu-open-only: a later push that reaches the shared view fails the run at that push, whatever an earlier run said", () => {
  const second = open(2, [B15]);
  const atOpen = open(1, ["docs/master/B2-the-element-contract-icom/README.md"]);
  assert.equal(run(atOpen, [second], "").state, "nothing owed");
  const afterPush = open(1, ["docs/master/B2-the-element-contract-icom/README.md", "docs/master/B15-programs/notes.md"]);
  const v = run(afterPush, [second], "");
  assert.equal(v.state, "unanswered");
  assert.match(v.failing.join("\n"), /#2/);
});

test("bug path cu-open-only: the gate runs on every push and every body edit of a pull request, and not in a merge group", () => {
  const yml = readFileSync(`${root}.github/workflows/preflight.yml`, "utf8");
  const types = /pull_request:\s*\n\s*types:\s*\[([^\]]*)\]/.exec(yml)?.[1]?.split(",").map((t) => t.trim()) ?? [];
  for (const t of ["opened", "synchronize", "reopened", "edited"]) assert.ok(types.includes(t), `pull_request types lack ${t}`);
  const step = /- name: Check the catch-up lines\n([\s\S]*?)(?=\n {6}- |\n*$)/.exec(yml)?.[1] ?? "";
  assert.match(step, /if: github\.event_name == 'pull_request'/);
  assert.match(step, /preflight\.ts --catch-up/);
});

test("CU-8: a pull request on the list of today's open work is not asked for lines", () => {
  const v = run(open(1, [B15]), [open(2, [B15])], "", [1]);
  assert.equal(v.state, "excused");
  assert.deepEqual(v.failing, []);
});

test("CU-8: every other pull request still answers one on the list", () => {
  const v = run(open(3, [B15]), [open(1, [B15])], "", [1]);
  assert.equal(v.state, "unanswered");
  assert.match(v.failing.join("\n"), /#1/);
});

test("CU-8: the list is a registered shrink-only baseline of pull request numbers, named in the data model", () => {
  const list: unknown = JSON.parse(readFileSync(`${root}${EXCUSED}`, "utf8"));
  assert.ok(list !== null && typeof list === "object" && "says" in list && "open" in list);
  assert.match(String(list.says), /may only shrink/);
  assert.ok(Array.isArray(list.open) && list.open.length > 0 && list.open.every((n: unknown) => Number.isInteger(n)));
  assert.ok(BASELINES.some((b) => b.file === EXCUSED));
  assert.match(readFileSync(`${root}packages/naive/src/records/data-model.json`, "utf8"), new RegExp(`"path": "${EXCUSED}"`));
});

test("CU-6: when GitHub cannot be read the gate stops with CannotRun, exit code 2, and does not pass", async () => {
  const exit = await Effect.runPromiseExit(catchUpGate(root, "owner/name", 1).pipe(
    Effect.provide(ProcessFake(() => ({ status: 1, stdout: "", stderr: "gh: could not resolve host" }))), Effect.provide(NodeFs)));
  assert.ok(Exit.isFailure(exit), "the gate passed with no read of GitHub");
  const error = Cause.findErrorOption(exit.cause);
  assert.ok(error._tag === "Some");
  assert.equal(error.value._tag, "CannotRun");
  assert.equal(exitCode(error.value), 2);
});
