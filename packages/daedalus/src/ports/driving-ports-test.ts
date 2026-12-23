// Unit and integration tests for Daedalus Build #3 driving and query ports (EE-392, EE-423, EE-425, EE-428).
// Covers: architecture graph query port, OpenAPI 3.1.0 contract, MCP stdio JSON-RPC server,
// local read-only HTTP server on 127.0.0.1:0, WriteNeverOverTheWire (405 + tool absence), and CLI wiring.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer, Tracer } from "effect";
import { MemoryFs } from "../../../kernel/src/ports/fs.ts";
import { ProcessFake } from "../../../kernel/src/ports/process.ts";
import { memoryTracer } from "../../../kernel/src/ports/tracer.ts";
import { architectureGraph } from "../graph.ts";
import { place, type Repository } from "../placement.ts";
import { CAPABILITIES } from "./capabilities.ts";
import { renderOpenApiDocument, validateOpenApiNoWrites } from "./contract.ts";
import { MemoryGitRepoPort } from "./driven.ts";
import { createDaedalusHttpServer } from "./http.ts";
import { DaedalusKit, DaedalusKitLive } from "./kit.ts";
import { handleMcpLine, type JsonRpcResponse } from "./mcp.ts";
import {
  executeGraphQuery,
  queryCycles,
  queryDecisionChecks,
  queryDependencies,
  queryDependents,
  queryEdges,
  queryNeighbors,
  queryNodes,
  queryRealizers,
} from "./query.ts";

const repoRoot = resolve(fileURLToPath(new URL(".", import.meta.url)), "../../../..");
const cliPath = fileURLToPath(new URL("./cli.ts", import.meta.url));

const syntheticRepo = (): Repository => ({
  views: new Set(["D11", "D14"]),
  files: [
    "packages/daedalus/README.md",
    "packages/daedalus/module.json",
    "packages/daedalus/src/index.ts",
    "packages/daedalus/src/ports/README.md",
    "packages/daedalus/src/ports/module.json",
    "packages/daedalus/src/ports/cli.ts",
    "packages/orphan/README.md",
  ],
  manifests: new Map([
    ["packages/daedalus", { kind: "ok", value: { realizes: ["D11", "D14"], zone: "product" } }],
    ["packages/daedalus/src/ports", { kind: "ok", value: { realizes: ["D11"], zone: "product" } }],
  ]),
});

test("architecture graph query port answers nodes, edges, neighbors, dependencies, dependents, cycles, realizers, and decision-checks", () => {
  const repo = syntheticRepo();
  const g = architectureGraph(repo.views, place(repo));

  const allNodes = queryNodes(g);
  assert.ok(allNodes.some((n) => n.id === "daedalus:view/D11"));
  assert.ok(allNodes.some((n) => n.id === "daedalus:module/packages/daedalus/src/ports"));

  const builtModules = queryNodes(g, { nodeKind: "daedalus:module", state: "built" });
  assert.ok(builtModules.every((m) => m.kind === "daedalus:module" && m.state === "built"));
  assert.ok(builtModules.some((m) => m.id === "daedalus:module/packages/daedalus"));

  const realizesEdges = queryEdges(g, { edgeKind: "realizes" });
  assert.equal(realizesEdges.length, 3);
  assert.ok(realizesEdges.every((e) => e.kind === "realizes"));

  const neighbors = queryNeighbors(g, "D11");
  assert.equal(neighbors.found, true);
  assert.equal(neighbors.node, "daedalus:view/D11");
  assert.equal(neighbors.incoming.length, 2);
  assert.equal(neighbors.outgoing.length, 2);

  const deps = queryDependencies(g, "packages/daedalus/src/ports", "realizes");
  assert.equal(deps.found, true);
  assert.deepEqual(deps.nodes.map((n) => n.id), ["daedalus:view/D11"]);

  const dependents = queryDependents(g, "D14", "realizes");
  assert.equal(dependents.found, true);
  assert.deepEqual(dependents.nodes.map((n) => n.id), ["daedalus:module/packages/daedalus"]);

  const cyclesContains = queryCycles(g, "contains");
  assert.equal(cyclesContains.count, 0);

  const cyclesAll = queryCycles(g, "all");
  assert.ok(cyclesAll.count >= 1, "contains + realizes bidirectional edges form 2-cycles when unfiltered");

  const realizers = queryRealizers(g, "D11");
  assert.equal(realizers.found, true);
  assert.deepEqual(
    realizers.modules.map((m) => m.id),
    ["daedalus:module/packages/daedalus", "daedalus:module/packages/daedalus/src/ports"],
  );

  const dec = queryDecisionChecks("EE-392");
  assert.equal(dec.decision, "EE-392");
  assert.ok(dec.count >= 1, "EE-392 must match at least one registered rule");

  const execRes = executeGraphQuery(g, { kind: "realizers", view: "D14" });
  assert.equal(execRes.kind, "realizers");
  if (execRes.kind === "realizers") {
    assert.deepEqual(execRes.modules.map((m) => m.id), ["daedalus:module/packages/daedalus"]);
  }
});

