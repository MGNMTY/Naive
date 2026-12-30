// Tests for the SARIF 2.1.0 log of Daedalus's rule runs (EE-730, EE-734, EE-735).
// Each case names the clause of the OASIS standard it holds the log to. The clauses were read in the standard itself.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Log, Result } from "sarif";
import type { RuleRunReport } from "./dispatch.ts";
import { RULES } from "./registry.ts";
import type { Rule } from "./schema.ts";
import { sarifOf, WHOLE_RUN } from "./sarif.ts";

const rule = (id: string, severity: Rule["severity"], more: Partial<Rule> = {}): Rule => ({
  id, about: `About ${id}.`, subject: "tree", move: "in-kit", file: "packages/daedalus/src/builds.ts",
  run: { _tag: "command", argv: ["node", "x.ts"] }, says: `what ${id} says`, lands: "required", severity,
  before_required: [], decisions: [], ...more,
});
const report = (r: Rule, ok: boolean, more: Partial<RuleRunReport> = {}): RuleRunReport => ({
  id: r.id, ok, severity: r.severity, lands: r.lands, exitCode: ok ? 0 : 1, findingsCount: ok ? 0 : 3, baseline: r.list ?? null,
  summary: ok ? `rule ${r.id} passed` : `rule ${r.id} failed with 3 findings`, output: ok ? "pass" : "FAIL a\nFAIL b\nFAIL c", ...more,
});

const hard = rule("daedalus:hard", "error");
const soft = rule("daedalus:soft", "advisory", { lands: "advisory" });
const quiet = rule("daedalus:quiet", "error");
const gone = rule("daedalus:gone", "error", { retired: { on: "2026-12-01", why: "replaced", by: "daedalus:hard" } });
const three = [hard, soft, quiet, gone];
const resultsOf = (log: Log): readonly Result[] => log.runs[0]!.results ?? [];
const resultFor = (log: Log, id: string): Result | undefined => resultsOf(log).find((r) => r.ruleId === id);

test("3.13: the log says version 2.1.0 and holds one run, whose tool is Daedalus at the version given", () => {
  const log = sarifOf([], three, { version: "1.2.3" });
  assert.equal(log.version, "2.1.0");
  assert.equal(log.runs.length, 1);
  assert.equal(log.runs[0]!.tool.driver.name, "Daedalus");
  assert.equal(log.runs[0]!.tool.driver.version, "1.2.3");
});

test("3.49: every rule of the registry that is not retired is a rule of the log, with its id and both descriptions", () => {
  const rules = sarifOf([], three, { version: "1.2.3" }).runs[0]!.tool.driver.rules ?? [];
  assert.deepEqual(rules.map((r) => r.id), ["daedalus:hard", "daedalus:soft", "daedalus:quiet"]);
  assert.equal(rules[0]!.shortDescription?.text, "what daedalus:hard says");
  assert.equal(rules[0]!.fullDescription?.text, "About daedalus:hard.");
});

test("3.50: a rule's default level is error for an error rule and warning for an advisory one", () => {
  const rules = sarifOf([], three, { version: "1.2.3" }).runs[0]!.tool.driver.rules ?? [];
  assert.equal(rules[0]!.defaultConfiguration?.level, "error");
  assert.equal(rules[1]!.defaultConfiguration?.level, "warning");
});

test("3.14.23: with no rule run there is an empty list of results, not a missing one", () => {
  assert.deepEqual(sarifOf([], three, { version: "1.2.3" }).runs[0]!.results, []);
});

test("3.27.9, 3.27.10: a rule that passed is one result of kind pass, and its level is none", () => {
  const r = resultFor(sarifOf([report(hard, true)], three, { version: "1.2.3" }), "daedalus:hard")!;
  assert.equal(r.kind, "pass");
  assert.equal(r.level, "none");
});

test("3.27.9, 3.27.10: a rule that failed is one result of kind fail, at error for an error rule and warning for an advisory one", () => {
  const log = sarifOf([report(hard, false), report(soft, false)], three, { version: "1.2.3" });
  assert.equal(resultFor(log, "daedalus:hard")!.kind, "fail");
  assert.equal(resultFor(log, "daedalus:hard")!.level, "error");
  assert.equal(resultFor(log, "daedalus:soft")!.kind, "fail");
  assert.equal(resultFor(log, "daedalus:soft")!.level, "warning");
});

test("3.27.10: no result has a level other than none unless its kind is fail", () => {
  const log = sarifOf([report(hard, true), report(soft, false), report(quiet, true)], three, { version: "1.2.3" });
  for (const r of resultsOf(log)) assert.ok(r.kind === "fail" || r.level === "none", `${r.ruleId} is ${r.kind} at ${r.level}`);
});

test("a rule that did not run has no result: silence is not a pass", () => {
  const log = sarifOf([report(hard, true)], three, { version: "1.2.3" });
  assert.equal(resultsOf(log).length, 1);
  assert.equal(resultFor(log, "daedalus:quiet"), undefined);
});

