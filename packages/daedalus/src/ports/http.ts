// Daedalus local HTTP driving port (driving-ports/README.md, PortContract.tla, EE-392, EE-428).
// Follows SysML v2 API precedent: loopback-only (127.0.0.1) and strictly read-only (GET only).
// WriteNeverOverTheWire holds structurally: any non-GET HTTP method returns 405 Method Not Allowed.
// Zero imports from packages/naive; Effect primitives come only from packages/effect-base.
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect, Layer } from "effect";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive } from "../../../effect-base/src/process.ts";
import { type Range, rangeProblem } from "../rules/dispatch.ts";
import type { ModuleState } from "../kinds.ts";
import type { Lands, Severity, Subject } from "../rules/schema.ts";
import { CAPABILITIES, type Capability } from "./capabilities.ts";
import { renderHttpRoutes, renderOpenApiDocument } from "./contract.ts";
import { RealGitRepoPort } from "./driven.ts";
import { DaedalusKit, DaedalusKitLive } from "./kit.ts";
import type { EdgeKindFilter, GraphQuery } from "./query.ts";

export type HttpResponsePayload = {
  readonly status: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body: unknown;
};

export type HttpServerOptions = {
  readonly defaultRoot: string;
  readonly port?: number;
  readonly host?: string;
  readonly table?: readonly Capability[];
  readonly version?: string;
  readonly layer?: Layer.Layer<"daedalus/Kit">;
};

export type RunningHttpServer = {
  readonly server: Server;
  readonly host: string;
  readonly port: number;
  readonly url: string;
  readonly close: () => Promise<void>;
};

const queryParam = (params: URLSearchParams, key: string): string | undefined => {
  const v = params.get(key);
  return v !== null && v.trim() !== "" ? v : undefined;
};

/** The two commits as the caller gave them: one given empty is a mistake to name, not the same as none given (EE-758). */
const rangeParam = (params: URLSearchParams): { readonly range?: Range; readonly problem?: string } => {
  const base = params.get("base");
  const head = params.get("head");
  if (base === null && head === null) return {};
  if (base === null || head === null) return { problem: "the two commits go together: give both base and head, or neither" };
  const problem = rangeProblem({ base, head });
  return problem === undefined ? { range: { base, head } } : { problem: `the commits to compare are refused: ${problem}` };
};

const parseGraphQueryFromParams = (params: URLSearchParams): GraphQuery | { readonly error: string } => {
  const kind = queryParam(params, "kind");
  switch (kind) {
    case "nodes": {
      const nodeKind = queryParam(params, "nodeKind") as "daedalus:view" | "daedalus:module" | undefined;
      const state = queryParam(params, "state") as ModuleState | undefined;
      return {
        kind: "nodes",
        ...(nodeKind ? { nodeKind } : {}),
        ...(state ? { state } : {}),
      };
    }
    case "edges": {
      const edgeKind = queryParam(params, "edgeKind") as "contains" | "realizes" | undefined;
      const from = queryParam(params, "from");
      const to = queryParam(params, "to");
      return {
        kind: "edges",
        ...(edgeKind ? { edgeKind } : {}),
        ...(from ? { from } : {}),
        ...(to ? { to } : {}),
      };
    }
    case "neighbors": {
      const node = queryParam(params, "node");
      if (!node) return { error: "neighbors query requires ?node=<id>" };
      return { kind: "neighbors", node };
    }
    case "dependencies": {
      const node = queryParam(params, "node");
      if (!node) return { error: "dependencies query requires ?node=<id>" };
      const edgeKind = queryParam(params, "edgeKind") as EdgeKindFilter | undefined;
      return { kind: "dependencies", node, ...(edgeKind ? { edgeKind } : {}) };
    }
    case "dependents": {
      const node = queryParam(params, "node");
      if (!node) return { error: "dependents query requires ?node=<id>" };
      const edgeKind = queryParam(params, "edgeKind") as EdgeKindFilter | undefined;
      return { kind: "dependents", node, ...(edgeKind ? { edgeKind } : {}) };
    }
    case "cycles": {
      const edgeKind = queryParam(params, "edgeKind") as EdgeKindFilter | undefined;
      return { kind: "cycles", ...(edgeKind ? { edgeKind } : {}) };
    }
    case "realizers": {
      const view = queryParam(params, "view");
      if (!view) return { error: "realizers query requires ?view=<id>" };
      return { kind: "realizers", view };
    }
    case "decision-checks": {
      const decision = queryParam(params, "decision");
      if (!decision) return { error: "decision-checks query requires ?decision=<id>" };
      return { kind: "decision-checks", decision };
    }
    default:
      return { error: `unsupported graph query kind: ${kind ?? ""}` };
  }
};

