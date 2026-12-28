// Microsoft's validator reads a SARIF log that holds a result for each finding (EE-735), as the second reader of the
// third build. It must report nothing at error or warning, and no note beyond those accepted in sarif-validator-notes.json.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer } from "effect";
import type { Log } from "sarif";
import { Files, MemoryFs, NodeFs, readJson } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive, ProcessFake, runProcess } from "../../../effect-base/src/process.ts";
import { MemoryGitRepoPort } from "../ports/driven.ts";
import { DaedalusKit, DaedalusKitLive } from "../ports/kit.ts";
import { RULES } from "./registry.ts";
import { sarifOf } from "./sarif.ts";

const here = fileURLToPath(new URL(".", import.meta.url));

const validate = Effect.fn("daedalus.rules.sarif.validate-findings")(function* (log: Log) {
  const fs = yield* Files;
  const dir = yield* fs.makeTempDirectory("sarif-validator-findings-");
  yield* fs.writeText(join(dir, "log.sarif"), JSON.stringify(log));
  const program = createRequire(import.meta.url)("@microsoft/sarif-multitool") as string;
  yield* runProcess({ feature: "sarif-validator", command: program, cwd: dir, args: ["validate", "log.sarif", "--output", "out.sarif", "--level", "Error;Warning;Note", "--kind", "Fail;Open;Review;Informational"] });
  return ((yield* readJson(join(dir, "out.sarif"))) as Log).runs[0]!.results ?? [];
});

/** The manifest rule's real report on a repository whose package file disagrees with its manifest. */
const manifestReport = Effect.gen(function* () { return yield* (yield* DaedalusKit).checkRule("/repo", "daedalus:config-manifest"); }).pipe(Effect.provide(Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(
  MemoryFs({
    "/repo/daedalus.manifest.json": JSON.stringify({ owner: "MGNMTY", repo: "Demo", daedalusVersion: "0.2.0", canonicalUrl: "https://github.com/MGNMTY/Demo", visibility: "private", packages: [{ name: "demo", path: "." }], allowedTopLevelFolders: ["company"] }),
    "/repo/company/daedalus.json": JSON.stringify({ about: "legacy", version: "0.1.0" }),
    "/repo/package.json": JSON.stringify({ name: "other-name", version: "1.0.0", repository: { type: "git", url: "git+https://github.com/MGNMTY/Elsewhere.git" } }, null, 2),
  }),
  ProcessFake(), MemoryGitRepoPort({ "/repo": { head: "abc123", trackedFiles: ["daedalus.manifest.json"] } })))));

test("the validator reads the log of the manifest rule's real findings: nothing at error or warning, and no note we have not accepted", async () => {
  const report = await Effect.runPromise(manifestReport);
  assert.ok((report.findings ?? []).length > 0);
  const said = await Effect.runPromise(validate(sarifOf([report], RULES, { version: "0.0.0" })).pipe(Effect.provide(Layer.merge(NodeFs, NodeProcessLive))));
  const accepted = (await Effect.runPromise(readJson(resolve(here, "sarif-validator-notes.json")).pipe(Effect.provide(NodeFs)))) as { notes: Record<string, string> };
  assert.deepEqual(said.filter((r) => (r.level ?? "warning") !== "note").map((r) => `${r.ruleId} ${r.level ?? "warning"}`), []);
  assert.deepEqual([...new Set(said.filter((r) => r.level === "note").map((r) => r.ruleId!))].filter((id) => !(id in accepted.notes)), []);
});
