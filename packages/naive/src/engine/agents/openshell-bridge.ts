// The OpenShell bridge (modelled in docs/master/D4-durability-cluster-and-workers/models/hosted-worker/).
// The bridge is the only new component. It reads a worker's status changes from provenance, maps each one
// with sandboxActions, and drives the agent host hook. OpenShell is one implementation of that hook.
// Naive names no vendor in the hook.
//
//   sandboxActions(before, after)     the action the worker kind's table implies, or null
//   syncSandboxes(dir, opts)          apply every pending action once; --dry-run writes nothing
//   sandboxOf(dir, id)                the sandbox id and generation recorded for one worker
//   openShellAgent(run)              the hook that calls the openshell CLI through `run`
//
// The sandbox id and its generation are lines in .naive/sandboxes.jsonl. They are never fields of the
// worker record. A rerun applies a provenance line once, because the log names that line.
// One sync runs at a time (.naive/sandboxes.lock), and a sandbox's id is logged before its policy is applied, so a
// sync that is killed in between leaves a sandbox the next one finds in the log and deletes.
// Create runs policyFor first. A worker wider than its role is refused and no command runs.
// When openshell-prover is on PATH, create runs `openshell-prover check <policy> --boundary <boundary>`
// before the hook. A refusal creates nothing.
// A running sandbox's policy is worked out again on every sync, and given to it when it changed: a connection a person
// revoked is cut off, and one they connected is reached. What a sandbox was given is on its log lines, so a rerun does
// nothing. When the new policy cannot be given and the old one names a tool the worker may no longer reach, the
// sandbox is deleted, and the next sync that can makes a new one.
// The naive-api provider's credential is the worker token a person already issued. This module never
// issues one. Ending a worker revokes its tokens on the worker command, which is workers.ts, and a suspended worker's
// tokens do not answer until it resumes (worker-tokens.ts).
// Hosted, with no agent hook registered, sync refuses with missingHook. A laptop uses openShellAgent,
// and NAIVE_AGENT_CMD is left as it is.
//
// Proposals are decisions (step 4). syncProposals reads `openshell rule get <sandbox> --status pending`
// and files one open decision per rule through propose, drafted by the framework. A person decides.
// Allow runs `openshell rule approve` and appends the rule to .naive/sandbox-rules.jsonl for that worker.
// Deny runs `openshell rule reject --reason` with the person's reason. The worker record is not written,
// so writes never change. A sandbox whose OpenShell approves rules by itself is not started.
// The prover's verdict is the decision's evidence, or "not checked" when openshell-prover is not installed.
//
// A created sandbox's policy names the connected connections the worker's functions own as its tools (EE-310): its
// own function for a function agent, its whole portfolio for a lead (toolFunctionsOf in reach.ts). With `mcp`, the
// policy also names Naive's MCP server, a `naive api` on its own port, as the naive-mcp rule. The boundary the
// proposals path builds for the prover is the same boundary create proves against, tools and naive-mcp included,
// so a proposal is checked against the whole of what the role may reach.
// A pending rule may be an MCP rule (openshell-proposals.ts): it carries its protocol, method and tool, and its
// decision, its class and its candidate policy name the tool.
//
// Not built: finding a sandbox whose sync was killed while `sandbox create` was still running, because its id was never
// printed. The commands here have run only against a stand-in, never a real OpenShell.
// Not built: a workspace sandbox, because a worker belongs to one business and no workspace-level worker exists.

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect, Option, Schedule } from "effect";
import { blobHash, readBlobEffect } from "../../core/blobs.ts";
import { NotFound, Refused } from "../../core/effect/errors.ts";
import type { NaiveError } from "../../core/effect/errors.ts";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { entriesEffect, lockFile } from "../../core/provenance.ts";
import type { Entry } from "../../core/provenance.ts";
import { type AgentCreateResult, type AgentDone, type AgentSandboxHook, type AgentSandboxSpec, type CommandResult, HostedRefusal, hostHook, isHosted, missingHook, sandboxHook } from "../../core/runtime.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { nowIso } from "../../platform/clock.ts";
import { decisionFile, propose } from "../decisions.ts";
import { toolingOf } from "../permissions.ts";
import { policyFor, policyYaml } from "../runtime-policy.ts";
import type { Provider } from "../runtime-policy.ts";
import { providerProfiles, type ProfileConnection } from "../runtime-providers.ts";
import { isConnected } from "../kinds/connection.ts";
import { WORKERS, roleReach, toolFunctionsOf } from "./reach.ts";
import { STATUSES, eventBetween, worker } from "../kinds/worker.ts";
import type { Phase, WorkerStatus } from "../kinds/worker.ts";
import { applyChoice, automaticApprovalOn, candidateYaml, connectionFrom, decisionIdFor, parsePending, proposalClass, proposalNote, proverEvidence, ruleFromNote } from "./openshell-proposals.ts";
import type { ConnectionForClass, PendingRule } from "./openshell-proposals.ts";

/** Where a venture records sandbox ids. Not a record, and not a field of the worker. */
export const SANDBOX_LOG = ".naive/sandboxes.jsonl";

/** Where a venture records an approved or denied network rule, by worker. Not a field of the worker. */
export const RULES_LOG = ".naive/sandbox-rules.jsonl";

/**
 * `create` in two halves, which a host offers beside it when it can: `make` starts the sandbox and answers its id at
 * once, and `ready` gives it its policy and providers. The bridge logs the id between them, so a sandbox whose maker is
 * killed before `ready` is done is known and deleted. With `create` alone it cannot be.
 */
export type StagedSandboxHook = AgentSandboxHook & {
  make?(_spec: AgentSandboxSpec): AgentCreateResult | Promise<AgentCreateResult>;
  ready?(_sandboxId: string, _spec: AgentSandboxSpec): AgentDone | Promise<AgentDone>;
  /** Gives a running sandbox the spec's policy in place of the one it has. A host without it gets a new sandbox instead. */
  policy?(_sandboxId: string, _spec: AgentSandboxSpec): AgentDone | Promise<AgentDone>;
};

/** `policy` is a running sandbox given a new policy. No status change asks for it: the business around the worker changed. */
export type SandboxAction = "create" | "stop" | "delete" | "policy";
export type SandboxState = "none" | "running" | "stopped" | "deleted";

export type SandboxView = {
  readonly worker: string;
  readonly sandbox_id: string | null;
  readonly generation: number;
  readonly state: SandboxState;
};

/** What a sandbox was given: the hash of its policy, empty while a new one is on its way, and the connections it may reach. */
type Held = { readonly policy: string; readonly tools: readonly string[] };

export type SandboxLogLine = Partial<Held> & {
  readonly at: string;
  readonly worker: string;
  readonly action: SandboxAction;
  readonly sandbox_id: string | null;
  readonly generation: number;
  readonly from: string;
  readonly to: string;
  /** The provenance line this action applied, so a rerun skips it. */
  readonly provenance: string;
};

export type CommandRunner = (args: readonly string[], input?: string) => CommandResult | Promise<CommandResult>;

