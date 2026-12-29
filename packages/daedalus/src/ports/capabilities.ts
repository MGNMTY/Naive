// Daedalus capability table (driving-ports/README.md, EE-392, EE-423, EE-477).
// One table entry per capability; no port adds a capability that is not declared here.
import { Schema } from "effect";

export type Actor = "agent" | "person";

export type Capability = {
  readonly id: string;
  readonly resource: string;
  readonly summary: string;
  readonly actor: Actor;
  readonly writes: boolean;
  readonly longRunning: boolean;
  readonly inputSchema: Schema.Top;
  readonly outputSchema: Schema.Top;
};

export const RootInput = Schema.Struct({
  root: Schema.String,
});

export const PinOutput = Schema.Struct({
  source: Schema.Literals(["daedalus.manifest.json", "company/daedalus.json", "none"]),
  version: Schema.NullOr(Schema.String),
  tag: Schema.NullOr(Schema.String),
});

export const ConfigManifestOutput = Schema.Struct({
  ok: Schema.Boolean,
  findingsCount: Schema.Number,
  daedalusVersion: Schema.NullOr(Schema.String),
});

export const RulesListInput = Schema.Struct({
  lands: Schema.optional(Schema.Literals(["advisory", "registered", "required"])),
  subject: Schema.optional(Schema.Literals(["tree", "binding", "kit", "product", "business"])),
  severity: Schema.optional(Schema.Literals(["error", "advisory"])),
});

export const RulesListOutput = Schema.Struct({
  count: Schema.Number,
  ids: Schema.Array(Schema.String),
});

/** The two commits to compare, given together or not at all (EE-758). */
const commits = { base: Schema.optional(Schema.String), head: Schema.optional(Schema.String) };

export const RuleCheckInput = Schema.Struct({
  root: Schema.String,
  id: Schema.String,
  ...commits,
});

export const CheckAllInput = Schema.Struct({
  root: Schema.String,
  ...commits,
});

export const RuleCheckOutput = Schema.Struct({
  id: Schema.String,
  ok: Schema.Boolean,
  severity: Schema.Literals(["error", "advisory"]),
  exitCode: Schema.Number,
  findingsCount: Schema.Number,
  baseline: Schema.NullOr(Schema.String),
  summary: Schema.String,
});

/** A SARIF 2.1.0 log. Its shape is held by OASIS's schema in the rules' tests, not restated here. */
export const SarifLogOutput = Schema.Struct({
  version: Schema.Literal("2.1.0"),
  runs: Schema.Array(Schema.Unknown),
});

export const WorktreeInspectInput = Schema.Struct({
  root: Schema.String,
  ref: Schema.optional(Schema.String),
});

export const WorktreeInspectOutput = Schema.Struct({
  head: Schema.String,
  trackedCount: Schema.Number,
  pin: PinOutput,
  manifestOk: Schema.Boolean,
  findingsCount: Schema.Number,
});

export const GraphQueryInput = Schema.Struct({
  root: Schema.String,
  kind: Schema.Literals([
    "nodes",
    "edges",
    "neighbors",
    "dependencies",
    "dependents",
    "cycles",
    "realizers",
    "decision-checks",
  ]),
  ref: Schema.optional(Schema.String),
  node: Schema.optional(Schema.String),
  view: Schema.optional(Schema.String),
  decision: Schema.optional(Schema.String),
  nodeKind: Schema.optional(Schema.Literals(["daedalus:view", "daedalus:module"])),
  edgeKind: Schema.optional(Schema.Literals(["contains", "realizes", "all"])),
  state: Schema.optional(Schema.Literals(["orphan", "misplaced", "scaffolded", "built"])),
});

export const GraphQueryOutput = Schema.Struct({
  kind: Schema.String,
});

export const BaselineLowerInput = Schema.Struct({
  root: Schema.String,
  checkId: Schema.String,
});

export const BaselineLowerOutput = Schema.Struct({
  lowered: Schema.Boolean,
});

/** Canonical Daedalus capability table. */
export const CAPABILITIES: readonly Capability[] = [
  {
    id: "pin.read",
    resource: "pin",
    summary: "Resolve the canonical Daedalus release pin from daedalus.manifest.json with company/daedalus.json fallback.",
    actor: "agent",
    writes: false,
    longRunning: false,
    inputSchema: RootInput,
    outputSchema: PinOutput,
  },
  {
    id: "rules.list",
    resource: "rules",
    summary: "List all rules in the unified Daedalus Rule Registry with optional lands, subject, or severity filters.",
    actor: "agent",
    writes: false,
    longRunning: false,
    inputSchema: RulesListInput,
    outputSchema: RulesListOutput,
  },
  {
    id: "check.run",
    resource: "check",
    summary: "Dispatch any registered Daedalus check by permanent RuleId or unambiguous local alias.",
    actor: "agent",
    writes: false,
    longRunning: false,
    inputSchema: RuleCheckInput,
    outputSchema: RuleCheckOutput,
  },
  {
    id: "check.config-manifest",
    resource: "check",
    summary: "Validate daedalus.manifest.json, allowed top-level folders, and package metadata.",
    actor: "agent",
    writes: false,
    longRunning: false,
    inputSchema: RootInput,
    outputSchema: ConfigManifestOutput,
  },
  {
    id: "check.all",
    resource: "check",
    summary: "Run every rule in force, in the registry's order, and give the SARIF 2.1.0 log of the run. A rule that cannot run is written into the log as such.",
    actor: "agent",
    writes: false,
    longRunning: true,
    inputSchema: CheckAllInput,
    outputSchema: SarifLogOutput,
  },
  {
    id: "worktree.inspect",
    resource: "worktree",
    summary: "Inspect a repository commit or detached git worktree for HEAD, tracked files, pin, and manifest validity.",
    actor: "agent",
    writes: false,
    longRunning: false,
    inputSchema: WorktreeInspectInput,
    outputSchema: WorktreeInspectOutput,
  },
  {
    id: "graph.query",
    resource: "query",
    summary: "Query the Daedalus architecture graph (nodes, edges, neighbors, dependencies, dependents, cycles, realizers, decision-checks).",
    actor: "agent",
    writes: false,
    longRunning: false,
    inputSchema: GraphQueryInput,
    outputSchema: GraphQueryOutput,
  },
  {
    id: "baseline.lower",
    resource: "baseline",
    summary: "Lower a shrink-only baseline list on the local CLI (person-only write, never exposed over wire bindings).",
    actor: "person",
    writes: true,
    longRunning: false,
    inputSchema: BaselineLowerInput,
    outputSchema: BaselineLowerOutput,
  },
];
