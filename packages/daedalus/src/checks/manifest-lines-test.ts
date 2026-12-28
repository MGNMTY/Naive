// The manifest rule says which line each finding is on (EE-730), so its SARIF result has a region, the line's own text and
// the lines around it (SARIF 3.29.4, 3.29.5, 3.30.13). A finding about a whole file or a missing one has no line: the
// standard writes that as a location with no region, and those kinds are named with their reason.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import type { Log } from "sarif";
import { Files, MemoryFs, NodeFs, readJson } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive, ProcessFake, runProcess } from "../../../effect-base/src/process.ts";
import { MemoryGitRepoPort } from "../ports/driven.ts";
import { DaedalusKit, DaedalusKitLive } from "../ports/kit.ts";
import { RULES } from "../rules/registry.ts";
import { sarifOf } from "../rules/sarif.ts";
import { checkConfigManifest, NO_LINE_KINDS } from "./check-config-manifest.ts";
import { placeInJson } from "./json-lines.ts";

const TEXT = ['{', '  "name": "other-name",', '  "repository": {', '    "type": "git",', '    "url": "git+https://github.com/MGNMTY/Elsewhere.git"', '  },', '  "files": ["src", "gone"],', '  "bin": "missing.js"', '}'].join("\n");

test("placeInJson: a field's line, the line's own text, and the lines around it", () => {
  assert.deepEqual(placeInJson(TEXT, ["name"]), { line: 2, snippet: '  "name": "other-name",', context: { startLine: 1, endLine: 3, snippet: '{\n  "name": "other-name",\n  "repository": {' } });
  assert.equal(placeInJson(TEXT, ["repository", "url"])!.line, 5);
  assert.equal(placeInJson(TEXT, ["bin"])!.line, 8);
});

test("placeInJson: a value inside a field is found on its own line, and the last line's context stops at the file's end", () => {
  assert.equal(placeInJson(TEXT, ["files"], "gone")!.line, 7);
  assert.deepEqual(placeInJson(TEXT, ["bin"])!.context, { startLine: 7, endLine: 9, snippet: '  "files": ["src", "gone"],\n  "bin": "missing.js"\n}' });
});

test("placeInJson: a field that is not there falls back to the nearest field above it that is, and to nothing at the top", () => {
  assert.equal(placeInJson(TEXT, ["repository", "directory"])!.line, 3);
  assert.equal(placeInJson(TEXT, ["absent"]), undefined);
  assert.equal(placeInJson(TEXT, ["files"], "never listed")!.line, 7);
});

test("placeInJson: text that is not JSON, and a file of one line, give no context that is not a proper superset (3.29.5)", () => {
  assert.equal(placeInJson("not json at all", ["name"]), undefined);
  const one = placeInJson('{"name": "x"}', ["name"])!;
  assert.equal(one.line, 1);
  assert.equal(one.context, undefined);
});

const repo = (pkg: string | null): Record<string, string> => ({
  "/repo/daedalus.manifest.json": JSON.stringify({ owner: "MGNMTY", repo: "Demo", daedalusVersion: "0.2.0", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [{ name: "demo", path: "." }], allowedTopLevelFolders: ["company", "nowhere"] }, null, 2),
  "/repo/company/daedalus.json": JSON.stringify({ about: "legacy", version: "0.1.0" }),
  ...(pkg === null ? {} : { "/repo/package.json": pkg }),
});
const check = (files: Record<string, string>) => Effect.runPromise(checkConfigManifest("/repo").pipe(Effect.provide(MemoryFs(files))));

test("the manifest checker puts each finding about a JSON field on that field's real line, with the line's text", async () => {
  const { findings } = await check(repo(TEXT));
  const by = (rule: string) => findings.filter((f) => f.rule === rule);
  assert.equal(by("package-name-mismatch")[0]!.line, 2);
  assert.equal(by("package-name-mismatch")[0]!.snippet, '  "name": "other-name",');
  assert.equal(by("package-repository-url")[0]!.line, 5);
  assert.equal(by("package-files-entry")[0]!.line, 7);
  assert.equal(by("package-bin-target")[0]!.line, 8);
  const missing = by("top-level-folder-missing")[0]!;
  assert.equal(missing.file, "daedalus.manifest.json");
  assert.match(missing.snippet ?? "", /"nowhere"/);
});

