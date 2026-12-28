// Pure driving-port renderers and invariant validator (driving-ports/README.md, PortContract.tla).
// WriteNeverOverTheWire holds by absence: MCP and HTTP renderers drop every person or writing capability.
import type { Capability } from "./capabilities.ts";

export type CliCommandSpec = {
  readonly id: string;
  readonly command: string;
  readonly actor: Capability["actor"];
  readonly writes: boolean;
  readonly summary: string;
};

export type JsonSchemaObject = {
  readonly type: "object";
  readonly properties: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly required?: readonly string[];
  readonly additionalProperties: false;
};

export type McpToolSpec = {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly inputSchema: JsonSchemaObject;
};

export type HttpRouteSpec = {
  readonly id: string;
  readonly method: "GET";
  readonly path: string;
  readonly summary: string;
};

export type OpenApiOperation = {
  readonly operationId: string;
  readonly summary: string;
  readonly responses: Readonly<Record<string, { readonly description: string }>>;
};

export type OpenApiDocument = {
  readonly openapi: "3.1.0";
  readonly info: {
    readonly title: string;
    readonly version: string;
    readonly description: string;
  };
  readonly paths: Readonly<Record<string, Readonly<Record<string, OpenApiOperation>>>>;
};

export type ContractFinding = {
  readonly rule: "OnlyPersonWrites" | "UniqueId" | "NonEmptySummary" | "WriteNeverOverTheWire";
  readonly capabilityId: string;
  readonly detail: string;
};

const MCP_INPUT_SCHEMAS: Readonly<Record<string, JsonSchemaObject>> = {
  "pin.read": {
    type: "object",
    properties: {
      root: { type: "string", description: "Repository root directory (defaults to server cwd)." },
    },
    additionalProperties: false,
  },
  "rules.list": {
    type: "object",
    properties: {
      lands: { type: "string", enum: ["advisory", "registered", "required"] },
      subject: { type: "string", enum: ["tree", "binding", "kit", "product", "business"] },
      severity: { type: "string", enum: ["error", "advisory"] },
    },
    additionalProperties: false,
  },
  "check.run": {
    type: "object",
    properties: {
      id: { type: "string", description: "Permanent RuleId or unambiguous local alias." },
      root: { type: "string", description: "Repository root directory (defaults to server cwd)." },
      base: { type: "string", description: "The commit to compare from, for the rules that compare two commits. Given together with head." },
      head: { type: "string", description: "The commit to compare to. Given together with base." },
    },
    required: ["id"],
    additionalProperties: false,
  },
  "check.all": {
    type: "object",
    properties: {
      root: { type: "string", description: "Repository root directory (defaults to server cwd)." },
      base: { type: "string", description: "The commit to compare from, for the rules that compare two commits. Given together with head." },
      head: { type: "string", description: "The commit to compare to. Given together with base." },
    },
    additionalProperties: false,
  },
  "check.config-manifest": {
    type: "object",
    properties: {
      root: { type: "string", description: "Repository root directory (defaults to server cwd)." },
    },
    additionalProperties: false,
  },
  "worktree.inspect": {
    type: "object",
    properties: {
      root: { type: "string", description: "Repository root directory (defaults to server cwd)." },
      ref: { type: "string", description: "Optional git ref or commit to inspect in a detached worktree." },
    },
    additionalProperties: false,
  },
  "graph.query": {
    type: "object",
    properties: {
      kind: {
        type: "string",
        enum: ["nodes", "edges", "neighbors", "dependencies", "dependents", "cycles", "realizers", "decision-checks"],
      },
      root: { type: "string", description: "Repository root directory (defaults to server cwd)." },
      ref: { type: "string", description: "Optional git ref or commit to query in a detached worktree." },
      node: { type: "string", description: "Node id for neighbors, dependencies, or dependents queries." },
      view: { type: "string", description: "View id (e.g. D11) for realizers queries." },
      decision: { type: "string", description: "Decision id (e.g. EE-392) for decision-checks queries." },
      nodeKind: { type: "string", enum: ["daedalus:view", "daedalus:module"] },
      edgeKind: { type: "string", enum: ["contains", "realizes", "all"] },
      state: { type: "string", enum: ["orphan", "misplaced", "scaffolded", "built"] },
    },
    required: ["kind"],
    additionalProperties: false,
  },
};

const DEFAULT_INPUT_SCHEMA: JsonSchemaObject = {
  type: "object",
  properties: {},
  additionalProperties: false,
};

