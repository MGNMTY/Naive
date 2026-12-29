// The manifest rule says which line each finding is on (EE-730), so its SARIF result has a region, the line's own text and
// the lines around it (SARIF 3.29.4, 3.29.5, 3.30.13). A finding about a whole file, a missing one, or a top field that
// isn't there has no line: the standard writes that as a location with no region. The kinds that never have one are named
// with their reason.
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
import { schemaProblems } from "../rules/sarif-schema.ts";
import { checkConfigManifest, NO_LINE_KINDS } from "./check-config-manifest.ts";
import { placeInJson } from "./json-lines.ts";

const TEXT = ['{', '  "name": "other-name",', '  "repository": {', '    "type": "git",', '    "url": "git+https://github.com/MGNMTY/Elsewhere.git"', '  },', '  "files": ["src", "gone"],', '  "bin": "missing.js"', '}'].join("\n");

test("placeInJson: a field's line, the line's own text, and the lines around it", () => {
  assert.deepEqual(placeInJson(TEXT, ["name"]), { line: 2, snippet: '  "name": "other-name",', context: { startLine: 1, endLine: 3, snippet: '{\n  "name": "other-name",\n  "repository": {' } });
  assert.equal(placeInJson(TEXT, ["repository", "url"])!.line, 5);
  assert.equal(placeInJson(TEXT, ["bin"])!.line, 8);
});

test("placeInJson: an entry of a list is found on its own line, and the last line's context stops at the file's end", () => {
  assert.equal(placeInJson(TEXT, ["files", 1])!.line, 7);
  assert.deepEqual(placeInJson(TEXT, ["bin"])!.context, { startLine: 7, endLine: 9, snippet: '  "files": ["src", "gone"],\n  "bin": "missing.js"\n}' });
});

test("placeInJson: a field that is not there falls back to the nearest field above it that is, and to nothing at the top", () => {
  assert.equal(placeInJson(TEXT, ["repository", "directory"])!.line, 3);
  assert.equal(placeInJson(TEXT, ["absent"]), undefined);
  assert.equal(placeInJson(TEXT, ["files", 9])!.line, 7);
});

test("placeInJson: text that is not JSON, and a file of one line, give no context that is not a proper superset (3.29.5)", () => {
  assert.equal(placeInJson("not json at all", ["name"]), undefined);
  const one = placeInJson('{"name": "x"}', ["name"])!;
  assert.equal(one.line, 1);
  assert.equal(one.context, undefined);
});