test("renderOpenApiDocument emits valid GET-only OpenAPI 3.1.0 and validateOpenApiNoWrites catches mutating methods", () => {
  const doc = renderOpenApiDocument(CAPABILITIES);
  assert.equal(doc.openapi, "3.1.0");
  assert.ok(doc.paths["/v1/health"]?.get);
  assert.ok(doc.paths["/v1/info"]?.get);
  assert.ok(doc.paths["/v1/contract"]?.get);
  assert.ok(doc.paths["/v1/graph/query"]?.get);
  assert.equal(doc.paths["/v1/baseline/lower"], undefined, "person write capability must be absent from OpenAPI");
  assert.deepEqual(validateOpenApiNoWrites(doc), []);

  const broken = {
    ...doc,
    paths: {
      ...doc.paths,
      "/v1/baseline/lower": {
        post: {
          operationId: "baseline.lower",
          summary: "illegal wire write",
          responses: { "200": { description: "bad" } },
        },
      },
    },
  };
  const findings = validateOpenApiNoWrites(broken);
  assert.equal(findings.length, 1);
  assert.equal(findings[0]!.rule, "WriteNeverOverTheWire");
});

test("MCP JSON-RPC handler enforces WriteNeverOverTheWire by absence and dispatches read-only tools with Effect spans", async () => {
  const files: Record<string, string> = {
    "/repo/daedalus.manifest.json": JSON.stringify({
      owner: "MGNMTY",
      repo: "Demo",
      daedalusVersion: "0.3.0",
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
  };

  const { tracer, spans } = memoryTracer();
  const layer = Layer.merge(
    Layer.provideMerge(
      DaedalusKitLive,
      Layer.mergeAll(
        MemoryFs(files),
        ProcessFake(),
        MemoryGitRepoPort({ "/repo": { head: "deadbeef", trackedFiles: ["daedalus.manifest.json"] } }),
      ),
    ),
    Layer.succeed(Tracer.Tracer, tracer),
  );

  const send = async (msg: unknown): Promise<JsonRpcResponse | null> => {
    const raw = await Effect.runPromise(
      Effect.provide(handleMcpLine(JSON.stringify(msg), { defaultRoot: "/repo" }), layer),
    );
    return raw ? (JSON.parse(raw) as JsonRpcResponse) : null;
  };

  const init = await send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } });
  assert.equal(init?.id, 1);
  assert.equal((init?.result as { serverInfo: { name: string } }).serverInfo.name, "daedalus");

  const notif = await send({ jsonrpc: "2.0", method: "notifications/initialized" });
  assert.equal(notif, null);

  const list = await send({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  const tools = (list?.result as { tools: { name: string }[] }).tools;
  assert.ok(tools.some((t) => t.name === "daedalus_pin_read"));
  assert.ok(tools.some((t) => t.name === "daedalus_rules_list"));
  assert.ok(tools.some((t) => t.name === "daedalus_check_run"));
  assert.ok(tools.some((t) => t.name === "daedalus_worktree_inspect"));
  assert.ok(tools.some((t) => t.name === "daedalus_graph_query"));
  assert.ok(!tools.some((t) => t.name.includes("baseline_lower")), "write tool must be absent from tools/list");

  const badWrite = await send({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: { name: "daedalus_baseline_lower", arguments: { root: "/repo", checkId: "placement" } },
  });
  assert.equal(badWrite?.error?.code, -32601);

  const pinRes = await send({
    jsonrpc: "2.0",
    id: 4,
    method: "tools/call",
    params: { name: "daedalus_pin_read", arguments: { root: "/repo" } },
  });
  assert.equal(pinRes?.error, undefined);
  assert.equal(
    (pinRes?.result as { structuredContent: { version: string } }).structuredContent.version,
    "0.3.0",
  );

  const decRes = await send({
    jsonrpc: "2.0",
    id: 5,
    method: "tools/call",
    params: { name: "daedalus_graph_query", arguments: { kind: "decision-checks", decision: "EE-392" } },
  });
  assert.equal(decRes?.error, undefined);
  assert.ok((decRes?.result as { structuredContent: { count: number } }).structuredContent.count >= 1);

  assert.ok(spans.some((s) => s.name === "daedalus.kit.pin.read"));
  assert.ok(spans.some((s) => s.name === "daedalus.kit.graph.query"));
});

test("MCP stdio child process exchanges newline-delimited JSON-RPC frames over stdin/stdout", async () => {
  const child = spawn("node", [cliPath, "mcp", "--root", repoRoot], {
    cwd: repoRoot,
    stdio: ["pipe", "pipe", "pipe"],
  });

  const stdoutChunks: string[] = [];
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk: string) => stdoutChunks.push(chunk));

  const requests = [
    JSON.stringify({ jsonrpc: "2.0", id: 10, method: "initialize" }),
    JSON.stringify({ jsonrpc: "2.0", id: 11, method: "tools/list" }),
    JSON.stringify({
      jsonrpc: "2.0",
      id: 12,
      method: "tools/call",
      params: { name: "daedalus_graph_query", arguments: { kind: "decision-checks", decision: "EE-392" } },
    }),
  ];
  child.stdin.write(`${requests.join("\n")}\n`);
  child.stdin.end();

  const exitCode = await new Promise<number | null>((resolveExit, rejectExit) => {
    child.on("error", rejectExit);
    child.on("close", resolveExit);
  });
  assert.equal(exitCode, 0);

  const lines = stdoutChunks
    .join("")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as JsonRpcResponse);
  assert.equal(lines.length, 3);
  assert.equal(lines[0]!.id, 10);
  assert.equal(lines[1]!.id, 11);
  assert.equal(lines[2]!.id, 12);
  assert.ok((lines[2]!.result as { structuredContent: { count: number } }).structuredContent.count >= 1);
});

