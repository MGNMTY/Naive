// Daedalus capability table for the Build #1 walking skeleton (driving-ports/README.md, EE-423, EE-477).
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

export const BaselineLowerInput = Schema.Struct({
  root: Schema.String,
  checkId: Schema.String,
});

export const BaselineLowerOutput = Schema.Struct({
  lowered: Schema.Boolean,
});

/** Canonical Build #1 capability table. */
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
