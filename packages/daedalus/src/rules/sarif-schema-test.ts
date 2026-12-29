// The SARIF logs Daedalus writes, checked against the JSON schema OASIS publishes for SARIF 2.1.0 (EE-747, EE-734).
// The schema is kept beside this test as it was fetched, with OASIS's notice. It proves the shape of a log
// only: the rules of the standard's clause 3 that a schema cannot state keep their own tests, and Microsoft's
// validator stays the second reader (EE-735).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer } from "effect";
import type { Log } from "sarif";
import { Files, MemoryFs, NodeFs } from "../../../effect-base/src/fs.ts";
import { ProcessFake } from "../../../effect-base/src/process.ts";
import { MemoryGitRepoPort } from "../ports/driven.ts";
import { DaedalusKit, DaedalusKitLive } from "../ports/kit.ts";
import type { RuleRunReport } from "./dispatch.ts";
import { RULES } from "./registry.ts";
import { sarifOf } from "./sarif.ts";
import { schemaProblems } from "./sarif-schema.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
/** The sha256 of https://docs.oasis-open.org/sarif/sarif/v2.1.0/os/schemas/sarif-schema-2.1.0.json as fetched on 2026-12-28. */
const OASIS_SHA256 = "ad6db49878699b091f3eeb765b6e29e92a34bad4da88664d000c923b549c3a25";
const text = (name: string) => Effect.runPromise(Effect.gen(function* () { return yield* (yield* Files).readText(resolve(here, name)); }).pipe(Effect.provide(NodeFs)));

const live = RULES.filter((r) => !r.retired);
const reports: RuleRunReport[] = live.map((r, i) => ({
  id: r.id, ok: i % 2 === 0, severity: r.severity, lands: r.lands, exitCode: i % 2, findingsCount: i % 2, baseline: r.list ?? null,
  summary: i % 2 === 0 ? `OK  ${r.id}` : `FAIL  ${r.id}: ${r.says}`, output: "",
}));
const whole = (): Log => sarifOf(reports, RULES, { version: "0.0.0" });

/** The manifest rule's real report on a repository whose package file disagrees with its manifest. */
const manifestReport = Effect.gen(function* () { return yield* (yield* DaedalusKit).checkRule("/repo", "daedalus:config-manifest"); }).pipe(Effect.provide(Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(
  MemoryFs({
    "/repo/daedalus.manifest.json": JSON.stringify({ owner: "MGNMTY", repo: "Demo", daedalusVersion: "0.2.0", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [{ name: "demo", path: "." }], allowedTopLevelFolders: ["company"] }),
    "/repo/company/daedalus.json": JSON.stringify({ about: "legacy", version: "0.1.0" }),
    "/repo/package.json": JSON.stringify({ name: "other-name", version: "1.0.0", repository: { type: "git", url: "git+https://github.com/MGNMTY/Elsewhere.git" } }, null, 2),
  }),
  ProcessFake(), MemoryGitRepoPort({ "/repo": { head: "abc123", trackedFiles: ["daedalus.manifest.json"] } })))));

test("the schema beside this test has the sha256 written down when it was fetched from OASIS's address", async () => {
  assert.equal(createHash("sha256").update(await text("sarif-schema-2.1.0.json")).digest("hex"), OASIS_SHA256);
});

test("the schema is kept with OASIS's copyright notice, as its terms ask", async () => {
  const notice = await text("sarif-schema-2.1.0.NOTICE.md");
  assert.match(notice, /Copyright © OASIS Open 2020\. All Rights Reserved\./);
  assert.match(notice, /docs\.oasis-open\.org\/sarif\/sarif\/v2\.1\.0\/os\/schemas\/sarif-schema-2\.1\.0\.json/);
});

test("the log of the real registry, with rules that passed and rules that failed, has the schema's shape", () => {
  assert.deepEqual(schemaProblems(whole()), []);
});

test("a log that says a rule could not run has the schema's shape", () => {
  const log = sarifOf(reports.slice(1), RULES, { version: "0.0.0", couldNotRun: [{ id: live[0]!.id, message: "it needs a file to read and was given none" }] });
  assert.equal(log.runs[0]!.invocations![0]!.executionSuccessful, false);
  assert.deepEqual(schemaProblems(log), []);
});

test("a log with a result for each finding, with its file, line and snippet, has the schema's shape", async () => {
  const report = await Effect.runPromise(manifestReport);
  assert.ok((report.findings ?? []).some((f) => f.line !== undefined));
  assert.deepEqual(schemaProblems(sarifOf([report], RULES, { version: "0.0.0" })), []);
});

test("an empty run has the schema's shape", () => {
  assert.deepEqual(schemaProblems(sarifOf([], RULES, { version: "0.0.0" })), []);
});

test("a kind the standard does not name is refused, and the problem says where", () => {
  const log = structuredClone(whole()) as unknown as { runs: { results: { kind: string }[] }[] };
  log.runs[0]!.results[0]!.kind = "passed";
  const problems = schemaProblems(log);
  assert.ok(problems.some((p) => p.startsWith("/runs/0/results/0/kind ")), problems.join("\n"));
});

test("a property the standard does not know is refused", () => {
  const log = structuredClone(whole()) as unknown as { runs: Record<string, unknown>[] };
  log.runs[0]!["daedalusNote"] = "ours";
  assert.ok(schemaProblems(log).some((p) => p.startsWith("/runs/0 ")), "an unknown property of a run was accepted");
});

test("a log with no version is refused", () => {
  const log = structuredClone(whole()) as unknown as Record<string, unknown>;
  delete log["version"];
  assert.ok(schemaProblems(log).length > 0);
});

test("the schema's formats are checked too: an address that is no address is refused", () => {
  const log = structuredClone(whole());
  log.runs[0]!.tool.driver.informationUri = "not an address";
  const problems = schemaProblems(log);
  assert.ok(problems.some((p) => p.startsWith("/runs/0/tool/driver/informationUri ")), problems.join("\n"));
});

test("something that is no log at all gives problems and never throws", () => {
  assert.ok(schemaProblems("a sentence").length > 0);
  assert.ok(schemaProblems(null).length > 0);
  assert.ok(schemaProblems([]).length > 0);
});

test("the same log always gives the same problems, in the same order", () => {
  const log = structuredClone(whole()) as unknown as { runs: { results: { kind: string; level: string }[] }[] };
  log.runs[0]!.results[0]!.kind = "passed";
  log.runs[0]!.results[1]!.level = "loud";
  assert.deepEqual(schemaProblems(log), schemaProblems(structuredClone(log)));
  assert.ok(schemaProblems(log).length >= 2);
});