test("Local HTTP driving port serves read-only GET endpoints on 127.0.0.1:0 and returns 405 on mutating methods", async () => {
  const running = await createDaedalusHttpServer({ defaultRoot: repoRoot, port: 0 });
  try {
    assert.equal(running.host, "127.0.0.1");
    assert.ok(running.port > 0);

    const health = await fetch(`${running.url}/v1/health`);
    assert.equal(health.status, 200);
    const healthJson = (await health.json()) as { status: string; service: string };
    assert.equal(healthJson.status, "ok");
    assert.equal(healthJson.service, "daedalus");

    const info = await fetch(`${running.url}/v1/info`);
    assert.equal(info.status, 200);
    const infoJson = (await info.json()) as { readOnly: boolean; routes: { path: string }[] };
    assert.equal(infoJson.readOnly, true);
    assert.ok(!infoJson.routes.some((r) => r.path.includes("baseline")));

    const contractRes = await fetch(`${running.url}/v1/contract`);
    assert.equal(contractRes.status, 200);
    const openApi = (await contractRes.json()) as { openapi: string; paths: Record<string, unknown> };
    assert.equal(openApi.openapi, "3.1.0");
    assert.ok(openApi.paths["/v1/graph/query"]);

    const rulesRes = await fetch(`${running.url}/v1/rules?lands=required`);
    assert.equal(rulesRes.status, 200);
    const rulesJson = (await rulesRes.json()) as { count: number };
    assert.ok(rulesJson.count >= 1);

    const checkRes = await fetch(`${running.url}/v1/checks/config-manifest`);
    assert.equal(checkRes.status, 200);
    const checkJson = (await checkRes.json()) as { id: string; ok: boolean };
    assert.equal(checkJson.id, "daedalus:config-manifest");
    assert.equal(checkJson.ok, true);

    const inspectRes = await fetch(`${running.url}/v1/inspect`);
    assert.equal(inspectRes.status, 200);
    const inspectJson = (await inspectRes.json()) as { head: string; manifestOk: boolean };
    assert.ok(inspectJson.head.length >= 7);
    assert.equal(inspectJson.manifestOk, true);

    const realizersRes = await fetch(`${running.url}/v1/query?kind=realizers&view=D11`);
    assert.equal(realizersRes.status, 200);
    const realizersJson = (await realizersRes.json()) as { kind: string; found: boolean; modules: { id: string }[] };
    assert.equal(realizersJson.kind, "realizers");
    assert.equal(realizersJson.found, true);
    assert.ok(realizersJson.modules.some((m) => m.id === "daedalus:module/packages/daedalus/src/ports"));

    const decRes = await fetch(`${running.url}/v1/query?kind=decision-checks&decision=EE-392`);
    assert.equal(decRes.status, 200);
    const decJson = (await decRes.json()) as { count: number };
    assert.ok(decJson.count >= 1);

    const notFound = await fetch(`${running.url}/v1/does-not-exist`);
    assert.equal(notFound.status, 404);

    for (const method of ["POST", "PUT", "PATCH", "DELETE"] as const) {
      const denied = await fetch(`${running.url}/v1/pin`, { method });
      assert.equal(denied.status, 405, `HTTP ${method} must return 405 Method Not Allowed`);
      assert.equal(denied.headers.get("allow"), "GET");
    }
  } finally {
    await running.close();
  }
});

