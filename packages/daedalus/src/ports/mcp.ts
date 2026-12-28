// Daedalus MCP stdio driving port (driving-ports/README.md, PortContract.tla, EE-392, EE-423, EE-425).
// WriteNeverOverTheWire holds by absence: only read-only agent tools from renderMcpTools(CAPABILITIES) exist.
// Zero imports from packages/naive; Effect primitives come only from packages/effect-base.
import { resolve } from "node:path";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
import { Effect, Layer } from "effect";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive } from "../../../effect-base/src/process.ts";
import { rangeOf } from "../rules/dispatch.ts";
import type { ModuleState } from "../kinds.ts";
import type { Lands, Severity, Subject } from "../rules/schema.ts";
import { CAPABILITIES, type Capability } from "./capabilities.ts";
import { renderMcpTools } from "./contract.ts";
import { RealGitRepoPort } from "./driven.ts";
import { DaedalusKit, DaedalusKitLive, type DaedalusKitShape } from "./kit.ts";
import type { EdgeKindFilter, GraphQuery } from "./query.ts";

export type JsonRpcId = string | number | null;

export type JsonRpcRequest = {
  readonly jsonrpc: "2.0";
  readonly id?: JsonRpcId;
  readonly method: string;
  readonly params?: Readonly<Record<string, unknown>>;
};

export type JsonRpcError = {
  readonly code: number;
  readonly message: string;
  readonly data?: unknown;
};

export type JsonRpcResponse = {
  readonly jsonrpc: "2.0";
  readonly id: JsonRpcId;
  readonly result?: unknown;
  readonly error?: JsonRpcError;
};

export type McpServerOptions = {
  readonly defaultRoot: string;
  readonly table?: readonly Capability[];
  readonly version?: string;
};

const asString = (v: unknown): string | undefined => (typeof v === "string" && v.trim() !== "" ? v : undefined);

/** A commit as the caller gave it: an empty one stays empty, so it is refused and not read as none given (EE-758). */
const commitArg = (v: unknown): string | undefined => (v === undefined || v === null ? undefined : String(v));

const parseGraphQuery = (args: Readonly<Record<string, unknown>>): GraphQuery | { readonly error: string } => {
  const kind = asString(args.kind);
  switch (kind) {
    case "nodes": {
      const nodeKind = asString(args.nodeKind) as "daedalus:view" | "daedalus:module" | undefined;
      const state = asString(args.state) as ModuleState | undefined;
      return {
        kind: "nodes",
        ...(nodeKind ? { nodeKind } : {}),
        ...(state ? { state } : {}),
      };
    }
    case "edges": {
      const edgeKind = asString(args.edgeKind) as "contains" | "realizes" | undefined;
      const from = asString(args.from);
      const to = asString(args.to);
      return {
        kind: "edges",
        ...(edgeKind ? { edgeKind } : {}),
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
      };
    }
    case "neighbors": {
      const node = asString(args.node);
      if (!node) return { error: "neighbors query requires node" };
      return { kind: "neighbors", node };
    }
    case "dependencies": {
      const node = asString(args.node);
      if (!node) return { error: "dependencies query requires node" };
      const edgeKind = asString(args.edgeKind) as EdgeKindFilter | undefined;
      return { kind: "dependencies", node, ...(edgeKind ? { edgeKind } : {}) };
    }
    case "dependents": {
      const node = asString(args.node);
      if (!node) return { error: "dependents query requires node" };
      const edgeKind = asString(args.edgeKind) as EdgeKindFilter | undefined;
      return { kind: "dependents", node, ...(edgeKind ? { edgeKind } : {}) };
    }
    case "cycles": {
      const edgeKind = asString(args.edgeKind) as EdgeKindFilter | undefined;
      return { kind: "cycles", ...(edgeKind ? { edgeKind } : {}) };
    }
    case "realizers": {
      const view = asString(args.view);
      if (!view) return { error: "realizers query requires view" };
      return { kind: "realizers", view };
    }
    case "decision-checks": {
      const decision = asString(args.decision);
      if (!decision) return { error: "decision-checks query requires decision" };
      return { kind: "decision-checks", decision };
    }
    default:
      return { error: `unsupported graph query kind: ${String(args.kind ?? "")}` };
  }
};

