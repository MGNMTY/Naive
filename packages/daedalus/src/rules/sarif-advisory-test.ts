// An advisory rule that found something is a fail in the SARIF log, though the dispatch calls its run ok (EE-730).
// The dispatch reports an advisory rule that exited 1 with `ok: true` and `exitCode: 1`; the log must not write that as a pass.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { ProcessFake } from "../../../effect-base/src/process.ts";
import { dispatchRule } from "./dispatch.ts";
import type { Rule } from "./schema.ts";
import { sarifOf } from "./sarif.ts";

const soft: Rule = {
  id: "daedalus:soft", about: "About daedalus:soft.", subject: "tree", move: "in-kit", file: "packages/daedalus/src/builds.ts",
  run: { _tag: "command", argv: ["node", "x.ts"] }, says: "what daedalus:soft says", lands: "advisory", severity: "advisory", before_required: [], decisions: [],
};

test("3.27.9, 3.27.10: an advisory rule whose command exits 1 is a result of kind fail at warning, as the dispatch really reports it", async () => {
  const report = await Effect.runPromise(dispatchRule("daedalus:soft", { root: "/repo", rules: [soft] }).pipe(Effect.provide(ProcessFake(() => ({ status: 1, stdout: "FAIL one thing", stderr: "" })))));
  assert.equal(report.ok, true);
  assert.equal(report.exitCode, 1);
  const [result] = sarifOf([report], [soft], { version: "1.2.3" }).runs[0]!.results ?? [];
  assert.equal(result!.kind, "fail");
  assert.equal(result!.level, "warning");
});

test("an advisory rule whose command exits 0 is still a pass at none", async () => {
  const report = await Effect.runPromise(dispatchRule("daedalus:soft", { root: "/repo", rules: [soft] }).pipe(Effect.provide(ProcessFake(() => ({ status: 0, stdout: "pass", stderr: "" })))));
  const [result] = sarifOf([report], [soft], { version: "1.2.3" }).runs[0]!.results ?? [];
  assert.equal(result!.kind, "pass");
  assert.equal(result!.level, "none");
});
