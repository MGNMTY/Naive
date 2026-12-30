// A result for each single finding, with its file and line, in the SARIF log of Daedalus's rule runs (EE-730, EE-734).
// A rule whose runner hands over its findings one by one is written one result per finding. Every other rule keeps its
// one result for the whole run, and the list of those rules may only shrink, save for a rule new in a change (EE-784).
// Clauses are those of SARIF 2.1.0.
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer } from "effect";
import type { Log, Result } from "sarif";
import { MemoryFs, NodeFs, readJson } from "../../../effect-base/src/fs.ts";
import { ProcessFake } from "../../../effect-base/src/process.ts";
import { MemoryGitRepoPort } from "../ports/driven.ts";
import { DaedalusKit, DaedalusKitLive } from "../ports/kit.ts";
import type { Located, RuleRunReport } from "./dispatch.ts";
import { RULES } from "./registry.ts";
import type { Rule } from "./schema.ts";
import { LOCATED, sarifOf, WHOLE_RUN } from "./sarif.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const rule = (id: string, severity: Rule["severity"]): Rule => ({
  id, about: `About ${id}.`, subject: "tree", move: "in-kit", file: "packages/daedalus/src/builds.ts",
  run: { _tag: "command", argv: ["node", "x.ts"] }, says: `what ${id} says`, lands: severity === "error" ? "required" : "advisory", severity,
  before_required: [], decisions: [],
});
const hard = rule("daedalus:hard", "error");
const soft = rule("daedalus:soft", "advisory");
const two = [hard, soft];
const report = (r: Rule, findings: readonly Located[] | undefined, more: Partial<RuleRunReport> = {}): RuleRunReport => {
  const found = findings?.length ?? 0;
  // As the dispatch reports it: an advisory rule that found something is still `ok`, and its exit code is 1.
  return { id: r.id, ok: r.severity === "advisory" ? true : found === 0, severity: r.severity, lands: r.lands, exitCode: found === 0 ? 0 : 1, findingsCount: found, baseline: null,
    summary: found === 0 ? `OK  ${r.id}` : `FAIL  ${r.id} (${found} finding(s))`, output: "", ...(findings === undefined ? {} : { findings }), ...more };
};
const log = (reports: readonly RuleRunReport[]): Log => sarifOf(reports, two, { version: "1.2.3" });
const resultsOf = (l: Log): readonly Result[] => l.runs[0]!.results ?? [];

test("3.27: a rule that hands over two findings is two results, each with the finding's own message, kind fail at the rule's level", () => {
  const rs = resultsOf(log([report(hard, [{ message: "first", file: "a/b.ts", line: 3 }, { message: "second", file: "c.md", line: 9 }])]));
  assert.equal(rs.length, 2);
  assert.deepEqual(rs.map((r) => r.message.text), ["first", "second"]);
  for (const r of rs) {
    assert.equal(r.kind, "fail");
    assert.equal(r.level, "error");
    assert.equal(r.ruleId, "daedalus:hard");
    assert.equal(r.ruleIndex, 0);
  }
});

test("3.28, 3.29, 3.4, 3.30: a finding's file is the result's one location, a relative address under SRCROOT, and its line is where the region starts", () => {
  const [r] = resultsOf(log([report(hard, [{ message: "first", file: "a/b.ts", line: 3 }])]));
  assert.equal(r!.locations!.length, 1);
  const at = r!.locations![0]!.physicalLocation!;
  assert.equal(at.artifactLocation!.uri, "a/b.ts");
  assert.equal(at.artifactLocation!.uriBaseId, "SRCROOT");
  assert.equal(at.region!.startLine, 3);
});

test("3.29.4: a finding with a file and no line has a location and no region", () => {
  const [r] = resultsOf(log([report(hard, [{ message: "whole file", file: "a/b.ts" }])]));
  assert.equal(r!.locations![0]!.physicalLocation!.artifactLocation!.uri, "a/b.ts");
  assert.equal(r!.locations![0]!.physicalLocation!.region, undefined);
});

test("3.27.12: a finding about no file has no location, and is still its own result", () => {
  const [r] = resultsOf(log([report(hard, [{ message: "about the repository as a whole" }])]));
  assert.equal(r!.message.text, "about the repository as a whole");
  assert.deepEqual(r!.locations ?? [], []);
});

test("a result for one finding does not say it stands for a whole run", () => {
  for (const r of resultsOf(log([report(hard, [{ message: "first", file: "a/b.ts", line: 3 }]), report(soft, [])]))) assert.equal(r.properties?.[WHOLE_RUN], undefined);
});

test("3.27.10: an advisory rule's findings are results of kind fail at warning, although the dispatch calls the run ok", () => {
  const rs = resultsOf(log([report(soft, [{ message: "worth a look", file: "a/b.ts", line: 1 }])]));
  assert.equal(rs.length, 1);
  assert.equal(rs[0]!.kind, "fail");
  assert.equal(rs[0]!.level, "warning");
});