/** Validates port-contract invariants on any capability table copy with no filesystem access. Pure. */
export function validateTable(table: readonly Capability[]): ContractFinding[] {
  const findings: ContractFinding[] = [];
  const seen = new Set<string>();
  for (const cap of table) {
    if (seen.has(cap.id)) {
      findings.push({
        rule: "UniqueId",
        capabilityId: cap.id,
        detail: `duplicate capability id: ${cap.id}`,
      });
    }
    seen.add(cap.id);
    if (!cap.summary.trim()) {
      findings.push({
        rule: "NonEmptySummary",
        capabilityId: cap.id,
        detail: `capability ${cap.id} has an empty summary`,
      });
    }
    if (cap.writes && cap.actor !== "person") {
      findings.push({
        rule: "OnlyPersonWrites",
        capabilityId: cap.id,
        detail: `writing capability ${cap.id} must declare actor "person", got "${cap.actor}"`,
      });
    }
  }
  return findings;
}

/** Renders CLI commands for every capability (both agent reads and person-only local writes). Pure. */
export function renderCliCommands(table: readonly Capability[]): CliCommandSpec[] {
  return table.map((cap) => ({
    id: cap.id,
    command: `daedalus ${cap.id.replace(/\./g, " ")}`,
    actor: cap.actor,
    writes: cap.writes,
    summary: cap.summary,
  }));
}

/** Renders MCP tools, dropping every person or writing capability so WriteNeverOverTheWire holds by absence. Pure. */
export function renderMcpTools(table: readonly Capability[]): McpToolSpec[] {
  return table
    .filter((cap) => cap.actor !== "person" && !cap.writes)
    .map((cap) => ({
      id: cap.id,
      name: `daedalus_${cap.id.replace(/[.-]/g, "_")}`,
      summary: cap.summary,
      inputSchema: MCP_INPUT_SCHEMAS[cap.id] ?? DEFAULT_INPUT_SCHEMA,
    }));
}

/** Renders read-only HTTP GET routes, dropping every person or writing capability by absence. Pure. */
export function renderHttpRoutes(table: readonly Capability[]): HttpRouteSpec[] {
  return table
    .filter((cap) => cap.actor !== "person" && !cap.writes)
    .map((cap) => ({
      id: cap.id,
      method: "GET" as const,
      path: `/v1/${cap.id.replace(/\./g, "/")}`,
      summary: cap.summary,
    }));
}

/** Renders the OpenAPI 3.1.0 contract document following SysML v2 API precedent with GET-only paths. Pure. */
export function renderOpenApiDocument(table: readonly Capability[], version = "0.3.0"): OpenApiDocument {
  const paths: Record<string, Record<string, OpenApiOperation>> = {
    "/v1/health": {
      get: {
        operationId: "health",
        summary: "Read-only liveness check for the local Daedalus HTTP driving port.",
        responses: { "200": { description: "Service is healthy." } },
      },
    },
    "/v1/info": {
      get: {
        operationId: "info",
        summary: "Service metadata and read-only capability routes rendered from the capability table.",
        responses: { "200": { description: "Service information and routes." } },
      },
    },
    "/v1/contract": {
      get: {
        operationId: "contract",
        summary: "OpenAPI 3.1.0 contract document generated directly from the capability table.",
        responses: { "200": { description: "OpenAPI 3.1.0 JSON document." } },
      },
    },
  };

  for (const route of renderHttpRoutes(table)) {
    paths[route.path] = {
      get: {
        operationId: route.id,
        summary: route.summary,
        responses: {
          "200": { description: "Capability read succeeded." },
          "400": { description: "Invalid query parameters." },
          "404": { description: "Resource or rule not found." },
          "500": { description: "Capability could not run." },
        },
      },
    };
  }

  return {
    openapi: "3.1.0",
    info: {
      title: "Daedalus Local HTTP Driving Port",
      version,
      description:
        "Read-only local HTTP API following SysML v2 API precedent. WriteNeverOverTheWire holds structurally: only GET operations exist.",
    },
    paths,
  };
}

/** Verifies an OpenAPI document contains zero mutating HTTP methods (WriteNeverOverTheWire). Pure. */
export function validateOpenApiNoWrites(doc: OpenApiDocument): ContractFinding[] {
  const findings: ContractFinding[] = [];
  for (const [path, ops] of Object.entries(doc.paths)) {
    for (const method of Object.keys(ops)) {
      if (method.toLowerCase() !== "get") {
        findings.push({
          rule: "WriteNeverOverTheWire",
          capabilityId: path,
          detail: `HTTP path ${path} exposes non-GET method "${method}"`,
        });
      }
    }
  }
  return findings;
}