export type SyncOptions = {
  readonly api: { readonly host: string; readonly port: number };
  readonly model?: { readonly host: string; readonly port: number };
  /** Naive's MCP server over Streamable HTTP, a `naive api` on its own port: the naive-mcp rule. */
  readonly mcp?: { readonly host: string; readonly port: number };
  readonly dryRun?: boolean;
  /** The openshell CLI. Tests pass a stand-in. The laptop default spawns `openshell`. */
  readonly run?: CommandRunner;
  /** The prover. Tests pass a stand-in. The default runs openshell-prover when it is on PATH, and skips it when it is not. */
  readonly prover?: CommandRunner;
};

export type SyncItem = {
  readonly worker: string;
  readonly action: SandboxAction;
  readonly sandbox_id: string | null;
  readonly generation: number;
  readonly from: string;
  readonly to: string;
};

export type SyncReport = {
  readonly ok: boolean;
  readonly dry_run: boolean;
  readonly applied: readonly SyncItem[];
  readonly pending: readonly SyncItem[];
  readonly errors: readonly { readonly worker: string; readonly error: string }[];
};

const ACTIONS: readonly SandboxAction[] = ["create", "stop", "delete", "policy"];

/** States a grants-reach event moves a worker into. Create is that arrival. Read from the table. */
const REACHED: ReadonlySet<Phase> = new Set(worker.moves.flatMap((move) => {
  if (worker.events[move.on].refuse_rule !== "grants-reach" || move.to === "same") return [];
  return [move.to];
}));

/**
 * The sandbox action for one status change, read from the worker kind's table.
 * Arriving through a grants-reach event creates. Leaving that state for another open state stops.
 * Arriving at an absorbing state deletes. Anything else, including a pair the table has no row for, is nothing.
 * Whether a sandbox exists is the caller's: a delete with no sandbox id does not call the hook.
 */
export function sandboxActions(before: Phase, after: Phase): SandboxAction | null {
  if (before === after) return null;
  const event = eventBetween(before, after);
  if (!event) return null;
  if (worker.states[after].absorbing) return "delete";
  if (worker.events[event].refuse_rule === "grants-reach") return "create";
  if (REACHED.has(before) && worker.states[after].stage === "open") return "stop";
  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStatus(value: unknown): value is WorkerStatus {
  return typeof value === "string" && STATUSES.some((status) => status === value);
}

function isAction(value: unknown): value is SandboxAction {
  return typeof value === "string" && ACTIONS.some((action) => action === value);
}

function blank(id: string): SandboxView {
  return { worker: id, sandbox_id: null, generation: 0, state: "none" };
}

/** `host:port` as the sync command takes it. policyFor refuses a host that is not a hostname. */
export function parseEndpoint(raw: string): { host: string; port: number } | null {
  const colon = raw.lastIndexOf(":");
  if (colon <= 0) return null;
  const host = raw.slice(0, colon);
  const port = Number(raw.slice(colon + 1));
  if (!host || host.startsWith("-") || !Number.isInteger(port)) return null;
  return { host, port };
}

function lineKey(entry: Entry): string {
  const hash = Reflect.get(entry, "hash");
  if (typeof hash === "string" && hash.length > 0) return hash;
  const seq = Reflect.get(entry, "seq");
  if (typeof seq === "number") return `seq:${seq}:${entry.entity}`;
  return `${entry.sha256 ?? ""}:${entry.at ?? ""}:${entry.entity}`;
}

function statusOf(bytes: Buffer): WorkerStatus | null {
  let parsed: unknown;
  try { parsed = JSON.parse(bytes.toString("utf8")); } catch { return null; }
  if (!isRecord(parsed) || !isStatus(parsed.status)) return null;
  return parsed.status;
}

type Transition = {
  readonly key: string;
  readonly worker: string;
  readonly before: Phase;
  readonly after: WorkerStatus;
  readonly person: boolean;
};

function transitionsOf(entries: readonly Entry[], blob: (_sha: string) => Buffer | null): { transitions: Transition[]; missing: string[] } {
  const last = new Map<string, Phase>();
  const transitions: Transition[] = [];
  const missing: string[] = [];
  const prefix = `${WORKERS}/`;
  for (const entry of entries) {
    if (!entry.entity.startsWith(prefix) || !entry.entity.endsWith(".json")) continue;
    const id = entry.entity.slice(prefix.length, -".json".length);
    if (!entry.sha256) { missing.push(id); continue; }
    const bytes = blob(entry.sha256);
    if (!bytes) { missing.push(id); continue; }
    const status = statusOf(bytes);
    if (!status) { missing.push(id); continue; }
    const before = last.get(id) ?? "absent";
    last.set(id, status);
    if (before === status) continue;
    transitions.push({ key: lineKey(entry), worker: id, before, after: status, person: entry.agent?.kind === "person" });
  }
  return { transitions, missing };
}

function parseLine(value: unknown): SandboxLogLine | null {
  if (!isRecord(value) || typeof value.worker !== "string" || !isAction(value.action)) return null;
  if (typeof value.provenance !== "string" || typeof value.generation !== "number") return null;
  const rawId = value.sandbox_id;
  let sandboxId: string | null;
  if (typeof rawId === "string") sandboxId = rawId;
  else if (rawId === null) sandboxId = null;
  else return null;
  return {
    at: typeof value.at === "string" ? value.at : "",
    worker: value.worker,
    action: value.action,
    sandbox_id: sandboxId,
    generation: value.generation,
    from: typeof value.from === "string" ? value.from : "",
    to: typeof value.to === "string" ? value.to : "",
    provenance: value.provenance,
    ...(typeof value.policy === "string" && Array.isArray(value.tools) ? { policy: value.policy, tools: value.tools.filter((t) => typeof t === "string") } : {}),
  };
}

function fold(view: SandboxView, line: SandboxLogLine): SandboxView {
  if (line.action === "create" && line.sandbox_id) {
    return { worker: view.worker, sandbox_id: line.sandbox_id, generation: line.generation, state: "running" };
  }
  if (line.action === "stop") {
    return { worker: view.worker, sandbox_id: line.sandbox_id ?? view.sandbox_id, generation: line.generation || view.generation, state: "stopped" };
  }
  if (line.action === "delete" && line.sandbox_id) {
    return { worker: view.worker, sandbox_id: null, generation: line.generation || view.generation, state: "deleted" };
  }
  return view;
}

function viewsOf(lines: readonly SandboxLogLine[]): Map<string, SandboxView> {
  const views = new Map<string, SandboxView>();
  for (const line of lines) {
    const current = views.get(line.worker) ?? blank(line.worker);
    views.set(line.worker, fold(current, line));
  }
  return views;
}

/** Every sandbox of the worker that the log says was made and not deleted, oldest first. One, unless an older bridge left more. */
function liveOf(lines: readonly SandboxLogLine[], id: string): string[] {
  const live = new Set<string>();
  for (const line of lines) {
    if (line.worker !== id || !line.sandbox_id) continue;
    if (line.action === "delete") live.delete(line.sandbox_id);
    else live.add(line.sandbox_id);
  }
  return [...live];
}

/** What the log says a sandbox was given last, or null for one an older bridge made. */
function heldBy(lines: readonly SandboxLogLine[], sandboxId: string): Held | null {
  const last = lines.findLast((line) => line.sandbox_id === sandboxId && line.policy !== undefined);
  return last?.policy === undefined ? null : { policy: last.policy, tools: last.tools ?? [] };
}

/** The end of the log key of a sandbox whose create is not finished. */
const MADE = "#made";

/**
 * What a worker may do now, or why no policy says it. `open` is the connections it may reach, and `every` is those and
 * the ones it could reach if they were connected.
 */
type Asked = { readonly open: readonly string[]; readonly every: readonly string[] } & ({ readonly ok: true; readonly spec: AgentSandboxSpec; readonly held: Held } | { readonly ok: false; readonly error: string });

type WorkerFile = { readonly id: string; readonly status: WorkerStatus; readonly role: string; readonly writes: readonly string[] };

function parseWorker(value: unknown): WorkerFile | null {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.role !== "string" || !isStatus(value.status)) return null;
  if (!Array.isArray(value.writes) || value.writes.some((glob) => typeof glob !== "string")) return null;
  const writes: string[] = [];
  for (const glob of value.writes) if (typeof glob === "string") writes.push(glob);
  return { id: value.id, status: value.status, role: value.role, writes };
}

