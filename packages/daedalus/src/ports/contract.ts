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

export type McpToolSpec = {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
};

export type HttpRouteSpec = {
  readonly id: string;
  readonly method: "GET";
  readonly path: string;
  readonly summary: string;
};

export type ContractFinding = {
  readonly rule: "OnlyPersonWrites" | "UniqueId" | "NonEmptySummary";
  readonly capabilityId: string;
  readonly detail: string;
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
