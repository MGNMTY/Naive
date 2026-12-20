// Unit tests for the Build #1 walking skeleton (driving-ports/README.md, EE-477, EE-478, EE-479).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer, Tracer } from "effect";
import { MemoryFs } from "../../../effect-core/src/fs.ts";
import { ProcessFake } from "../../../effect-core/src/process.ts";
import { memoryTracer } from "../../../effect-core/src/tracer.ts";
import { CAPABILITIES, type Capability } from "./capabilities.ts";
import { renderCliCommands, renderHttpRoutes, renderMcpTools, validateTable } from "./contract.ts";
import { MemoryGitRepoPort } from "./driven.ts";
import { DaedalusKit, DaedalusKitLive } from "./kit.ts";

test("packages/daedalus/src/ports has zero imports from packages/naive (EE-479)", () => {
  const IMPORT_SPEC = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["']([^"']+)["']/g;
  const dir = fileURLToPath(new URL(".", import.meta.url));
  const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
  assert.ok(files.length >= 6);
  for (const file of files) {
    const text = readFileSync(join(dir, file), "utf8");
    for (const m of text.matchAll(IMPORT_SPEC)) {
      const spec = m[1]!;
      assert.ok(!spec.includes("packages/naive") && !spec.includes("/naive/"), `${file} must not import packages/naive: ${spec}`);
    }
  }
});

test("canonical CAPABILITIES passes validateTable and satisfies WriteNeverOverTheWire", () => {
  assert.deepEqual(validateTable(CAPABILITIES), []);
  const cli = renderCliCommands(CAPABILITIES);
  const mcp = renderMcpTools(CAPABILITIES);
  const http = renderHttpRoutes(CAPABILITIES);

  assert.equal(cli.length, CAPABILITIES.length);
  assert.ok(cli.some((c) => c.id === "baseline.lower" && c.writes && c.actor === "person"));
  assert.ok(!mcp.some((t) => t.id === "baseline.lower"), "MCP must never render a person write capability");
  assert.ok(!http.some((r) => r.id === "baseline.lower"), "HTTP must never render a person write capability");
  assert.ok(http.every((r) => r.method === "GET"));
});

test("validateTable catches OnlyPersonWrites violation on a broken table copy", () => {
  const broken: Capability[] = [
    ...CAPABILITIES,
    {
      ...CAPABILITIES[0]!,
      id: "bad.agent-write",
      actor: "agent",
      writes: true,
    },
  ];
  const findings = validateTable(broken);
  assert.ok(findings.some((f) => f.rule === "OnlyPersonWrites" && f.capabilityId === "bad.agent-write"));
});

test("DaedalusKitLive with MemoryFs and MemoryGitRepoPort resolves daedalusVersion, checks manifest, and records Effect spans", async () => {
  const files: Record<string, string> = {
    "/repo/daedalus.manifest.json": JSON.stringify({
      owner: "MGNMTY",
      repo: "Demo",
      daedalusVersion: "0.2.0",
      canonicalUrl: "https://github.com/MGNMTY/Demo",
      visibility: "private",
      packages: [{ name: "demo", path: "." }],
      allowedTopLevelFolders: ["company"],
    }),
    "/repo/package.json": JSON.stringify({
      name: "demo",
      version: "1.0.0",
      repository: { type: "git", url: "git+https://github.com/MGNMTY/Demo.git" },
    }),
    "/repo/company/daedalus.json": JSON.stringify({ about: "legacy", version: "0.1.0" }),
  };

  const { tracer, spans } = memoryTracer();
  const layer = Layer.merge(
    Layer.provideMerge(
      DaedalusKitLive,
      Layer.mergeAll(
        MemoryFs(files),
        ProcessFake(),
        MemoryGitRepoPort({
          "/repo": {
            head: "abc1234567890",
            trackedFiles: ["daedalus.manifest.json", "package.json"],
          },
        }),
      ),
    ),
    Layer.succeed(Tracer.Tracer, tracer),
  );

  const report = await Effect.runPromise(
    Effect.provide(
      Effect.gen(function* () {
        const kit = yield* DaedalusKit;
        return yield* kit.inspectWorktree("/repo");
      }),
      layer,
    ),
  );

  assert.equal(report.head, "abc1234567890");
  assert.equal(report.trackedCount, 2);
  assert.deepEqual(report.pin, { source: "daedalus.manifest.json", version: "0.2.0", tag: "daedalus-v0.2.0" });
  assert.equal(report.manifestOk, true);
  assert.equal(report.findingsCount, 0);
  assert.ok(spans.some((s) => s.name === "daedalus.kit.worktree.inspect"));
  assert.ok(spans.some((s) => s.name === "daedalus.kit.pin.read"));
  assert.ok(spans.some((s) => s.name === "daedalus.kit.check.config-manifest"));
});