/** One direct write. Temp policy files for the prover and the openshell CLI. */
function writeTemp(path: string, text: string): void {
  writeFileSync(path, text);
}

function commandError(result: CommandResult, what: string): string | null {
  if (result.status === 0 && !result.error) return null;
  const detail = (result.stderr || result.stdout || (result.error ? result.error.message : "")).trim();
  return detail ? `${what}: ${detail}` : what;
}

function spawnOpenShell(args: readonly string[], input?: string): CommandResult {
  const result = spawnSync("openshell", [...args], { input, encoding: "utf8", maxBuffer: 1 << 22 });
  return { status: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "", ...(result.error ? { error: result.error } : {}) };
}

function enoent(error: Error | undefined): boolean {
  return !!error && "code" in error && error.code === "ENOENT";
}

/** null when the policy is inside the boundary or the prover is not installed. A string when it is refused. */
async function prove(policy: string, boundary: string, injected: CommandRunner | undefined): Promise<string | null> {
  const dir = mkdtempSync(join(tmpdir(), "naive-sandbox-policy-"));
  const policyPath = join(dir, "policy.yaml");
  const boundaryPath = join(dir, "boundary.yaml");
  try {
    writeTemp(policyPath, policy);
    writeTemp(boundaryPath, boundary);
    let result: CommandResult | "skip";
    if (injected) result = await injected(["check", policyPath, "--boundary", boundaryPath]);
    else {
      const probe = spawnSync("openshell-prover", ["check", "--help"], { encoding: "utf8" });
      if (enoent(probe.error)) result = "skip";
      else {
        const ran = spawnSync("openshell-prover", ["check", policyPath, "--boundary", boundaryPath], { encoding: "utf8" });
        result = { status: ran.status, stdout: ran.stdout ?? "", stderr: ran.stderr ?? "", ...(ran.error ? { error: ran.error } : {}) };
      }
    }
    if (result === "skip") return null;
    return commandError(result, "openshell-prover check --boundary refused the policy");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** True only when the CLI says this OpenShell approves rules with no person. A missing CLI is off. */
async function approvalIsAutomatic(run: CommandRunner): Promise<boolean> {
  try {
    const result = await run(["config", "get", "automatic-approval"]);
    if (enoent(result.error) || result.status !== 0) return false;
    return automaticApprovalOn(result.stdout);
  } catch {
    return false;
  }
}

/** The prover's words, or "not checked" when it is not installed or there is no boundary. */
async function verdictFor(rule: PendingRule, boundary: string | null, injected: CommandRunner | undefined): Promise<string> {
  if (!boundary) return proverEvidence(null);
  const dir = mkdtempSync(join(tmpdir(), "naive-sandbox-proposal-"));
  const policyPath = join(dir, "candidate.yaml");
  const boundaryPath = join(dir, "boundary.yaml");
  try {
    writeTemp(policyPath, candidateYaml(rule));
    writeTemp(boundaryPath, boundary);
    let result: CommandResult | "skip";
    if (injected) result = await injected(["check", policyPath, "--boundary", boundaryPath]);
    else {
      const probe = spawnSync("openshell-prover", ["check", "--help"], { encoding: "utf8" });
      if (enoent(probe.error)) result = "skip";
      else {
        const ran = spawnSync("openshell-prover", ["check", policyPath, "--boundary", boundaryPath], { encoding: "utf8" });
        result = { status: ran.status, stdout: ran.stdout ?? "", stderr: ran.stderr ?? "", ...(ran.error ? { error: ran.error } : {}) };
      }
    }
    if (result === "skip" || enoent(result.error)) return proverEvidence(null);
    const text = result.status === 0 ? (result.stdout || "within the boundary") : (result.stderr || result.stdout || "refused");
    return proverEvidence(text);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** How a host says that a sandbox it is asked to delete does not exist. Unproven against a real OpenShell. */
const NOT_FOUND = /\bnot found\b|\bno such sandbox\b|\bdoes not exist\b/i;

/** Runs `use` with the spec's policy in a temporary file, and removes the file however `use` ends. */
async function withPolicyFile<T>(spec: AgentSandboxSpec, use: (_path: string) => Promise<T>): Promise<T> {
  const dir = mkdtempSync(join(tmpdir(), "naive-sandbox-"));
  const path = join(dir, "policy.yaml");
  try {
    writeTemp(path, spec.policy_yaml);
    return await use(path);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** What a failed half of a create is reported as, once the sandbox it left was deleted, or could not be. */
const halfMade = (why: string, id: string, kept: string | null): string => (kept ? `${why}; and openshell sandbox delete ${id} failed too, so it is still there: ${kept}` : why);

/**
 * The OpenShell implementation of the agent hook. `run` is the openshell CLI.
 * make writes the policy and runs `sandbox create`; ready runs `policy apply` and `provider attach`; create is both.
 * The credential argument is the provider's name (`worker-token`), never the token.
 */
export function openShellAgent(run: CommandRunner): Required<StagedSandboxHook> {
  const step = async (what: string, args: readonly string[], excuse?: RegExp): Promise<string> => {
    const result = await run(args);
    const failed = commandError(result, `openshell ${what} failed`);
    if (failed && !excuse?.test(failed)) throw new Error(failed);
    return result.stdout;
  };
  const agent: Required<StagedSandboxHook> = {
    make: (spec) => withPolicyFile(spec, (path) => step("sandbox create", ["sandbox", "create", "--worker", spec.worker, "--generation", String(spec.generation), "--policy", path])
      .then((out) => ({ sandbox_id: out.trim().split(/\s+/)[0] ?? "" }))),
    ready: (id, spec) => withPolicyFile(spec, async (path) => {
      await step("policy apply", ["policy", "apply", id, "--policy", path]);
      for (const provider of spec.providers) await step(`provider attach ${provider.name}`, ["provider", "attach", id, "--name", provider.name, "--credential", provider.credential]);
      return { ok: true };
    }),
    policy: (id, spec) => withPolicyFile(spec, (path) => step("policy apply", ["policy", "apply", id, "--policy", path]).then(() => ({ ok: true }))),
    async create(spec) {
      const made = await agent.make(spec);
      if (!made.sandbox_id) return made;
      const { error } = await callHook(() => agent.ready(made.sandbox_id, spec));
      if (!error) return made;
      // The sandbox exists and only this call knows it, so it is deleted before the failure is reported.
      throw new Error(halfMade(error, made.sandbox_id, (await callHook(() => agent.delete(made.sandbox_id))).error));
    },
    stop: (id) => step("sandbox stop", ["sandbox", "stop", id]).then(() => ({ ok: true })),
    // A delete whose process was killed before it was logged is asked for again, and then there is nothing to delete.
    delete: (id) => step("sandbox delete", ["sandbox", "delete", id], NOT_FOUND).then(() => ({ ok: true })),
  };
  return agent;
}

function providerNames(providers: readonly Provider[]): { name: string; credential: string }[] {
  return providers.map((provider) => ({ name: provider.name, credential: provider.credential }));
}

/** One call to the hook: its answer, or the error it threw. */
async function callHook<T>(call: () => T | Promise<T>): Promise<{ value: T | null; error: string | null }> {
  try {
    return { value: await call(), error: null };
  } catch (error) {
    return { value: null, error: error instanceof Error ? error.message : String(error) };
  }
}

export type RuleLogLine = {
  readonly at: string;
  readonly worker: string;
  readonly sandbox_id: string | null;
  readonly decision: string;
  readonly hash: string;
  readonly host: string;
  readonly action: string;
  readonly rule: string;
  readonly answer: "allow" | "deny";
  readonly by: string;
  readonly reason: string;
};

/** The one append. Sandbox lines and rule lines share it, so the direct-write count stays one append. */
const appendLog = Effect.fnUntraced(function* (path: string, line: SandboxLogLine | RuleLogLine) {
  const fs = yield* VentureFs;
  yield* fs.append(path, JSON.stringify(line) + "\n");
});

function item(transition: Transition, action: SandboxAction, sandboxId: string | null, generation: number): SyncItem {
  return { worker: transition.worker, action, sandbox_id: sandboxId, generation, from: transition.before, to: transition.after };
}

/** The business's connections as providerProfiles reads them (EE-310). A file that does not parse is left out,
 *  the way the proposals path leaves one out: check-connections.ts is where a broken connection is reported. Any other
 *  failure to read one fails the program. harness-sandbox.ts reads them through this too. */
export const profileConnections = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<ProfileConnection[], NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const folder = ventureFile(dir, "it/connections");
  if (!(yield* fs.exists(folder))) return [];
  const out: ProfileConnection[] = [];
  for (const name of (yield* fs.list(folder)).toSorted()) {
    if (!name.endsWith(".json")) continue;
    const parsed = yield* readJson(ventureFile(dir, `it/connections/${name}`)).pipe(Effect.catchTag("ParseError", () => Effect.succeed(null)));
    if (parsed && typeof parsed === "object") out.push(parsed as ProfileConnection);
  }
  return out;
});

/** One sync at a time in a business. A second one waits, every 50 ms and up to ten minutes, because a create can pull an image. */
export const SANDBOX_LOCK = ".naive/sandboxes.lock";
const UNTIL_FREE = Schedule.spaced("50 millis").pipe(Schedule.upTo({ duration: "10 minutes" }));

/**
 * Applies every sandbox action the provenance log has not yet recorded.
 * One sync runs at a time, because two that read the log before either wrote to it would make two sandboxes for one worker.
 * A sandbox's id is logged as soon as the host gives it (key `<provenance>#made`), before its policy is applied, so a
 * sync killed in between leaves a sandbox the next one deletes. A worker that has ended gets no sandbox any more: what
 * it still had to create or stop is passed over, and every sandbox the log names for it is deleted.
 * Then every running sandbox whose policy is no longer what the business allows is given the new one (settlePolicy), and
 * one whose worker is not active any more is deleted if it still reaches a closed tool (cutOff).
 * Dry-run returns the actions and writes nothing. A worker whose create is refused blocks its later actions.
 * Hosted, with no agent hook, this fails with the missingHook refusal.
 */
export const syncSandboxes = Effect.fn("syncSandboxes")(function* (dir: string, opts: SyncOptions): Effect.fn.Return<SyncReport, NaiveError | HostedRefusal, "kernel/Files"> {
  // Settled before the lock, which makes its folder: a sync that is refused, or names no business, writes nothing.
  // The sandbox half of the agent hook: a host that registered the reasoning loop alone creates no sandbox.
  const hook = isHosted() ? sandboxHook(hostHook("agent")) : openShellAgent(opts.run ?? spawnOpenShell);
  if (!hook) return yield* Effect.fail(missingHook("syncing a worker sandbox", "agent", "it creates, stops and deletes a worker sandbox"));
  if (!(yield* (yield* VentureFs).exists(ventureFile(dir, "venture.json")))) return yield* new NotFound({ what: "venture.json", path: "venture.json" });
  if (opts.dryRun) return yield* syncOnce(dir, opts, hook);
  const lock = lockFile(ventureFile(dir, SANDBOX_LOCK), 0).pipe(
    Effect.retry({ schedule: UNTIL_FREE, while: (e) => e.op === "lock" }),
    Effect.mapError((e): NaiveError => (e.op === "lock" ? new Refused({ rule: "sandbox-sync", message: "another sandbox sync of this business is still running" }) : e)));
  return yield* Effect.scoped(Effect.andThen(lock, syncOnce(dir, opts, hook)));
});

const syncOnce = Effect.fnUntraced(function* (dir: string, opts: SyncOptions, hook: StagedSandboxHook): Effect.fn.Return<SyncReport, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const venturePath = ventureFile(dir, "venture.json");
  const venture = yield* readJson(venturePath);
  if (!isRecord(venture) || typeof venture.id !== "string") return yield* new Refused({ rule: "sandbox", message: "venture.json has no id" });
  const entries = (yield* fs.exists(ventureFile(dir, "provenance.jsonl"))) ? yield* entriesEffect(dir) : [];
  const blobs = new Map<string, Buffer>();
  for (const entry of entries) {
    if (!entry.sha256 || blobs.has(entry.sha256)) continue;
    const loaded = yield* Effect.option(readBlobEffect(dir, entry.sha256));
    if (Option.isSome(loaded)) blobs.set(entry.sha256, loaded.value);
  }
  const { transitions, missing } = transitionsOf(entries, (sha) => blobs.get(sha) ?? null);
  const logPath = ventureFile(dir, SANDBOX_LOG);
  const text = (yield* fs.exists(logPath)) ? yield* fs.readText(logPath) : "";
  const lines: SandboxLogLine[] = [];
  for (const row of text.split("\n")) {
    if (!row.trim()) continue;
    let parsed: unknown;
    try { parsed = JSON.parse(row); } catch { return yield* new Refused({ rule: "sandbox", message: `${SANDBOX_LOG} has a line that is not JSON` }); }
    const line = parseLine(parsed);
    if (!line) return yield* new Refused({ rule: "sandbox", message: `${SANDBOX_LOG} has a line this bridge cannot read` });
    lines.push(line);
  }
  const appliedKeys = new Set(lines.map((line) => line.provenance));
  const views = viewsOf(lines);
  const applied: SyncItem[] = [];
  const pending: SyncItem[] = [];
  const errors: { worker: string; error: string }[] = [];
  const blocked = new Set<string>(missing);
  for (const id of missing) errors.push({ worker: id, error: `${id} has a provenance line whose record bytes are missing, so its sandbox was not changed` });
  const dry = opts.dryRun === true;
  const ended = new Set(transitions.filter((t) => worker.states[t.after].absorbing).map((t) => t.worker));
  const log = Effect.fnUntraced(function* (transition: Transition, action: SandboxAction, sandboxId: string | null, generation: number, provenance: string, held?: Held) {
    const line: SandboxLogLine = { at: nowIso(), worker: transition.worker, action, sandbox_id: sandboxId, generation, from: transition.before, to: transition.after, provenance, ...held };
    yield* appendLog(logPath, line);
    lines.push(line);
    views.set(transition.worker, fold(views.get(transition.worker) ?? blank(transition.worker), line));
  });
  // Deletes sandboxes the log names, logging each under its own key, and answers the first error.
  const remove = Effect.fnUntraced(function* (transition: Transition, ids: readonly string[], generation: number) {
    for (const id of ids) {
      const gone = yield* Effect.promise(() => callHook(() => hook.delete(id)));
      if (gone.error) return gone.error;
      yield* log(transition, "delete", id, generation, `${transition.key}#replaced`);
    }
    return null;
  });
  // Makes the sandbox, and logs its id before anything else can fail or be killed, when the host can say it that early.
  const create = Effect.fnUntraced(function* (transition: Transition, spec: AgentSandboxSpec) {
    const { make, ready } = hook;
    const made = yield* Effect.promise(() => callHook(() => (make && ready ? make.call(hook, spec) : hook.create(spec))));
    if (made.error || !made.value) return { value: null, error: made.error };
    const id = made.value.sandbox_id;
    if (!id) return { value: null, error: "create returned no sandbox id" };
    if (!make || !ready) return { value: id, error: null };
    yield* log(transition, "create", id, spec.generation, `${transition.key}${MADE}`);
    const done = yield* Effect.promise(() => callHook(() => ready.call(hook, id, spec)));
    if (!done.error) return { value: id, error: null };
    return { value: null, error: halfMade(done.error, id, yield* remove(transition, [id], spec.generation)) };
  });
  // What the worker may do now: its policy, the role's boundary, and the connections the policy names.
  const specOf = Effect.fnUntraced(function* (id: string, generation: number): Effect.fn.Return<Asked, NaiveError, "kernel/Files"> {
    const none = (error: string): Asked => ({ ok: false, error, open: [], every: [] });
    const file = ventureFile(dir, `${WORKERS}/${id}.json`);
    if (!(yield* fs.exists(file))) return none(`no worker ${id}`);
    // The file may already have moved on. The transition is the moment it became active, and writes do not change, so the policy is asked as active.
    const record = parseWorker(yield* readJson(file));
    if (!record) return none(`${id} is not a worker record`);
    const roleWrites = roleReach(record.role, dir);
    if (!roleWrites) return none(`${record.role} is not a role an agent is deployed as`);
    const functions = toolFunctionsOf(record.role, dir);
    const connections = functions.length ? yield* profileConnections(dir) : [];
    const tooling = (yield* toolingOf(dir, record.role)).connections;
    const mapped = policyFor({
      worker: { id: record.id, status: "active", role: record.role, writes: record.writes },
      roleWrites, venture: venture.id as string, api: opts.api, ...(opts.model ? { model: opts.model } : {}), ...(opts.mcp ? { mcp: opts.mcp } : {}),
      connections, functions, tooling,
    });
    const named = (from: readonly ProfileConnection[]) => [...new Set(functions.flatMap((fn) => providerProfiles(from, fn, { allowed: tooling })).map((t) => t.connection))].toSorted();
    const reach = { open: named(connections), every: named(connections.map((c) => ({ ...c, status: "connected" }))) };
    if (mapped.ok === false) return { ...reach, ok: false, error: mapped.error };
    const yaml = policyYaml(mapped.policy);
    return { ...reach, ok: true, held: { policy: blobHash(yaml), tools: reach.open },
      spec: { worker: record.id, generation, policy: mapped.policy, boundary: mapped.boundary, policy_yaml: yaml, boundary_yaml: policyYaml(mapped.boundary), providers: providerNames(mapped.providers) } };
  });
  const proved = (spec: AgentSandboxSpec) => Effect.promise(() => prove(spec.policy_yaml, spec.boundary_yaml, opts.prover));
  // Why no sandbox is started on a host that approves network rules with no person, or null.
  const unattended = Effect.fnUntraced(function* (id: string) {
    if (!opts.run && isHosted()) return null;
    const automatic = yield* Effect.promise(() => approvalIsAutomatic(opts.run ?? spawnOpenShell));
    return automatic ? `automatic approval is on, so ${id} is not started: a person decides every network rule` : null;
  });
  const apply = Effect.fnUntraced(function* (action: SandboxAction, id: string | null) {
    if (!id) return { value: null, error: null };
    const { error } = yield* Effect.promise(() => callHook<unknown>(() => (action === "stop" ? hook.stop(id) : hook.delete(id))));
    return { value: id, error };
  });
  for (const transition of transitions) {
    const action = sandboxActions(transition.before, transition.after);
    if (!action || appliedKeys.has(transition.key)) continue;
    if (action === "delete" ? missing.includes(transition.worker) : blocked.has(transition.worker) || ended.has(transition.worker)) continue;
    const view = views.get(transition.worker) ?? blank(transition.worker);
    // Nothing to delete, or nothing to stop because a revoked tool already took the sandbox.
    if (action === "delete" ? !view.sandbox_id && liveOf(lines, transition.worker).length === 0 : action === "stop" && view.state === "deleted") {
      if (!dry) yield* log(transition, action, null, view.generation, transition.key);
      appliedKeys.add(transition.key);
      continue;
    }
    if (action === "stop" && !view.sandbox_id) {
      blocked.add(transition.worker);
      errors.push({ worker: transition.worker, error: `${transition.worker} would stop a sandbox, and it has none` });
      continue;
    }
    let spec: AgentSandboxSpec | null = null, held: Held | undefined;
    let generation = view.generation;
    if (action === "create") {
      generation = view.generation + 1;
      if (!transition.person) {
        blocked.add(transition.worker);
        errors.push({ worker: transition.worker, error: `only a person activates ${transition.worker}, so no sandbox is created` });
        continue;
      }
      const asked = yield* specOf(transition.worker, generation);
      const refused = asked.ok === false ? asked.error : (yield* proved(asked.spec)) ?? (yield* unattended(transition.worker));
      if (asked.ok === false || refused) {
        blocked.add(transition.worker);
        errors.push({ worker: transition.worker, error: refused ?? "" });
        continue;
      }
      ({ spec, held } = asked);
    }
    if (dry) {
      const planned = item(transition, action, action === "create" ? null : view.sandbox_id, generation);
      pending.push(planned);
      views.set(transition.worker, fold(view, {
        at: "", worker: transition.worker, action, sandbox_id: action === "create" ? "dry-run" : view.sandbox_id,
        generation, from: transition.before, to: transition.after, provenance: transition.key,
      }));
      appliedKeys.add(transition.key);
      continue;
    }
    // Resume makes a new generation, and a create starts over when an earlier sync died after the host made the sandbox.
    // Whatever the log still names for the worker is deleted first, under its own log key, so a create that then fails
    // is still pending on the next sync and the old one is not deleted twice. An end deletes all but the last here too.
    const live = liveOf(lines, transition.worker);
    const old = action === "create" ? live : action === "delete" ? live.filter((id) => id !== view.sandbox_id) : [];
    const kept = yield* remove(transition, old, view.generation);
    if (kept) {
      blocked.add(transition.worker);
      errors.push({ worker: transition.worker, error: kept });
      continue;
    }
    const ran = spec ? yield* create(transition, spec) : yield* apply(action, view.sandbox_id);
    if (ran.error) {
      blocked.add(transition.worker);
      errors.push({ worker: transition.worker, error: ran.error });
      continue;
    }
    yield* log(transition, action, ran.value, generation, transition.key, held);
    appliedKeys.add(transition.key);
    applied.push(item(transition, action, ran.value, generation));
  }
  // A network rule a person allowed on this sandbox, whose host is no tool the business has closed, is allowed again.
  const allowAgain = Effect.fnUntraced(function* (id: string, sandboxId: string) {
    if (!opts.run && isHosted()) return null;
    const connections = yield* profileConnections(dir);
    const hosts = (open: boolean) => new Set(connections.filter((c) => isConnected(c.status) === open).flatMap((c) => (c.endpoints ?? []).map((e) => e.host)));
    const reached = hosts(true), closed = hosts(false);
    for (const rule of yield* rulesFor(dir, id)) {
      if (rule.answer !== "allow" || rule.sandbox_id !== sandboxId || (closed.has(rule.host) && !reached.has(rule.host))) continue;
      const again = yield* Effect.promise(() => runRule(opts.run ?? spawnOpenShell, ["rule", "approve", rule.hash, "--sandbox", sandboxId]));
      if (again.error) return again.error;
    }
    return null;
  });
  // The sandbox of an active worker, against what the business allows now. `since` is the create that made it.
  const settlePolicy = Effect.fnUntraced(function* (since: Transition) {
    const id = since.worker, view = views.get(id) ?? blank(id), live = view.state === "running" ? view.sandbox_id : null;
    const finished = live !== null && lines.some((line) => line.sandbox_id === live && line.action === "create" && !line.provenance.endsWith(MADE));
    const was = live === null ? null : heldBy(lines, live);
    const asked = yield* specOf(id, finished ? view.generation : view.generation + 1);
    if (asked.ok && finished && was?.policy === asked.held.policy) return;
    const change = item(since, finished && hook.policy ? "policy" : "create", finished && hook.policy ? live : null, finished && !hook.policy ? view.generation + 1 : asked.ok ? asked.spec.generation : view.generation);
    if (dry) { if (asked.ok === false) errors.push({ worker: id, error: asked.error }); else pending.push(change); return; }
    const lost = (was?.tools ?? asked.every).filter((tool) => !asked.open.includes(tool));
    let failed = asked.ok === false ? asked.error : yield* proved(asked.spec);
    if (!failed && asked.ok && finished && live !== null && hook.policy) {
      const give = hook.policy;
      // Said before it is given, with every tool of both policies and no hash: a sync killed after the host took the new
      // policy leaves a log that asks for it again, and that never says less than the sandbox may reach.
      const tools = [...new Set([...(was?.tools ?? asked.every), ...asked.held.tools])].toSorted();
      if (was?.policy !== "" || was.tools.join() !== tools.join()) yield* log(since, "policy", live, view.generation, `${since.key}#giving`, { policy: "", tools });
      failed = (yield* Effect.promise(() => callHook(() => give.call(hook, live, asked.spec)))).error;
      if (!failed) {
        const kept = yield* allowAgain(id, live);
        if (kept) { errors.push({ worker: id, error: kept }); return; }
        yield* log(since, "policy", live, view.generation, `${since.key}#policy`, asked.held);
        applied.push(change);
        return;
      }
    }
    if (failed || asked.ok === false) {
      if (live === null || !lost.length) { errors.push({ worker: id, error: failed ?? "" }); return; }
      const kept = yield* remove(since, [live], view.generation);
      errors.push({ worker: id, error: `${failed}; ${kept ? `its sandbox ${live} could not be deleted and still reaches` : `its sandbox ${live} was deleted, because it still reached`} ${lost.join(", ")}${kept ? `: ${kept}` : ""}` });
      return;
    }
    // No sandbox, an unfinished one, or a host that cannot change a policy: a new sandbox takes the old one's place.
    const held = yield* unattended(id);
    const why = held ?? (yield* remove(since, liveOf(lines, id), view.generation));
    if (why) { errors.push({ worker: id, error: why }); return; }
    const made = yield* create(since, { ...asked.spec, generation: change.generation });
    if (made.error) { errors.push({ worker: id, error: made.error }); return; }
    yield* log(since, "create", made.value, change.generation, `${since.key}#again`, asked.held);
    applied.push({ ...change, sandbox_id: made.value });
  });
  // A sandbox still running for a worker that settlePolicy does not reach, such as one whose stop failed: it is deleted
  // when it reaches a tool the business has closed, and a resume makes a new one.
  const cutOff = Effect.fnUntraced(function* (since: Transition) {
    const id = since.worker, view = views.get(id) ?? blank(id), live = view.state === "running" ? view.sandbox_id : null;
    if (live === null) return;
    const asked = yield* specOf(id, view.generation);
    const lost = (heldBy(lines, live)?.tools ?? asked.every).filter((tool) => !asked.open.includes(tool));
    if (!lost.length) return;
    const gone = item(since, "delete", live, view.generation);
    if (dry) { pending.push(gone); return; }
    const kept = yield* remove(since, [live], view.generation);
    errors.push({ worker: id, error: `its sandbox ${live} ${kept ? "could not be deleted and still reaches" : "was deleted, because it still reached"} ${lost.join(", ")}${kept ? `: ${kept}` : ""}` });
    if (!kept) applied.push(gone);
  });
  const last = new Map(transitions.map((t) => [t.worker, t]));
  for (const t of last.values()) {
    if (applied.some((a) => a.worker === t.worker) || pending.some((a) => a.worker === t.worker)) continue;
    yield* (sandboxActions(t.before, t.after) === "create" && appliedKeys.has(t.key) && !blocked.has(t.worker) ? settlePolicy(t) : cutOff(t));
  }
  return { ok: errors.length === 0, dry_run: dry, applied, pending, errors };
});

/** The sandbox recorded for one worker. A worker with no line has none. */
export const sandboxOf = Effect.fn("sandboxOf")(function* (dir: string, id: string): Effect.fn.Return<SandboxView, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const file = ventureFile(dir, `${WORKERS}/${id}.json`);
  if (!(yield* fs.exists(file))) return yield* new NotFound({ what: `worker ${id}`, path: `${WORKERS}/${id}.json` });
  const logPath = ventureFile(dir, SANDBOX_LOG);
  if (!(yield* fs.exists(logPath))) return blank(id);
  const text = yield* fs.readText(logPath);
  let view = blank(id);
  for (const row of text.split("\n")) {
    if (!row.trim()) continue;
    let parsed: unknown;
    try { parsed = JSON.parse(row); } catch { return yield* new Refused({ rule: "sandbox", message: `${SANDBOX_LOG} has a line that is not JSON` }); }
    const line = parseLine(parsed);
    if (!line) return yield* new Refused({ rule: "sandbox", message: `${SANDBOX_LOG} has a line this bridge cannot read` });
    if (line.worker === id) view = fold(view, line);
  }
  return view;
});

export type ProposalSyncOptions = {
  /** The API host the worker's boundary policy is built for. Without it the prover is not asked. */
  readonly api?: { readonly host: string; readonly port: number };
  /** Naive's MCP server the boundary names, as sync creates it. */
  readonly mcp?: { readonly host: string; readonly port: number };
  /** The openshell CLI. Tests pass a stand-in. The laptop default spawns `openshell`. */
  readonly run?: CommandRunner;
  /** The prover. Tests pass a stand-in. The default runs openshell-prover when it is on PATH. */
  readonly prover?: CommandRunner;
  /** Connections whose endpoints name a host. Omitted, the venture's it/connections are read. */
  readonly connections?: readonly ConnectionForClass[];
};

export type FiledProposal = {
  readonly worker: string;
  readonly decision: string;
  readonly class: string;
  readonly evidence: string;
};

export type AppliedProposal = {
  readonly worker: string;
  readonly decision: string;
  readonly answer: "allow" | "deny";
};

export type ProposalReport = {
  readonly ok: boolean;
  readonly filed: readonly FiledProposal[];
  readonly skipped: readonly string[];
  readonly applied: readonly AppliedProposal[];
  readonly errors: readonly { readonly worker: string; readonly error: string }[];
};

type OpenDecision = {
  readonly id: string;
  readonly status: string;
  readonly answer: string | null;
  readonly approvedBy: string | null;
  readonly note: string;
  readonly worker: string;
  readonly reasons: readonly { readonly claim: string; readonly kind: string }[];
};

function readSandboxLines(text: string): SandboxLogLine[] | string {
  const lines: SandboxLogLine[] = [];
  for (const row of text.split("\n")) {
    if (!row.trim()) continue;
    let parsed: unknown;
    try { parsed = JSON.parse(row); } catch { return `${SANDBOX_LOG} has a line that is not JSON`; }
    const line = parseLine(parsed);
    if (!line) return `${SANDBOX_LOG} has a line this bridge cannot read`;
    lines.push(line);
  }
  return lines;
}

function reasonRows(value: unknown): { claim: string; kind: string }[] {
  if (!Array.isArray(value)) return [];
  const out: { claim: string; kind: string }[] = [];
  for (const row of value) {
    if (!isRecord(row) || typeof row.claim !== "string" || typeof row.kind !== "string") continue;
    out.push({ claim: row.claim, kind: row.kind });
  }
  return out;
}

function decisionOf(value: unknown): OpenDecision | null {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.status !== "string") return null;
  const decides = isRecord(value.decides) && typeof value.decides.path === "string" ? value.decides.path : "";
  const prefix = `${WORKERS}/`;
  const worker = decides.startsWith(prefix) && decides.endsWith(".json") ? decides.slice(prefix.length, -".json".length) : "";
  const provenance = isRecord(value.provenance) ? value.provenance : {};
  const approvedBy = typeof provenance.approved_by === "string" ? provenance.approved_by : null;
  return {
    id: value.id,
    status: value.status,
    answer: typeof value.answer === "string" ? value.answer : null,
    approvedBy,
    note: typeof value.note === "string" ? value.note : "",
    worker,
    reasons: [...reasonRows(value.reasons), ...reasonRows(provenance.reasons)],
  };
}

function parseRuleLine(value: unknown): RuleLogLine | null {
  if (!isRecord(value)) return null;
  const worker = value.worker;
  const decision = value.decision;
  const hash = value.hash;
  const answer = value.answer;
  const sandbox = value.sandbox_id;
  if (typeof worker !== "string" || typeof decision !== "string" || typeof hash !== "string") return null;
  if (answer !== "allow" && answer !== "deny") return null;
  if (sandbox !== null && typeof sandbox !== "string") return null;
  const sandboxId: string | null = typeof sandbox === "string" ? sandbox : null;
  return {
    at: typeof value.at === "string" ? value.at : "",
    worker,
    sandbox_id: sandboxId,
    decision,
    hash,
    host: typeof value.host === "string" ? value.host : "",
    action: typeof value.action === "string" ? value.action : "",
    rule: typeof value.rule === "string" ? value.rule : "",
    answer,
    by: typeof value.by === "string" ? value.by : "",
    reason: typeof value.reason === "string" ? value.reason : "",
  };
}

/** The sandboxes that are running now, one per worker. */
export const runningSandboxes = Effect.fn("runningSandboxes")(function* (dir: string): Effect.fn.Return<{ worker: string; sandbox_id: string }[], NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const logPath = ventureFile(dir, SANDBOX_LOG);
  if (!(yield* fs.exists(logPath))) return [];
  const lines = readSandboxLines(yield* fs.readText(logPath));
  if (typeof lines === "string") return yield* new Refused({ rule: "sandbox", message: lines });
  const out: { worker: string; sandbox_id: string }[] = [];
  for (const [workerId, view] of viewsOf(lines)) {
    if (view.state === "running" && view.sandbox_id) out.push({ worker: workerId, sandbox_id: view.sandbox_id });
  }
  return out;
});