test("placeInJson: a name written twice is its last one, as JSON.parse reads it", () => {
  assert.equal(placeInJson('{\n  "name": "a",\n  "name": "b"\n}', ["name"])!.line, 3);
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

test("two entries with the same text each keep their own line: bin, exports, files, packages, folders, skills and the servers' arguments", async () => {
  const pkg = JSON.stringify({ name: "demo", version: "1.0.0", bin: { one: "gone.js", two: "gone.js" }, exports: { ".": "./lost.js", "./x": { import: "./lost.js" } }, files: ["none", "none"] }, null, 2);
  const manifest = JSON.stringify({ owner: "MGNMTY", repo: "Demo", daedalusVersion: "0.2.0", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [{ name: "demo", path: ".", sourcePath: "away" }, { name: "demo", path: ".", sourcePath: "away" }], allowedTopLevelFolders: ["nowhere", "nowhere"], plugin: { manifestPath: "plugin.json", mcpConfigPath: "mcp.json" } }, null, 2);
  const lost = "${CLAUDE_PLUGIN_ROOT}/lost.ts";
  const plugin = JSON.stringify({ repository: "https://github.com/MGNMTY/Demo", version: "1.0.0", skills: ["./no", "./no"], mcpServers: "./mcp.json" }, null, 2);
  const mcp = JSON.stringify({ mcpServers: { a: { command: lost, args: [lost] }, b: { command: "node", args: [lost, lost] } } }, null, 2);
  const texts: Record<string, string> = { "daedalus.manifest.json": manifest, "package.json": pkg, "plugin.json": plugin, "mcp.json": mcp };
  const { findings } = await check(Object.fromEntries(Object.entries(texts).map(([name, text]) => [`/repo/${name}`, text])));
  /** The lines of a file that hold `part`, counted from 1. */
  const linesWith = (file: string, part: string) => texts[file]!.split("\n").flatMap((l, i) => (l.includes(part) ? [i + 1] : []));
  const linesOf = (rule: string) => [...new Set(findings.filter((f) => f.rule === rule).map((f) => f.line))];
  assert.deepEqual(linesOf("package-bin-target"), linesWith("package.json", "gone.js"));
  assert.deepEqual(linesOf("package-exports-target"), linesWith("package.json", "lost.js"));
  assert.deepEqual(linesOf("package-files-entry"), linesWith("package.json", '"none"'));
  assert.deepEqual(linesOf("package-source-path"), linesWith("daedalus.manifest.json", "sourcePath"));
  assert.deepEqual(linesOf("manifest-duplicate-package"), linesWith("daedalus.manifest.json", '"name"').slice(1));
  assert.deepEqual(linesOf("top-level-folder-missing"), linesWith("daedalus.manifest.json", '"nowhere"'));
  assert.deepEqual(linesOf("plugin-skill-path"), linesWith("plugin.json", '"./no"'));
  // The command of server a holds the same text as its argument, and is not what the finding is about.
  assert.deepEqual(linesOf("plugin-mcp-arg-target"), linesWith("mcp.json", lost).slice(1));
  assert.ok(findings.every((f) => !("at" in f)), "a finding carries the path it was found by");
});

test("a top field that is not in the file has no line, and one inside a field that is there takes that field's line", async () => {
  const manifest = JSON.stringify({ owner: "MGNMTY", repo: "Demo", daedalusVersion: "0.2.0", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [{ name: "demo", path: "." }], allowedTopLevelFolders: [], plugin: { manifestPath: "plugin.json" } });
  const { findings } = await check({ "/repo/daedalus.manifest.json": manifest, "/repo/package.json": '{ "version": "1.0.0" }', "/repo/plugin.json": "{}" });
  assert.deepEqual(findings.map((f) => f.rule), ["package-name-mismatch", "plugin-repository-url", "plugin-version-alignment"]);
  for (const f of findings) assert.equal(f.line, undefined, f.rule);
  const inside = JSON.stringify({ owner: "MGNMTY", repo: "Demo", daedalusVersion: "0.2.0", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [{ name: "demo", path: "a" }], allowedTopLevelFolders: ["a"] });
  const { findings: [found] } = await check({ "/repo/daedalus.manifest.json": inside, "/repo/a/package.json": '{\n  "name": "demo",\n  "repository": { "url": "https://github.com/MGNMTY/Demo" }\n}' });
  assert.deepEqual([found!.rule, found!.line], ["package-repository-directory", 3]);
});

test("a line ends where an editor ends it: no carriage return in the snippet, and a line separator inside a string starts no new line", () => {
  assert.deepEqual(placeInJson('{\r\n  "a": "\u2028",\r\n  "name": "x"\r\n}', ["name"]), { line: 3, snippet: '  "name": "x"', context: { startLine: 2, endLine: 4, snippet: '  "a": "\u2028",\r\n  "name": "x"\r\n}' } });
});

test("a file's address in the log is a valid relative one, whatever its name holds (3.4.3, RFC 3986)", async () => {
  const dir = "my pkg/50%#1?[a]:é";
  const manifest = JSON.stringify({ owner: "MGNMTY", repo: "Demo", daedalusVersion: "0.2.0", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [{ name: "demo", path: `./${dir}` }], allowedTopLevelFolders: ["my pkg"] });
  const log = sarifOf([await kitReport({ "/repo/daedalus.manifest.json": manifest, [`/repo/${dir}/package.json`]: '{ "name": "other" }' })], RULES, { version: "0.0.0" });
  const uri = log.runs[0]!.results![0]!.locations![0]!.physicalLocation!.artifactLocation!.uri!;
  assert.equal(uri, "my%20pkg/50%25%231%3F%5Ba%5D%3A%C3%A9/package.json");
  assert.equal(decodeURIComponent(uri), `${dir}/package.json`);
  assert.deepEqual(schemaProblems(log), []);
});

test("every finding about a field that is in its file has a line unless its kind has none by nature, and each such kind is named with a reason that cites the standard", async () => {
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