test("3.27.9: a rule that hands over its findings and found none is one result of kind pass at none, with no location", () => {
  const rs = resultsOf(log([report(hard, [])]));
  assert.equal(rs.length, 1);
  assert.equal(rs[0]!.kind, "pass");
  assert.equal(rs[0]!.level, "none");
  assert.deepEqual(rs[0]!.locations ?? [], []);
});

test("a rule that hands over no findings keeps one result for its whole run, and an advisory one that exited 1 is a fail at warning, not a pass", () => {
  const whole = resultsOf(log([report(hard, undefined, { ok: false, exitCode: 1, findingsCount: 1 }), report(soft, undefined, { ok: true, exitCode: 1, findingsCount: 1 })]));
  assert.equal(whole.length, 2);
  for (const r of whole) assert.equal(r.properties?.[WHOLE_RUN], true);
  assert.equal(whole[0]!.kind, "fail");
  assert.equal(whole[0]!.level, "error");
  assert.equal(whole[1]!.kind, "fail");
  assert.equal(whole[1]!.level, "warning");
});

test("3.4.4, Appendix F: a file that is absolute, climbs out with .., uses a backslash or names a scheme is refused by name", () => {
  for (const file of ["/home/someone/repo/a.ts", "../a.ts", "a/../../b.ts", "a\\b.ts", "file:///a.ts", "C:/a.ts", ""]) {
    assert.throws(() => log([report(hard, [{ message: "x", file }])]), /daedalus:hard/, `accepted ${JSON.stringify(file)}`);
  }
});

test("3.30.5: a line that is not a whole number from 1 up is refused by name", () => {
  for (const line of [0, -1, 1.5, Number.NaN]) assert.throws(() => log([report(hard, [{ message: "x", file: "a.ts", line }])]), /daedalus:hard/, `accepted line ${line}`);
});

test("a line with no file is refused: a region needs the file it is in", () => {
  assert.throws(() => log([report(hard, [{ message: "x", line: 3 }])]), /daedalus:hard/);
});

test("Appendix F: the same located findings give the same log, byte for byte", () => {
  const make = () => JSON.stringify(log([report(hard, [{ message: "first", file: "a/b.ts", line: 3 }, { message: "second", file: "a/b.ts", line: 9 }]), report(soft, [])]));
  assert.equal(make(), make());
});

test("the rules that hand over their findings are rules of the registry, and the list of rules that still give one result for a whole run is every other rule", async () => {
  const live = RULES.filter((r) => !r.retired).map((r) => r.id);
  for (const id of LOCATED) assert.ok(live.includes(id), `${id} is not a rule of the registry`);
  assert.ok(LOCATED.size > 0);
  const listed = (await Effect.runPromise(readJson(resolve(here, "sarif-whole-run.json")).pipe(Effect.provide(NodeFs)))) as { rules: string[] };
  assert.deepEqual(listed.rules, live.filter((id) => !LOCATED.has(id)).sort());
});

test("the kit's manifest rule hands over each finding with a file inside the repository, as many as it counts", async () => {
  assert.ok(LOCATED.has("daedalus:config-manifest"));
  const files: Record<string, string> = {
    "/repo/daedalus.manifest.json": JSON.stringify({ owner: "MGNMTY", repo: "Demo", daedalusVersion: "0.2.0", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [{ name: "demo", path: "." }], allowedTopLevelFolders: ["company"] }),
    "/repo/company/daedalus.json": JSON.stringify({ about: "legacy", version: "0.1.0" }),
    "/repo/package.json": JSON.stringify({ name: "other-name", version: "1.0.0", repository: { type: "git", url: "git+https://github.com/MGNMTY/Elsewhere.git" } }),
  };
  const layer = Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(MemoryFs(files), ProcessFake(), MemoryGitRepoPort({ "/repo": { head: "abc123", trackedFiles: ["daedalus.manifest.json"] } })));
  const said = await Effect.runPromise(Effect.provide(Effect.gen(function* () { return yield* (yield* DaedalusKit).checkRule("/repo", "daedalus:config-manifest"); }), layer));
  assert.equal(said.ok, false);
  assert.ok(said.findings !== undefined && said.findings.length > 0);
  assert.equal(said.findings!.length, said.findingsCount);
  for (const f of said.findings!) {
    assert.ok(f.message.length > 0);
    assert.ok(f.file !== undefined && !f.file.startsWith("/"), `not a path inside the repository: ${f.file}`);
  }
  const results = resultsOf(sarifOf([said], RULES, { version: "1.2.3" }));
  assert.equal(results.length, said.findingsCount);
  for (const r of results) assert.equal(r.kind, "fail");
});