/** The rules recorded for one worker. Allow and deny are both kept, so a rerun does not ask again. */
export const rulesFor = Effect.fn("rulesFor")(function* (dir: string, worker: string): Effect.fn.Return<RuleLogLine[], NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const logPath = ventureFile(dir, RULES_LOG);
  if (!(yield* fs.exists(logPath))) return [];
  const out: RuleLogLine[] = [];
  for (const row of (yield* fs.readText(logPath)).split("\n")) {
    if (!row.trim()) continue;
    let parsed: unknown;
    try { parsed = JSON.parse(row); } catch { return yield* new Refused({ rule: "sandbox", message: `${RULES_LOG} has a line that is not JSON` }); }
    const line = parseRuleLine(parsed);
    if (!line) return yield* new Refused({ rule: "sandbox", message: `${RULES_LOG} has a line this bridge cannot read` });
    if (line.worker === worker) out.push(line);
  }
  return out;
});

async function runRule(run: CommandRunner, args: readonly string[]): Promise<{ error: string | null; stdout: string }> {
  try {
    const result = await run(args);
    return { error: commandError(result, `openshell ${args.slice(0, 2).join(" ")} failed`), stdout: result.stdout };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error), stdout: "" };
  }
}

/**
 * Files one open decision per pending network rule, and applies the ones a person has decided.
 * A rerun files nothing already filed, in any status, and runs approve or reject only once.
 * The worker record is not written.
 */