test("3.27.5, 3.27.6: every result names a rule of the log, and its index points at that rule", () => {
  const log = sarifOf([report(quiet, false), report(hard, true)], three, { version: "1.2.3" });
  const rules = log.runs[0]!.tool.driver.rules ?? [];
  for (const r of resultsOf(log)) {
    assert.ok(r.ruleIndex !== undefined, `${r.ruleId} has no index`);
    assert.equal(rules[r.ruleIndex!]!.id, r.ruleId);
  }
});

test("3.27.11: every result has a message, the run's own summary", () => {
  const log = sarifOf([report(hard, false)], three, { version: "1.2.3" });
  assert.equal(resultFor(log, "daedalus:hard")!.message.text, "rule daedalus:hard failed with 3 findings");
});

test("3.8: how many findings the rule counted, how it lands and its baseline file travel in the result's property bag", () => {
  const listed = rule("daedalus:listed", "error", { list: "packages/daedalus/scripts/layer-rules.json" });
  const r = resultFor(sarifOf([report(listed, false)], [listed], { version: "1.2.3" }), "daedalus:listed")!;
  assert.equal(r.properties?.findingsCount, 3);
  assert.equal(r.properties?.lands, "required");
  assert.equal(r.properties?.baseline, "packages/daedalus/scripts/layer-rules.json");
});

test("a result for a whole run says so, and the list of such rules is every rule that ran", () => {
  const log = sarifOf([report(hard, false), report(soft, true)], three, { version: "1.2.3" });
  for (const r of resultsOf(log)) assert.equal(r.properties?.[WHOLE_RUN], true);
});

test("3.20: the invocation says the run succeeded when every rule asked for ran", () => {
  const inv = sarifOf([report(hard, false)], three, { version: "1.2.3" }).runs[0]!.invocations ?? [];
  assert.equal(inv.length, 1);
  assert.equal(inv[0]!.executionSuccessful, true);
  assert.deepEqual(inv[0]!.toolExecutionNotifications ?? [], []);
});

test("3.20, 3.58, Appendix I: a rule that could not run makes the run unsuccessful, is told as an error notification naming it, and has no result", () => {
  const log = sarifOf([report(hard, true)], three, { version: "1.2.3", couldNotRun: [{ id: "daedalus:quiet", message: "rule daedalus:quiet could not run (status=2): no output" }] });
  const inv = log.runs[0]!.invocations![0]!;
  assert.equal(inv.executionSuccessful, false);
  assert.equal(inv.toolExecutionNotifications!.length, 1);
  assert.equal(inv.toolExecutionNotifications![0]!.level, "error");
  assert.equal(inv.toolExecutionNotifications![0]!.associatedRule?.id, "daedalus:quiet");
  assert.match(inv.toolExecutionNotifications![0]!.message.text ?? "", /could not run/);
  assert.equal(resultFor(log, "daedalus:quiet"), undefined);
});

test("a report for a rule the registry does not hold, or holds as retired, is refused by name", () => {
  assert.throws(() => sarifOf([report(rule("daedalus:stranger", "error"), true)], three, { version: "1.2.3" }), /daedalus:stranger/);
  assert.throws(() => sarifOf([report(gone, true)], three, { version: "1.2.3" }), /daedalus:gone/);
});

test("3.27.23, 3.27.24: no result carries a baseline state or suppressions, so none is said for some and not for others", () => {
  const log = sarifOf([report(hard, false), report(soft, true)], three, { version: "1.2.3" });
  for (const r of resultsOf(log)) {
    assert.equal(r.baselineState, undefined);
    assert.equal(r.suppressions, undefined);
  }
});

test("3.27.2: a direct producer writes no fingerprints and no correlation id", () => {
  for (const r of resultsOf(sarifOf([report(hard, false)], three, { version: "1.2.3" }))) {
    assert.equal(r.fingerprints, undefined);
    assert.equal(r.correlationGuid, undefined);
    assert.equal(r.guid, undefined);
  }
});

test("Appendix F: the same reports give the same log, byte for byte, with no time, machine, account or absolute path in it", () => {
  const make = () => JSON.stringify(sarifOf([report(hard, false, { output: "FAIL /home/someone/repo/x.ts" }), report(soft, true)], three, { version: "1.2.3" }));
  const text = make();
  assert.equal(make(), text);
  assert.ok(!/file:\/\//.test(text), "a file:// address");
  assert.ok(!/\/home\/|\/Users\/|[A-Z]:\\\\/.test(text), "an absolute path");
  assert.ok(!/TimeUtc|"machine"|"account"|"commandLine"/.test(text), "a time, a machine, an account or a command line");
});

test("the real registry: every rule on main becomes a rule of the log, and a report for each becomes a result", () => {
  const live = RULES.filter((r) => !r.retired);
  const log = sarifOf(live.map((r, i) => report(r, i % 2 === 0)), RULES, { version: "0.0.0" });
  assert.equal((log.runs[0]!.tool.driver.rules ?? []).length, live.length);
  assert.equal(resultsOf(log).length, live.length);
  assert.ok(live.length > 0);
});
