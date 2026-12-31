// A page of docs/master that lies deeper than a view's own pages, such as a model's note, or outside every view, is read
// too (EE-762). It owes no design, section, header or gap table of its own, so only the rules for any text hold it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { Files, NodeFs } from "../../../effect-base/src/fs.ts";
import { fakeProcess, Process } from "../../../effect-base/src/process.ts";
import { checkEveryDraft, noteAt } from "./check-draft.ts";

const NOTE = "docs/master/B15-programs/models/staleness/README.md", OUTSIDE = "docs/master/README.md";

/** Runs the check with git saying these pages changed, and each of them holding this text. */
const run = (changed: readonly string[], text: string) => {
  const proc = fakeProcess((spec) => {
    const args = (spec.args ?? []).slice(2);
    if (args[0] === "merge-base") return { status: 0, stdout: "abc123\n", stderr: "" };
    if (args[0] === "diff") return { status: 0, stdout: changed.join("\n"), stderr: "" };
    if (args[0] === "ls-files") return { status: 0, stdout: "", stderr: "" };
    return { status: 1, stdout: "", stderr: "" };
  });
  const files = Layer.effect(Files, Effect.map(Files, (real) => ({
    ...real, readText: (path: string) => changed.some((c) => path.endsWith(`/${c}`)) ? Effect.succeed(text) : real.readText(path),
  }))).pipe(Layer.provide(NodeFs));
  return Effect.runPromise(checkEveryDraft().pipe(Effect.provide(Layer.mergeAll(files, Layer.succeed(Process, proc)))));
};

test("a deeper page is a note of the view it lies in, one outside every view is a note of none, and any other file is no page", () => {
  assert.deepEqual(noteAt(NOTE, ["B15-programs"]), { as: "B15-programs", note: true });
  assert.deepEqual(noteAt("docs/master/B15-programs-more/x.md", ["B15-programs"]), { as: undefined, note: true });
  for (const none of ["docs/master/B15-programs/models/staleness/st-design.cfg", "packages/naive/README.md"]) assert.equal(noteAt(none, ["B15-programs"]), null, none);
});

test("a note that breaks no rule for any text has no finding, though it has no design, section, header or gap table", async () => {
  assert.deepEqual(await run([NOTE], "# A model\n\nWhat it holds.\n"), { drafts: 1, findings: [] });
});

test("a note that breaks one is a finding on that page, inside a view and outside every view", async () => {
  const r = await run([NOTE, OUTSIDE], "# A model\n\nIt runs on the platform.\n");
  assert.equal(r.drafts, 2);
  assert.deepEqual(r.findings.map((f) => f.file).sort(), [NOTE, OUTSIDE].sort());
  for (const f of r.findings) assert.match(f.message, /^platform word: /);
});
