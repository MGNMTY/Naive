// Unit tests for the Build #1 walking skeleton (driving-ports/README.md, EE-477, EE-478, EE-511).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer, Tracer } from "effect";
import { MemoryFs } from "../../../kernel/src/ports/fs.ts";
import { ProcessFake } from "../../../kernel/src/ports/process.ts";
import { memoryTracer } from "../../../kernel/src/ports/tracer.ts";
import { CAPABILITIES, type Capability } from "./capabilities.ts";
import { renderCliCommands, renderHttpRoutes, renderMcpTools, validateTable } from "./contract.ts";
import { MemoryGitRepoPort } from "./driven.ts";
import { DaedalusKit, DaedalusKitLive } from "./kit.ts";
import { RULES } from "../rules/registry.ts";

test("packages/daedalus/src/ports has zero imports from packages/naive (EE-511)", () => {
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

const portsRepoRoot = resolve(fileURLToPath(new URL(".", import.meta.url)), "../../../..");
const portsCliPath = fileURLToPath(new URL("./cli.ts", import.meta.url));

test("DaedalusKitLive dispatches rules.list and check.run with spans and real CLI subprocess works", async () => {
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
    "/repo/company/daedalus.json": JSON.stringify({ about: "legacy", version: "0.1.0" }),
    "/repo/package.json": JSON.stringify({
      name: "demo",
      version: "1.0.0",
      repository: { type: "git", url: "git+https://github.com/MGNMTY/Demo.git" },
    }),
  };

  const { tracer, spans } = memoryTracer();
  const layer = Layer.merge(
    Layer.provideMerge(
      DaedalusKitLive,
      Layer.mergeAll(
        MemoryFs(files),
        ProcessFake(),
        MemoryGitRepoPort({ "/repo": { head: "abc123", trackedFiles: ["daedalus.manifest.json"] } }),
      ),
    ),
    Layer.succeed(Tracer.Tracer, tracer),
  );

  const { listed, byAlias, byFull } = await Effect.runPromise(
    Effect.provide(
      Effect.gen(function* () {
        const kit = yield* DaedalusKit;
        const listedRules = yield* kit.listRules();
        const aliasReport = yield* kit.checkRule("/repo", "config-manifest");
        const fullReport = yield* kit.checkRule("/repo", "daedalus:config-manifest");
        return { listed: listedRules, byAlias: aliasReport, byFull: fullReport };
      }),
      layer,
    ),
  );

  assert.equal(listed.length, RULES.length);
  assert.equal(byAlias.id, "daedalus:config-manifest");
  assert.equal(byAlias.ok, true);
  assert.equal(byFull.id, "daedalus:config-manifest");
  assert.equal(byFull.ok, true);
  assert.ok(spans.some((s) => s.name === "daedalus.kit.rules.list"));
  assert.ok(spans.some((s) => s.name === "daedalus.kit.check.run"));

  const listOut = execFileSync("node", [portsCliPath, "rules", "list", "--json"], { cwd: portsRepoRoot, encoding: "utf8" });
  const parsedList = JSON.parse(listOut) as { id: string }[];
  assert.equal(parsedList.length, RULES.length);

  const checkOut = execFileSync("node", [portsCliPath, "check", "daedalus:config-manifest", "--root", portsRepoRoot, "--json"], {
    cwd: portsRepoRoot,
    encoding: "utf8",
  });
  const parsedCheck = JSON.parse(checkOut) as { id: string; ok: boolean };
  assert.equal(parsedCheck.id, "daedalus:config-manifest");
  assert.equal(parsedCheck.ok, true);
});
