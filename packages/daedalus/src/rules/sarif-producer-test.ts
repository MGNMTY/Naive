// What SARIF 2.1.0 asks of a log and of the direct producer that wrote it, where the JSON schema cannot say it (EE-734).
// The cases hold one log with everything Daedalus writes to the requirements of clause 3 that fit it, and each case
// names its clause. The schema (sarif-schema-test.ts) and Microsoft's validator stay the other two readers.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Log, Message, PhysicalLocation, Result, Run } from "sarif";
import { textOf } from "../ports/cli.ts";
import type { Located, RuleRunReport } from "./dispatch.ts";
import { sarifOf } from "./sarif.ts";
import { schemaProblems } from "./sarif-schema.ts";
import type { Rule } from "./schema.ts";

const rule = (id: string, severity: Rule["severity"] = "error"): Rule => ({
  id, about: `About ${id}.`, subject: "tree", move: "in-kit", file: "packages/daedalus/src/builds.ts",
  run: { _tag: "command", argv: ["node", "x.ts"] }, says: `what ${id} says`, lands: "required", severity, before_required: [], decisions: [],
});
const [finds, passes, whole, stuck, apart] = ["finds", "passes", "whole", "stuck", "apart"].map((n) => rule(`daedalus:${n}`)) as [Rule, Rule, Rule, Rule, Rule];
const rules = [finds, passes, whole, stuck, apart];
const report = (r: Rule, summary: string, more: Partial<RuleRunReport>): RuleRunReport => ({ id: r.id, ok: true, severity: r.severity, lands: r.lands, exitCode: 0, findingsCount: 0, baseline: null, summary, output: "", ...more });

const BRACES = "the route /v1/{kind}/{0} holds `${x}`, and list[0](1) is a call";
const found: readonly Located[] = [
  { message: BRACES, file: "a/b.ts", line: 3, snippet: "  const { a } = b;", context: { startLine: 2, endLine: 4, snippet: "{\n  const { a } = b;\n}" } },
  { message: "two parts:\n    first\n\tsecond  ", file: "one-line.json", line: 1, snippet: "{}", context: { startLine: 1, endLine: 1, snippet: "{}" } },
  { message: "about everything" },
];
const log: Log = sarifOf([
  report(finds, "", { ok: false, exitCode: 1, findingsCount: 3, findings: found }),
  report(passes, "OK  daedalus:passes", { findings: [] }),
  report(whole, "FAIL  daedalus:whole: what it says", { ok: false, exitCode: 1, findingsCount: 1 }),
  report(apart, "N/A  daedalus:apart: no such folder", { notApplicable: "no such folder" }),
], rules, { version: "1.2.3", couldNotRun: [{ id: stuck.id, message: "rule daedalus:stuck needs {base}:\n  it has none\nFAIL  a:   two columns" }] });
const run: Run = log.runs[0]!;
const results: readonly Result[] = run.results!;
const messages: readonly Message[] = [...results.map((r) => r.message), ...run.invocations![0]!.toolExecutionNotifications!.map((n) => n.message)];
const places: readonly PhysicalLocation[] = results.flatMap((r) => r.locations ?? []).map((l) => l.physicalLocation!);

test("3.14.27: a run that read text files says in which unit it counts columns, JavaScript's own", () => {
  assert.equal(run.columnKind, "utf16CodeUnits");
});

test("3.11.5: a brace in a message is doubled, so nobody reads {0} as a placeholder with no argument", () => {
  assert.equal(results[0]!.message.text, "the route /v1/{{kind}}/{{0}} holds `${{x}}`, and list[0\\](1) is a call");
  for (const m of messages) assert.doesNotMatch(m.text!.replaceAll("{{", "").replaceAll("}}", ""), /[{}]/, m.text);
});

test("3.11.6: a message holds no link to a location the result has not", () => {
  for (const m of messages) assert.doesNotMatch(m.text!, /(?<!\\)\]\(\d+\)/, m.text);
});

test("3.11.3: a plain text message has no indentation and no spaces that make columns", () => {
  assert.equal(results[1]!.message.text, "two parts:\nfirst\nsecond");
  assert.equal(results.find((r) => r.ruleId === passes.id)!.message.text, "OK daedalus:passes");
  for (const m of messages) assert.doesNotMatch(m.text!, /^[ \t]|[ \t]$|[ \t]{2}/m, m.text);
  assert.match(messages.at(-1)!.text!, /^FAIL a: two columns$/m);
});

test("3.29.5: a context region holds more than its region, and one that would be the same lines is left out", () => {
  assert.deepEqual([places[0]!.contextRegion!.startLine, places[0]!.contextRegion!.endLine], [2, 4]);
  assert.equal(places[1]!.contextRegion, undefined);
  assert.throws(() => sarifOf([report(finds, "", { exitCode: 1, findings: [{ message: "m", file: "a", line: 9, context: { startLine: 2, endLine: 4, snippet: "" } }] })], rules, { version: "1" }), /daedalus:finds/);
});

test("3.3.2: the text of a file is copied as it is, braces and indentation too", () => {
  assert.equal(places[0]!.region!.snippet!.text, "  const { a } = b;");
  assert.equal(places[0]!.contextRegion!.snippet!.text, "{\n  const { a } = b;\n}");
});

test("3.4.4, 3.14.14: every relative address names its base", () => {
  for (const p of places) assert.equal(p.artifactLocation!.uriBaseId, "SRCROOT");
});

test("3.58.3, 3.52: a notification points at the rule it is about, by the id and the index of one rule of the log", () => {
  const { associatedRule } = run.invocations![0]!.toolExecutionNotifications![0]!;
  assert.equal(run.tool.driver.rules![associatedRule!.index!]!.id, stuck.id);
});

test("5.4: a direct producer writes nothing that is for converters", () => {
  assert.equal(run.conversion, undefined);
  for (const r of results) assert.equal(r.provenance?.conversionSources, undefined);
});

test("the same log keeps the shape of the schema OASIS publishes", () => {
  assert.deepEqual(schemaProblems(log), []);
});

test("a person reads the message with each brace once and no bracket escaped", () => {
  assert.ok(textOf(log).includes(`a/b.ts:3: ${BRACES}`), textOf(log));
  assert.match(textOf(log), /COULD NOT RUN {2}daedalus:stuck: rule daedalus:stuck needs \{base\}:/);
});