const okResp = (id: JsonRpcId, result: unknown): JsonRpcResponse => ({ jsonrpc: "2.0", id, result });
const errResp = (id: JsonRpcId, code: number, message: string, data?: unknown): JsonRpcResponse => ({
  jsonrpc: "2.0",
  id,
  error: data === undefined ? { code, message } : { code, message, data },
});

const toolResult = (payload: unknown, isError = false) => ({
  content: [{ type: "text", text: JSON.stringify(payload) }],
  structuredContent: payload,
  isError,
});

const callTool = (
  kit: DaedalusKitShape,
  name: string,
  args: Readonly<Record<string, unknown>>,
  defaultRoot: string,
): Effect.Effect<unknown, { readonly code: number; readonly message: string }> => {
  const root = resolve(asString(args.root) ?? defaultRoot);

  switch (name) {
    case "daedalus_pin_read":
      return kit.readPin(root).pipe(
        Effect.mapError((e) => ({ code: -32000, message: e.message })),
      );
    case "daedalus_rules_list": {
      const lands = asString(args.lands) as Lands | undefined;
      const subject = asString(args.subject) as Subject | undefined;
      const severity = asString(args.severity) as Severity | undefined;
      return kit
        .listRules({
          ...(lands ? { lands } : {}),
          ...(subject ? { subject } : {}),
          ...(severity ? { severity } : {}),
        })
        .pipe(Effect.map((rules) => ({ count: rules.length, rules })));
    }
    case "daedalus_check_run": {
      const id = asString(args.id);
      if (!id) return Effect.fail({ code: -32602, message: "daedalus_check_run requires argument: id" });
      return rangeOf(commitArg(args.base), commitArg(args.head)).pipe(
        Effect.flatMap((range) => kit.checkRule(root, id, range)),
        Effect.mapError((e) => ({ code: e._tag === "Refused" ? -32602 : -32000, message: e.message })),
      );
    }
    case "daedalus_check_all":
      return rangeOf(commitArg(args.base), commitArg(args.head)).pipe(
        Effect.flatMap((range) => kit.checkAll(root, range)),
        Effect.mapError((e) => ({ code: e._tag === "Refused" ? -32602 : -32000, message: e.message })),
      );
    case "daedalus_check_config_manifest":
      return kit.checkConfigManifest(root).pipe(
        Effect.mapError((e) => ({ code: -32000, message: e.message })),
      );
    case "daedalus_worktree_inspect": {
      const ref = asString(args.ref);
      return kit.inspectWorktree(root, ref).pipe(
        Effect.mapError((e) => ({ code: e._tag === "Refused" ? -32602 : -32000, message: e.message })),
      );
    }
    case "daedalus_graph_query": {
      const parsed = parseGraphQuery(args);
      if ("error" in parsed) return Effect.fail({ code: -32602, message: parsed.error });
      const ref = asString(args.ref);
      return kit.queryGraph(root, parsed, ref).pipe(
        Effect.mapError((e) => ({ code: e._tag === "Refused" ? -32602 : -32000, message: e.message })),
      );
    }
    default:
      return Effect.fail({ code: -32601, message: `unknown tool: ${name}` });
  }
};