test("every finding has a line unless its kind has none by nature, and each such kind is named with a reason that cites the standard", async () => {
  for (const files of [repo(TEXT), repo(null), repo("[1, 2]")]) {
    for (const f of (await check(files)).findings) assert.ok(f.line !== undefined || f.rule in NO_LINE_KINDS, `${f.rule} in ${f.file} has no line and is not named`);
  }
  assert.ok("package-json-missing" in NO_LINE_KINDS && "package-json-object" in NO_LINE_KINDS && "manifest-exists" in NO_LINE_KINDS);
  for (const [kind, why] of Object.entries(NO_LINE_KINDS)) assert.match(why, /3\.29\.4/, `${kind} cites no clause`);
  const missing = (await check(repo(null))).findings.find((f) => f.rule === "package-json-missing")!;
  assert.equal(missing.line, undefined);
});

const kitReport = (files: Record<string, string>) => Effect.runPromise(Effect.gen(function* () { return yield* (yield* DaedalusKit).checkRule("/repo", "daedalus:config-manifest"); }).pipe(
  Effect.provide(Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(MemoryFs(files), ProcessFake(), MemoryGitRepoPort({ "/repo": { head: "abc123", trackedFiles: ["daedalus.manifest.json"] } }))))));

test("3.29.4, 3.29.5, 3.30.13: the log gives a located finding its region, the snippet of that line and a context region around it", async () => {
  const log = sarifOf([await kitReport(repo(TEXT))], RULES, { version: "0.0.0" });
  const name = log.runs[0]!.results!.find((r) => r.message.text!.startsWith("package-name-mismatch"))!;
  const at = name.locations![0]!.physicalLocation!;
  assert.equal(at.region!.startLine, 2);
  assert.equal(at.region!.snippet!.text, '  "name": "other-name",');
  assert.equal(at.contextRegion!.startLine, 1);
  assert.equal(at.contextRegion!.endLine, 3);
  assert.equal(at.contextRegion!.snippet!.text, '{\n  "name": "other-name",\n  "repository": {');
});

const validate = Effect.fn("daedalus.checks.manifest-lines.validate")(function* (log: Log) {
  const fs = yield* Files;
  const dir = yield* fs.makeTempDirectory("manifest-lines-");
  yield* fs.writeText(join(dir, "log.sarif"), JSON.stringify(log));
  const program = createRequire(import.meta.url)("@microsoft/sarif-multitool") as string;
  yield* runProcess({ feature: "sarif-validator", command: program, cwd: dir, args: ["validate", "log.sarif", "--output", "out.sarif", "--level", "Error;Warning;Note", "--kind", "Fail;Open;Review;Informational"] });
  return ((yield* readJson(join(dir, "out.sarif"))) as Log).runs[0]!.results ?? [];
});

test("3.29.4: a finding about a missing file is a location with no region; Microsoft's validator warns on exactly those results and on nothing else", async () => {
  const log = sarifOf([await kitReport(repo(null))], RULES, { version: "0.0.0" });
  const results = log.runs[0]!.results!;
  const bare = results.map((r, i) => ({ r, i })).filter(({ r }) => (r.locations ?? []).length > 0 && r.locations![0]!.physicalLocation!.region === undefined);
  assert.ok(bare.length > 0);
  for (const { r } of bare) assert.ok(r.message.text!.split(":")[0]! in NO_LINE_KINDS, `${r.message.text} has no region and its kind is not named`);
  const said = await Effect.runPromise(validate(log).pipe(Effect.provide(Layer.merge(NodeFs, NodeProcessLive))));
  const loud = said.filter((v) => (v.level ?? "warning") !== "note");
  assert.deepEqual([...new Set(loud.map((v) => v.ruleId))], ["SARIF2017"]);
  const warnedAt = loud.map((v) => String((v.message.arguments ?? [])[0])).sort();
  assert.deepEqual(warnedAt, bare.map(({ i }) => `runs[0].results[${i}].locations[0].physicalLocation`).sort());
});
