// Daedalus CLI (driving-ports/README.md, rule-registry/README.md, EE-392, EE-477, EE-478, EE-511).
//
//   node packages/daedalus/src/ports/cli.ts plan [--json]
//   node packages/daedalus/src/ports/cli.ts pin [--root <dir>] [--json]
//   node packages/daedalus/src/ports/cli.ts rules list [--subject <subject>] [--lands <lands>] [--severity <severity>] [--json]
//   node packages/daedalus/src/ports/cli.ts check <rule-id> [--root <dir>] [--base <commit> --head <commit>] [--json]
//   node packages/daedalus/src/ports/cli.ts check all [--root <dir>] [--base <commit> --head <commit>] [--text]
//   node packages/daedalus/src/ports/cli.ts init [--workflow] [--root <dir>]
//   node packages/daedalus/src/ports/cli.ts preflight | claims | state | draft <its own arguments>
//   node packages/daedalus/src/ports/cli.ts inspect [--root <dir>] [--at <ref>] [--json]
//   node packages/daedalus/src/ports/cli.ts query <kind> [arg] [--root <dir>] [--at <ref>] [--json]
//   node packages/daedalus/src/ports/cli.ts contract [--json]
//   node packages/daedalus/src/ports/cli.ts mcp [--root <dir>]
//   node packages/daedalus/src/ports/cli.ts serve [--port <port>] [--root <dir>]
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect, Layer } from "effect";
import type { Log } from "sarif";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive, runProcess } from "../../../effect-base/src/process.ts";
import { runCliEffect } from "../../../effect-base/src/run.ts";
import { rangeOf } from "../rules/dispatch.ts";
import type { ModuleState } from "../kinds.ts";
import { formatRulesHuman, formatRulesJson, RULES } from "../rules/registry.ts";
import { messageShown } from "../rules/sarif.ts";
import type { Lands, Severity, Subject } from "../rules/schema.ts";
import { CAPABILITIES } from "./capabilities.ts";
import { renderCliCommands, renderHttpRoutes, renderMcpTools, renderOpenApiDocument, validateTable } from "./contract.ts";
import { RealGitRepoPort } from "./driven.ts";
import { createDaedalusHttpServer } from "./http.ts";
import { init } from "./init.ts";
import { kitFile } from "../where.ts";
import { DaedalusKit, DaedalusKitLive } from "./kit.ts";
import { startMcpStdioServer } from "./mcp.ts";
import type { EdgeKindFilter, GraphQuery, GraphQueryResult } from "./query.ts";

const flagValue = (argv: readonly string[], flag: string): string | undefined => {
  const idx = argv.indexOf(flag);
  return idx >= 0 && idx + 1 < argv.length ? argv[idx + 1] : undefined;
};

/** A commit given on the command line. A flag with nothing after it is an empty commit, so it is refused and not read as none given (EE-758). */
const commitValue = (argv: readonly string[], flag: string): string | undefined => (argv.includes(flag) ? flagValue(argv, flag) ?? "" : undefined);

const DaedalusCliLayer = Layer.provideMerge(
  DaedalusKitLive,
  Layer.mergeAll(
    NodeFs,
    NodeProcessLive,
    Layer.provide(RealGitRepoPort, Layer.merge(NodeFs, NodeProcessLive)),
  ),
);

const parseCliQuery = (argv: readonly string[]): GraphQuery | { readonly error: string } => {
  const kind = argv[1];
  const positional = argv[2] && !argv[2].startsWith("--") ? argv[2] : undefined;
  const node = flagValue(argv, "--node") ?? positional;
  const view = flagValue(argv, "--view") ?? positional;
  const decision = flagValue(argv, "--decision") ?? positional;
  const edgeKind = flagValue(argv, "--edge-kind") as EdgeKindFilter | undefined;
  const nodeKind = flagValue(argv, "--node-kind") as "daedalus:view" | "daedalus:module" | undefined;
  const state = flagValue(argv, "--state") as ModuleState | undefined;

  switch (kind) {
    case "nodes":
      return { kind: "nodes", ...(nodeKind ? { nodeKind } : {}), ...(state ? { state } : {}) };
    case "edges": {
      const from = flagValue(argv, "--from");
      const to = flagValue(argv, "--to");
      const ek = edgeKind === "contains" || edgeKind === "realizes" ? edgeKind : undefined;
      return { kind: "edges", ...(ek ? { edgeKind: ek } : {}), ...(from ? { from } : {}), ...(to ? { to } : {}) };
    }
    case "neighbors":
      return node ? { kind: "neighbors", node } : { error: "usage: daedalus query neighbors <nodeId>" };
    case "dependencies":
      return node
        ? { kind: "dependencies", node, ...(edgeKind ? { edgeKind } : {}) }
        : { error: "usage: daedalus query dependencies <nodeId>" };
    case "dependents":
      return node
        ? { kind: "dependents", node, ...(edgeKind ? { edgeKind } : {}) }
        : { error: "usage: daedalus query dependents <nodeId>" };
    case "cycles":
      return { kind: "cycles", ...(edgeKind ? { edgeKind } : {}) };
    case "realizers":
      return view ? { kind: "realizers", view } : { error: "usage: daedalus query realizers <viewId>" };
    case "decision-checks":
      return decision
        ? { kind: "decision-checks", decision }
        : { error: "usage: daedalus query decision-checks <decisionId>" };
    default:
      return {
        error:
          "usage: daedalus query <nodes|edges|neighbors|dependencies|dependents|cycles|realizers|decision-checks> [arg] [--root <dir>] [--at <ref>] [--json]",
      };
  }
};

