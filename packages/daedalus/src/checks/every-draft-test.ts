// A run of every rule checks every design draft in the repository (EE-762): each view's README, and each page right
// beside one, that this branch writes. A stand-in process answers for git; the pages and the rules are the repository's own.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { fakeProcess, Process } from "../../../effect-base/src/process.ts";
import { checkEveryDraft, pageAt } from "./check-draft.ts";

const SKILLS = "docs/master/daedalus/build-method-program/skills.md";
const VIEW = "docs/master/daedalus/build-method-program/README.md";

/** Runs the check with git saying these pages changed, these are new, and main holds no page word for word. */
const run = (answers: { readonly changed?: readonly string[]; readonly untracked?: readonly string[]; readonly noMain?: boolean }) => {
  const proc = fakeProcess((spec) => {
    const args = (spec.args ?? []).slice(2);
    if (args[0] === "merge-base") return answers.noMain === true ? { status: 128, stdout: "", stderr: "fatal: Not a valid object name origin/main" } : { status: 0, stdout: "abc123\n", stderr: "" };
    if (args[0] === "diff") return { status: 0, stdout: (answers.changed ?? []).join("\n"), stderr: "" };
    if (args[0] === "ls-files") return { status: 0, stdout: (answers.untracked ?? []).join("\n"), stderr: "" };
    return { status: 1, stdout: "", stderr: "" };
  });
  return Effect.runPromise(checkEveryDraft().pipe(
    Effect.match({ onSuccess: (r) => ({ ...r, refused: undefined }), onFailure: (e) => ({ drafts: 0, findings: [], refused: e.message }) }),
    Effect.provide(Layer.mergeAll(NodeFs, Layer.succeed(Process, proc)))));
};

test("a view's README is a whole view, a page beside it is a page, and a file deeper down or outside a view is neither", () => {
  const folders = ["B9-x", "daedalus/y"];
  assert.deepEqual(pageAt("docs/master/B9-x/README.md", folders), { as: "B9-x", page: false });
  assert.deepEqual(pageAt("docs/master/daedalus/y/more.md", folders), { as: "daedalus/y", page: true });
  for (const none of ["docs/master/B9-x/models/m/README.md", "docs/master/README.md", "docs/master/B9-x/data.json", "packages/naive/README.md"]) assert.equal(pageAt(none, folders), null, none);
});

test("each view's README, and each page right beside one, that this branch writes is checked, changed or new, once each, and each finding names its page and its rule", async () => {
  const r = await run({ changed: [VIEW, SKILLS, "docs/master/roadmap/items/maintenance.json"], untracked: [SKILLS] });
  assert.equal(r.refused, undefined);
  assert.equal(r.drafts, 2);
  // Neither page is on main in this run, so each owes a design that runs unless it links one.
  const running = r.findings.filter((f) => f.message.startsWith("running code: "));
  assert.ok(running.length > 0);
  for (const f of r.findings) assert.ok(f.file === VIEW || f.file === SKILLS, f.file);
});

test("a branch that writes no page has no draft and no finding", async () => {
  assert.deepEqual(await run({}), { drafts: 0, findings: [], refused: undefined });
});

test("where main is not in the checkout, which pages are drafts cannot be told, so the check could not run", async () => {
  assert.match((await run({ noMain: true })).refused!, /which pages are drafts cannot be told/);
});