/** Pure-Effect HTTP request router for the local read-only Daedalus HTTP driving port. */
export const handleHttpRequest = Effect.fnUntraced(function* (
  method: string,
  rawUrl: string,
  options: { readonly defaultRoot: string; readonly table?: readonly Capability[]; readonly version?: string },
): Effect.fn.Return<HttpResponsePayload, never, "daedalus/Kit"> {
  if (method.toUpperCase() !== "GET") {
    return {
      status: 405,
      headers: { Allow: "GET" },
      body: {
        error: "MethodNotAllowed",
        message: "Daedalus HTTP driving port is read-only (WriteNeverOverTheWire): only GET is allowed.",
      },
    };
  }

  const parsed = new URL(rawUrl, "http://127.0.0.1");
  const pathname = parsed.pathname.replace(/\/+$/, "") || "/";
  const params = parsed.searchParams;
  const table = options.table ?? CAPABILITIES;
  const version = options.version ?? "0.3.0";
  const root = resolve(queryParam(params, "root") ?? options.defaultRoot);

  if (pathname === "/v1/health") {
    return { status: 200, body: { status: "ok", service: "daedalus", version } };
  }

  if (pathname === "/v1/info") {
    return {
      status: 200,
      body: {
        name: "daedalus",
        version,
        protocol: "http",
        precedent: "SysML v2 API",
        readOnly: true,
        routes: renderHttpRoutes(table),
      },
    };
  }

  if (pathname === "/v1/contract") {
    return { status: 200, body: renderOpenApiDocument(table, version) };
  }

  const kit = yield* DaedalusKit;

  if (pathname === "/v1/pin" || pathname === "/v1/pin/read") {
    return yield* kit.readPin(root).pipe(
      Effect.map((body) => ({ status: 200, body })),
      Effect.catch((e) => Effect.succeed({ status: 500, body: { error: e._tag, message: e.message } })),
    );
  }

  if (pathname === "/v1/rules" || pathname === "/v1/rules/list") {
    const lands = queryParam(params, "lands") as Lands | undefined;
    const subject = queryParam(params, "subject") as Subject | undefined;
    const severity = queryParam(params, "severity") as Severity | undefined;
    const rules = yield* kit.listRules({
      ...(lands ? { lands } : {}),
      ...(subject ? { subject } : {}),
      ...(severity ? { severity } : {}),
    });
    return { status: 200, body: { count: rules.length, rules } };
  }

  if (pathname === "/v1/check/all") {
    const { range, problem } = rangeParam(params);
    if (problem !== undefined) return { status: 400, body: { error: "BadRequest", message: problem } };
    return yield* kit.checkAll(root, range).pipe(
      Effect.map((body) => ({ status: 200, body })),
      Effect.catch((e) => Effect.succeed({ status: e._tag === "Refused" ? 400 : 500, body: { error: e._tag, message: e.message } })),
    );
  }

  if (pathname === "/v1/check/config-manifest") {
    return yield* kit.checkConfigManifest(root).pipe(
      Effect.map((body) => ({ status: 200, body })),
      Effect.catch((e) => Effect.succeed({ status: 500, body: { error: e._tag, message: e.message } })),
    );
  }

  if (pathname === "/v1/check/run" || pathname.startsWith("/v1/checks/")) {
    const ruleId =
      pathname.startsWith("/v1/checks/")
        ? decodeURIComponent(pathname.slice("/v1/checks/".length))
        : queryParam(params, "id");
    if (!ruleId) {
      return { status: 400, body: { error: "BadRequest", message: "missing rule id" } };
    }
    const { range, problem } = rangeParam(params);
    if (problem !== undefined) return { status: 400, body: { error: "BadRequest", message: problem } };
    return yield* kit.checkRule(root, ruleId, range).pipe(
      Effect.map((body) => ({ status: 200, body })),
      Effect.catch((e) =>
        Effect.succeed({
          status: e._tag === "Refused" ? 404 : 500,
          body: { error: e._tag, message: e.message },
        }),
      ),
    );
  }

  if (pathname === "/v1/inspect" || pathname === "/v1/worktree/inspect") {
    const ref = queryParam(params, "at") ?? queryParam(params, "ref");
    return yield* kit.inspectWorktree(root, ref).pipe(
      Effect.map((body) => ({ status: 200, body })),
      Effect.catch((e) =>
        Effect.succeed({
          status: e._tag === "Refused" ? 400 : 500,
          body: { error: e._tag, message: e.message },
        }),
      ),
    );
  }

  if (pathname === "/v1/query" || pathname === "/v1/graph/query") {
    const q = parseGraphQueryFromParams(params);
    if ("error" in q) {
      return { status: 400, body: { error: "BadRequest", message: q.error } };
    }
    const ref = queryParam(params, "at") ?? queryParam(params, "ref");
    return yield* kit.queryGraph(root, q, ref).pipe(
      Effect.map((body) => ({ status: 200, body })),
      Effect.catch((e) =>
        Effect.succeed({
          status: e._tag === "Refused" ? 400 : 500,
          body: { error: e._tag, message: e.message },
        }),
      ),
    );
  }

  return { status: 404, body: { error: "NotFound", message: `no route for ${pathname}` } };
});