const formatQueryHuman = (res: GraphQueryResult): string => {
  switch (res.kind) {
    case "nodes":
      return `nodes (${res.count}):\n${res.nodes.map((n) => `  ${n.id}${n.kind === "daedalus:module" ? ` [${n.state}]` : ""}`).join("\n")}`;
    case "edges":
      return `edges (${res.count}):\n${res.edges.map((e) => `  ${e.from} --${e.kind}--> ${e.to}`).join("\n")}`;
    case "neighbors":
      return `neighbors of ${res.node} (found=${res.found}): in=${res.incoming.length}, out=${res.outgoing.length}`;
    case "dependencies":
    case "dependents":
      return `${res.kind} of ${res.node} (${res.nodes.length}):\n${res.nodes.map((n) => `  ${n.id}`).join("\n")}`;
    case "cycles":
      return `cycles (${res.count}, edgeKind=${res.edgeKind}):\n${res.cycles.map((c) => `  ${c.join(" -> ")}`).join("\n")}`;
    case "realizers":
      return `realizers of ${res.view} (${res.modules.length}):\n${res.modules.map((m) => `  ${m.id}`).join("\n")}`;
    case "decision-checks":
      return `decision-checks for ${res.decision} (${res.count}):\n${res.rules.map((r) => `  ${r.id} [${r.lands}, ${r.severity}]`).join("\n")}`;
  }
};

/** The run as a person reads it: what failed and what could not run, each with its reason, then the counts. Pure. */
export const textOf = (log: Log): string => {
  const run = log.runs[0];
  const results = run?.results ?? [], notes = (run?.invocations ?? []).flatMap((i) => i.toolExecutionNotifications ?? []);
  const kind = (k: string) => results.filter((r) => r.kind === k);
  const where = (r: (typeof results)[number]): string => { const p = r.locations?.[0]?.physicalLocation; return p?.artifactLocation?.uri === undefined ? "" : ` ${p.artifactLocation.uri}${p.region?.startLine === undefined ? "" : `:${p.region.startLine}`}`; };
  return [
    ...kind("fail").map((r) => `FAIL  ${r.ruleId}${where(r)}: ${messageShown(r.message.text ?? "")}`),
    ...notes.map((n) => `COULD NOT RUN  ${n.associatedRule?.id}: ${messageShown(n.message.text ?? "").split("\n")[0]}`),
    `${kind("pass").length} passed, ${kind("fail").length} failed, ${notes.length} could not run, ${kind("notApplicable").length} do not apply to this repository`,
  ].join("\n");
};

/** The commands that are programs of their own, started in the repository they are asked about. */
const PROGRAMS: Readonly<Record<string, string>> = {
  preflight: "packages/daedalus/scripts/preflight.ts",
  claims: "packages/daedalus/scripts/claims.ts",
  state: "packages/daedalus/scripts/essence-state.ts",
  bugs: "packages/daedalus/scripts/essence-bugs.ts",
  system: "packages/daedalus/scripts/essence-seven.ts",
  practices: "packages/daedalus/scripts/essence-practices.ts",
  draft: "packages/daedalus/src/checks/check-draft.ts",
};

