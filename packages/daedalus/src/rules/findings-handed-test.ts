// A check started with `--findings` hands its findings over one by one, and each becomes a result of its own in the SARIF
// log (EE-730, EE-762). What it printed is trusted only when it is findings and agrees with the exit status.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { findingsLine, readFindings, type Found } from "../../../effect-base/src/findings.ts";
import { ProcessFake, type ProcessResult } from "../../../effect-base/src/process.ts";
import { dispatchRule, type RuleRunReport } from "./dispatch.ts";
import { sarifOf } from "./sarif.ts";
import type { Rule } from "./schema.ts";

const rule: Rule = {
  id: "daedalus:hands", about: "About it.", subject: "tree", move: "in-kit", file: "x.ts", run: { _tag: "command", argv: ["node", "x.ts", "--findings"] },
  says: "what it says", lands: "required", severity: "error", before_required: [], decisions: [],
};
const soft: Rule = { ...rule, id: "daedalus:soft", lands: "advisory", severity: "advisory" };
const silent: Rule = { ...rule, id: "daedalus:silent", run: { _tag: "command", argv: ["node", "x.ts"] } };
const two: readonly Found[] = [{ message: "first", file: "a/b.md", line: 3 }, { message: "about everything" }];
const answer = (status: number, stdout: string): ProcessResult => ({ status, stdout, stderr: "" });
const run = (r: Rule, result: ProcessResult) =>
  Effect.runPromise(dispatchRule(r.id, { root: "/r", rules: [r] }).pipe(Effect.match({ onSuccess: (report): RuleRunReport | string => report, onFailure: (e) => e.message }), Effect.provide(ProcessFake(() => result))));
const reportOf = async (r: Rule, result: ProcessResult): Promise<RuleRunReport> => { const out = await run(r, result); assert.ok(typeof out !== "string", String(out)); return out; };

test("what a check prints is read back as the same findings, and anything else is not findings", () => {
  assert.deepEqual(readFindings(`${findingsLine(two, "read 4 pages")}\n`), { findings: two, says: "read 4 pages" });
  for (const other of ["", "Error: no such file", "{}", '{"findings":[{"file":"a"}]}', '{"findings":[{"message":""}]}']) assert.equal(readFindings(other), undefined, other);
});

test("each finding handed over is one, with its file and line, and is one result in the log", async () => {
  const report = await reportOf(rule, answer(1, findingsLine(two, "read 4 pages")));
  assert.equal(report.ok, false);
  assert.equal(report.findingsCount, 2);
  assert.deepEqual(report.findings, two);
  assert.match(report.summary, /2 finding\(s\)\): read 4 pages/);
  assert.equal(report.output, "a/b.md:3  first\nabout everything");
  const results = sarifOf([report], [rule], { version: "1.0.0" }).runs[0]!.results!;
  assert.deepEqual(results.map((r) => [r.kind, r.message.text, r.locations?.[0]?.physicalLocation?.region?.startLine]), [["fail", "first", 3], ["fail", "about everything", undefined]]);
});

test("no findings and a pass is a pass, and an advisory rule's findings leave the run ok", async () => {
  const clean = await reportOf(rule, answer(0, findingsLine([])));
  assert.deepEqual([clean.ok, clean.findings], [true, []]);
  const advisory = await reportOf(soft, answer(1, findingsLine(two)));
  assert.deepEqual([advisory.ok, advisory.exitCode, advisory.findingsCount], [true, 1, 2]);
});

test("findings beside a pass, or a failure that names none, could not run: the verdict is not clear", async () => {
  assert.match(String(await run(rule, answer(0, findingsLine(two)))), /its verdict is not clear/);
  assert.match(String(await run(rule, answer(1, findingsLine([])))), /its verdict is not clear/);
});

test("a check that exits 1 and prints something else, a crash say, keeps its one failing result for the whole run", async () => {
  const report = await reportOf(rule, answer(1, "TypeError: x is not a function"));
  assert.deepEqual([report.ok, report.findingsCount, report.findings], [false, 1, undefined]);
  assert.match(report.output, /TypeError/);
});

test("findings from a check that was not asked for them are left as what it printed", async () => {
  assert.equal((await reportOf(silent, answer(1, findingsLine(two)))).findings, undefined);
});