const DefaultHttpLayer = Layer.provideMerge(
  DaedalusKitLive,
  Layer.mergeAll(
    NodeFs,
    NodeProcessLive,
    Layer.provide(RealGitRepoPort, Layer.merge(NodeFs, NodeProcessLive)),
  ),
);

const writeJsonResponse = (res: ServerResponse, payload: HttpResponsePayload): void => {
  const headers: Record<string, string> = {
    "content-type": "application/json; charset=utf-8",
    ...(payload.headers ?? {}),
  };
  res.writeHead(payload.status, headers);
  res.end(JSON.stringify(payload.body));
};

/** Starts the read-only local Daedalus HTTP server bound to loopback (default 127.0.0.1:4340; pass port 0 for ephemeral). */
export function createDaedalusHttpServer(options: HttpServerOptions): Promise<RunningHttpServer> {
  const host = options.host ?? "127.0.0.1";
  const requestedPort = options.port ?? 4340;
  const layer = options.layer ?? DefaultHttpLayer;

  const server = createServer((req: IncomingMessage, res: ServerResponse) => {
    const method = req.method ?? "GET";
    const rawUrl = req.url ?? "/";
    Effect.runPromise(Effect.provide(handleHttpRequest(method, rawUrl, options), layer))
      .then((payload) => writeJsonResponse(res, payload))
      .catch((err) => {
        writeJsonResponse(res, {
          status: 500,
          body: { error: "InternalError", message: err instanceof Error ? err.message : String(err) },
        });
      });
  });

  return new Promise<RunningHttpServer>((resolveStarted, rejectStarted) => {
    server.once("error", rejectStarted);
    server.listen(requestedPort, host, () => {
      server.off("error", rejectStarted);
      const addr = server.address() as AddressInfo;
      const port = addr.port;
      resolveStarted({
        server,
        host,
        port,
        url: `http://${host}:${port}`,
        close: () =>
          new Promise<void>((resolveClosed, rejectClosed) => {
            server.close((err) => (err ? rejectClosed(err) : resolveClosed()));
          }),
      });
    });
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const portIdx = process.argv.indexOf("--port");
  const port = portIdx >= 0 && process.argv[portIdx + 1] ? Number(process.argv[portIdx + 1]) : 4340;
  createDaedalusHttpServer({ defaultRoot: resolve(process.cwd()), port }).then((running) => {
    console.log(`Daedalus HTTP driving port listening on ${running.url} (read-only)`);
  });
}