export const syncProposals = Effect.fn("syncProposals")(function* (dir: string, opts: ProposalSyncOptions = {}): Effect.fn.Return<ProposalReport, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const venturePath = ventureFile(dir, "venture.json");
  if (!(yield* fs.exists(venturePath))) return yield* new NotFound({ what: "venture.json", path: "venture.json" });
  const venture = yield* readJson(venturePath);
  if (!isRecord(venture) || typeof venture.id !== "string") return yield* new Refused({ rule: "sandbox", message: "venture.json has no id" });
  const run = opts.run ?? spawnOpenShell;
  const sandboxes = yield* runningSandboxes(dir);
  let connections: readonly ConnectionForClass[];
  if (opts.connections) connections = opts.connections;
  else {
    const found: ConnectionForClass[] = [];
    for (const name of yield* fs.list(ventureFile(dir, "it/connections"))) {
      if (!name.endsWith(".json")) continue;
      let parsed: unknown;
      try { parsed = JSON.parse(yield* fs.readText(ventureFile(dir, `it/connections/${name}`))); } catch { continue; }
      const connection = connectionFrom(parsed);
      if (connection) found.push(connection);
    }
    connections = found;
  }
  const filed: FiledProposal[] = [];
  const skipped: string[] = [];
  const applied: AppliedProposal[] = [];
  const errors: { worker: string; error: string }[] = [];
  const sandboxOfWorker = new Map(sandboxes.map((row) => [row.worker, row.sandbox_id]));
  for (const sandbox of sandboxes) {
    const listed = yield* Effect.promise(() => runRule(run, ["rule", "get", sandbox.sandbox_id, "--status", "pending"]));
    if (listed.error) { errors.push({ worker: sandbox.worker, error: listed.error }); continue; }
    const pending = parsePending(listed.stdout);
    if (pending.ok === false) { errors.push({ worker: sandbox.worker, error: pending.error }); continue; }
    let boundary: string | null = null;
    if (opts.api) {
      const file = ventureFile(dir, `${WORKERS}/${sandbox.worker}.json`);
      if (yield* fs.exists(file)) {
        const record = parseWorker(yield* readJson(file));
        const roleWrites = record ? roleReach(record.role, dir) : null;
        if (record && roleWrites) {
          const functions = toolFunctionsOf(record.role, dir);
          const mapped = policyFor({
            worker: { id: record.id, status: "active", role: record.role, writes: record.writes },
            roleWrites, venture: venture.id, api: opts.api, ...(opts.mcp ? { mcp: opts.mcp } : {}),
            connections: functions.length ? yield* profileConnections(dir) : [], functions,
            tooling: (yield* toolingOf(dir, record.role)).connections,
          });
          if (mapped.ok) boundary = policyYaml(mapped.boundary);
        }
      }
    }
    for (const rule of pending.rules) {
      const id = decisionIdFor(sandbox.worker, rule.hash);
      if (decisionFile(dir, id)) { skipped.push(id); continue; }
      const evidence = yield* Effect.promise(() => verdictFor(rule, boundary, opts.prover));
      const decisionClass = proposalClass({ host: rule.host, action: rule.action, path: rule.path, ...(rule.tool ? { tool: rule.tool } : {}) }, connections);
      const where = rule.protocol === "mcp"
        ? `MCP ${rule.action}${rule.tool ? ` of the tool ${rule.tool}` : ""}`
        : rule.path ? `${rule.action} ${rule.path}` : rule.action;
      const result = yield* Effect.sync(() => propose(dir, {
        id,
        question: `Allow ${sandbox.worker} to reach ${rule.host} (${where})?`,
        class: decisionClass,
        options: ["allow", "deny"],
        decides: { record: "worker", path: `${WORKERS}/${sandbox.worker}.json` },
        layer: "operations",
        note: proposalNote(evidence, rule),
        reasons: [{ claim: evidence, kind: "context" }],
      }, { framework: true, agentId: "openshell-bridge", via: "cli" }));
      if (!result.ok) { errors.push({ worker: sandbox.worker, error: result.error }); continue; }
      filed.push({ worker: sandbox.worker, decision: id, class: decisionClass, evidence });
    }
  }
  const recorded = new Set<string>();
  const rulesPath = ventureFile(dir, RULES_LOG);
  if (yield* fs.exists(rulesPath)) {
    for (const row of (yield* fs.readText(rulesPath)).split("\n")) {
      if (!row.trim()) continue;
      let parsed: unknown;
      try { parsed = JSON.parse(row); } catch { return yield* new Refused({ rule: "sandbox", message: `${RULES_LOG} has a line that is not JSON` }); }
      const line = parseRuleLine(parsed);
      if (!line) return yield* new Refused({ rule: "sandbox", message: `${RULES_LOG} has a line this bridge cannot read` });
      recorded.add(line.decision);
    }
  }
  for (const name of yield* fs.list(ventureFile(dir, "decisions"))) {
    if (!name.startsWith("sandbox-") || !name.endsWith(".decision.json")) continue;
    const decision = decisionOf(yield* readJson(ventureFile(dir, `decisions/${name}`)));
    if (!decision || !decision.worker) continue;
    const choice = applyChoice({ status: decision.status, answer: decision.answer, approvedBy: decision.approvedBy, recorded: recorded.has(decision.id), reasons: decision.reasons });
    if (choice.act === "wait" || choice.act === "skip") continue;
    const rule = ruleFromNote(decision.note);
    if (!rule) { errors.push({ worker: decision.worker, error: `${decision.id} has no rule to apply` }); continue; }
    const sandboxId = sandboxOfWorker.get(decision.worker) ?? "";
    const args = choice.act === "approve"
      ? ["rule", "approve", rule.hash, "--sandbox", sandboxId]
      : ["rule", "reject", rule.hash, "--sandbox", sandboxId, "--reason", choice.reason];
    const ran = yield* Effect.promise(() => runRule(run, args));
    if (ran.error) { errors.push({ worker: decision.worker, error: ran.error }); continue; }
    const line: RuleLogLine = {
      at: nowIso(), worker: decision.worker, sandbox_id: sandboxId || null, decision: decision.id, hash: rule.hash,
      host: rule.host, action: rule.action, rule: rule.rule, answer: choice.act === "approve" ? "allow" : "deny",
      by: decision.approvedBy ?? "", reason: choice.act === "reject" ? choice.reason : "",
    };
    yield* appendLog(rulesPath, line);
    recorded.add(decision.id);
    applied.push({ worker: decision.worker, decision: decision.id, answer: line.answer });
  }
  return { ok: errors.length === 0, filed, skipped, applied, errors };
});