test("CLI exposes query, contract, and plan commands with JSON output", () => {
  const planOut = execFileSync("node", [cliPath, "plan", "--json"], { cwd: repoRoot, encoding: "utf8" });
  const plan = JSON.parse(planOut) as { cli: { id: string }[]; mcp: { id: string }[]; http: { id: string }[] };
  assert.ok(plan.cli.some((c) => c.id === "graph.query"));
  assert.ok(plan.mcp.some((m) => m.id === "graph.query"));
  assert.ok(plan.http.some((h) => h.id === "graph.query"));
  assert.ok(!plan.mcp.some((m) => m.id === "baseline.lower"));
  assert.ok(!plan.http.some((h) => h.id === "baseline.lower"));

  const contractOut = execFileSync("node", [cliPath, "contract"], { cwd: repoRoot, encoding: "utf8" });
  const doc = JSON.parse(contractOut) as { openapi: string };
  assert.equal(doc.openapi, "3.1.0");

  const realizersOut = execFileSync("node", [cliPath, "query", "realizers", "D11", "--root", repoRoot, "--json"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  const realizers = JSON.parse(realizersOut) as { kind: string; found: boolean; modules: { id: string }[] };
  assert.equal(realizers.kind, "realizers");
  assert.equal(realizers.found, true);
  assert.ok(realizers.modules.some((m) => m.id === "daedalus:module/packages/daedalus/src/ports"));

  const decOut = execFileSync("node", [cliPath, "query", "decision-checks", "EE-392", "--root", repoRoot, "--json"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  const dec = JSON.parse(decOut) as { kind: string; count: number };
  assert.equal(dec.kind, "decision-checks");
  assert.ok(dec.count >= 1);
});