export const runCli = Effect.fnUntraced(function* (argv: readonly string[]) {
  const json = argv.includes("--json");
  const rootArg = flagValue(argv, "--root");
  const root = resolve(rootArg ?? process.cwd());
  const ref = flagValue(argv, "--at");
  const cmd = argv[0];

  if (!cmd || cmd === "plan") {
    const findings = validateTable(CAPABILITIES);
    if (findings.length > 0) {
      return yield* Effect.fail(new CannotRun({ message: `capability table invalid: ${findings.map((f) => f.detail).join("; ")}` }));
    }
    const plan = {
      cli: renderCliCommands(CAPABILITIES),
      mcp: renderMcpTools(CAPABILITIES),
      http: renderHttpRoutes(CAPABILITIES),
    };
    if (json) console.log(JSON.stringify(plan, null, 2));
    else {
      console.log(`Daedalus capabilities: ${plan.cli.length} CLI, ${plan.mcp.length} MCP, ${plan.http.length} HTTP`);
      for (const c of plan.cli) console.log(`  ${c.command} [${c.actor}${c.writes ? ", writes" : ""}]`);
    }
    return 0;
  }

  const program = PROGRAMS[cmd];
  if (program !== undefined) {
    const r = yield* runProcess({ feature: `daedalus.${cmd}`, command: "node", args: [kitFile(program), ...argv.slice(1)], cwd: root, stdout: "inherit", stderr: "inherit" });
    return r.status ?? 2;
  }

  if (cmd === "init") {
    const made = yield* init(root, argv.includes("--workflow"));
    console.log(made.length === 0 ? "nothing to do: this repository is set up" : made.map((m) => `made  ${m}`).join("\n"));
    return 0;
  }

  if (cmd === "contract") {
    const doc = renderOpenApiDocument(CAPABILITIES);
    console.log(JSON.stringify(doc, null, 2));
    return 0;
  }

  if (cmd === "mcp") {
    yield* Effect.tryPromise({
      try: () => startMcpStdioServer({ defaultRoot: root }),
      catch: (cause) => new CannotRun({ message: `mcp server failed: ${cause instanceof Error ? cause.message : String(cause)}`, cause }),
    });
    return 0;
  }

  if (cmd === "serve") {
    const portArg = flagValue(argv, "--port");
    const port = portArg ? Number(portArg) : 4340;
    const host = flagValue(argv, "--host") ?? "127.0.0.1";
    const running = yield* Effect.tryPromise({
      try: () => createDaedalusHttpServer({ defaultRoot: root, port, host }),
      catch: (cause) => new CannotRun({ message: `http server failed: ${cause instanceof Error ? cause.message : String(cause)}`, cause }),
    });
    console.log(`Daedalus HTTP driving port listening on ${running.url} (read-only)`);
    yield* Effect.never;
    return 0;
  }

  const kit = yield* DaedalusKit;

  if (cmd === "pin") {
    const pin = yield* kit.readPin(root);
    if (json) console.log(JSON.stringify(pin, null, 2));
    else console.log(`pin: ${pin.version ?? "none"} (source: ${pin.source})`);
    return 0;
  }

  if (cmd === "rules" && argv[1] === "list") {
    const lands = flagValue(argv, "--lands") as Lands | undefined;
    const subject = flagValue(argv, "--subject") as Subject | undefined;
    const severity = flagValue(argv, "--severity") as Severity | undefined;
    const rules = yield* kit.listRules({
      ...(lands ? { lands } : {}),
      ...(subject ? { subject } : {}),
      ...(severity ? { severity } : {}),
    });
    console.log(json ? formatRulesJson(rules) : formatRulesHuman(rules));
    return 0;
  }

  if (cmd === "check" && argv[1] === "all") {
    const log = yield* kit.checkAll(root, yield* rangeOf(commitValue(argv, "--base"), commitValue(argv, "--head")));
    // The log is the whole answer, so nothing else is printed: it can be piped into a file. --text prints it for a person.
    console.log(argv.includes("--text") ? textOf(log) : JSON.stringify(log, null, 2));
    const mustPass = new Set(RULES.filter((r) => !r.retired && r.lands === "required").map((r) => r.id));
    const run = log.runs[0];
    const failed = (run?.results ?? []).some((r) => r.kind === "fail" && mustPass.has(r.ruleId ?? ""));
    const notRun = (run?.invocations ?? []).flatMap((i) => i.toolExecutionNotifications ?? []).some((n) => mustPass.has(n.associatedRule?.id ?? ""));
    return failed || notRun ? 1 : 0;
  }

  if (cmd === "check") {
    const ruleId = argv[1];
    if (!ruleId || ruleId.startsWith("--")) {
      return yield* Effect.fail(new CannotRun({ message: "usage: daedalus check <rule-id> [--root <dir>] [--base <commit> --head <commit>] [--json]" }));
    }
    const report = yield* kit.checkRule(root, ruleId, yield* rangeOf(commitValue(argv, "--base"), commitValue(argv, "--head")));
    if (json) console.log(JSON.stringify(report, null, 2));
    else {
      console.log(report.summary);
      if (report.output) console.log(report.output);
    }
    return report.ok ? 0 : 1;
  }

  if (cmd === "inspect") {
    const report = yield* kit.inspectWorktree(root, ref);
    if (json) console.log(JSON.stringify(report, null, 2));
    else console.log(`HEAD ${report.head} | tracked: ${report.trackedCount} | pin: ${report.pin.version ?? "none"} (${report.pin.source}) | manifest: ${report.manifestOk ? "OK" : "FAIL"}`);
    return report.manifestOk ? 0 : 1;
  }

  if (cmd === "query") {
    const parsed = parseCliQuery(argv);
    if ("error" in parsed) {
      return yield* Effect.fail(new CannotRun({ message: parsed.error }));
    }
    const result = yield* kit.queryGraph(root, parsed, ref);
    console.log(json ? JSON.stringify(result, null, 2) : formatQueryHuman(result));
    return 0;
  }

  return yield* Effect.fail(new CannotRun({ message: `unknown command: ${argv.join(" ")}` }));
});

/** Runs the command line and sets the exit code. */
export const main = (argv: readonly string[]): Promise<void> =>
  runCliEffect(DaedalusCliLayer, runCli(argv)).then((code) => {
    if (typeof code === "number" && code !== 0) process.exitCode = code;
  });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) await main(process.argv.slice(2));