/** Handles one parsed JSON-RPC 2.0 MCP message. Returns null for notifications. */
export const handleMcpRequest = Effect.fnUntraced(function* (
  req: JsonRpcRequest,
  options: McpServerOptions,
): Effect.fn.Return<JsonRpcResponse | null, never, "daedalus/Kit"> {
  const isNotification = req.id === undefined;
  const id: JsonRpcId = req.id ?? null;
  const table = options.table ?? CAPABILITIES;
  const renderedTools = renderMcpTools(table);
  const allowedToolNames = new Set(renderedTools.map((t) => t.name));

  if (req.method === "notifications/initialized" || req.method === "notifications/cancelled") {
    return null;
  }

  if (req.method === "initialize") {
    const protocolVersion = asString(req.params?.protocolVersion) ?? "2025-03-26";
    return okResp(id, {
      protocolVersion,
      capabilities: { tools: {} },
      serverInfo: { name: "daedalus", version: options.version ?? "0.3.0" },
    });
  }

  if (req.method === "ping") {
    return okResp(id, {});
  }

  if (req.method === "tools/list") {
    return okResp(id, {
      tools: renderedTools.map((t) => ({
        name: t.name,
        description: t.summary,
        inputSchema: t.inputSchema,
      })),
    });
  }

  if (req.method === "tools/call") {
    const name = asString(req.params?.name);
    if (!name) {
      return isNotification ? null : errResp(id, -32602, "tools/call requires params.name");
    }
    if (!allowedToolNames.has(name)) {
      return isNotification ? null : errResp(id, -32601, `unknown tool: ${name}`);
    }
    const rawArgs = req.params?.arguments;
    const args: Readonly<Record<string, unknown>> =
      rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs)
        ? (rawArgs as Readonly<Record<string, unknown>>)
        : {};
    const kit = yield* DaedalusKit;
    const result = yield* callTool(kit, name, args, options.defaultRoot).pipe(
      Effect.map((payload) => okResp(id, toolResult(payload, false))),
      Effect.catch((err) => Effect.succeed(errResp(id, err.code, err.message))),
    );
    return isNotification ? null : result;
  }

  return isNotification ? null : errResp(id, -32601, `unknown method: ${req.method}`);
});

/** Parses one JSON-RPC line and returns the serialized JSON-RPC response line (or null for notifications). */
export const handleMcpLine = Effect.fnUntraced(function* (
  line: string,
  options: McpServerOptions,
): Effect.fn.Return<string | null, never, "daedalus/Kit"> {
  const trimmed = line.trim();
  if (!trimmed) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return JSON.stringify(errResp(null, -32700, "parse error: invalid JSON"));
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return JSON.stringify(errResp(null, -32600, "invalid request: expected JSON object"));
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.jsonrpc !== "2.0" || typeof obj.method !== "string") {
    const id = typeof obj.id === "string" || typeof obj.id === "number" ? obj.id : null;
    return JSON.stringify(errResp(id, -32600, "invalid request: expected jsonrpc 2.0 and string method"));
  }
  const response = yield* handleMcpRequest(obj as JsonRpcRequest, options);
  return response ? JSON.stringify(response) : null;
});

const DefaultMcpLayer = Layer.provideMerge(
  DaedalusKitLive,
  Layer.mergeAll(
    NodeFs,
    NodeProcessLive,
    Layer.provide(RealGitRepoPort, Layer.merge(NodeFs, NodeProcessLive)),
  ),
);

/** Starts the read-only Daedalus MCP stdio server over newline-delimited JSON-RPC 2.0. */
export function startMcpStdioServer(
  options: McpServerOptions & {
    readonly input?: NodeJS.ReadableStream;
    readonly output?: NodeJS.WritableStream;
    readonly layer?: Layer.Layer<"daedalus/Kit">;
  },
): Promise<void> {
  const input = options.input ?? process.stdin;
  const output = options.output ?? process.stdout;
  const layer = options.layer ?? DefaultMcpLayer;

  return new Promise<void>((resolveDone) => {
    const rl = createInterface({ input, crlfDelay: Infinity });
    let pending = Promise.resolve();

    rl.on("line", (line) => {
      pending = pending.then(() =>
        Effect.runPromise(Effect.provide(handleMcpLine(line, options), layer)).then((reply) => {
          if (reply !== null) output.write(`${reply}\n`);
        }),
      );
    });

    rl.on("close", () => {
      pending.then(() => resolveDone());
    });
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  startMcpStdioServer({ defaultRoot: resolve(process.cwd()) });
}
