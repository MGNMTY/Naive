// Daedalus CLI (driving-ports/README.md, rule-registry/README.md, EE-392, EE-477, EE-478, EE-479).
//
//   node packages/daedalus/src/ports/cli.ts plan [--json]
//   node packages/daedalus/src/ports/cli.ts pin [--root <dir>] [--json]
//   node packages/daedalus/src/ports/cli.ts rules list [--subject <subject>] [--lands <lands>] [--severity <severity>] [--json]
//   node packages/daedalus/src/ports/cli.ts check <rule-id> [--root <dir>] [--json]
//   node packages/daedalus/src/ports/cli.ts inspect [--root <dir>] [--at <ref>] [--json]
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect, Layer } from "effect";
import { CannotRun } from "../../../effect-core/src/errors.ts";
import { NodeFs } from "../../../effect-core/src/fs.ts";
import { NodeProcessLive } from "../../../effect-core/src/process.ts";
import { runCliEffect } from "../../../effect-core/src/run.ts";
import { formatRulesHuman, formatRulesJson } from "../rules/registry.ts";
import type { Lands, Severity, Subject } from "../rules/schema.ts";
import { CAPABILITIES } from "./capabilities.ts";
import { renderCliCommands, renderHttpRoutes, renderMcpTools, validateTable } from "./contract.ts";
import { RealGitRepoPort } from "./driven.ts";
import { DaedalusKit, DaedalusKitLive } from "./kit.ts";

const flagValue = (argv: readonly string[], flag: string): string | undefined => {
  const idx = argv.indexOf(flag);
  return idx >= 0 && idx + 1 < argv.length ? argv[idx + 1] : undefined;
};

const DaedalusCliLayer = Layer.provideMerge(
  DaedalusKitLive,
  Layer.mergeAll(
    NodeFs,
    NodeProcessLive,
    Layer.provide(RealGitRepoPort, Layer.merge(NodeFs, NodeProcessLive)),
  ),
);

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

  if (cmd === "check") {
    const ruleId = argv[1];
    if (!ruleId || ruleId.startsWith("--")) {
      return yield* Effect.fail(new CannotRun({ message: "usage: daedalus check <rule-id> [--root <dir>] [--json]" }));
    }
    const report = yield* kit.checkRule(root, ruleId);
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

  return yield* Effect.fail(new CannotRun({ message: `unknown command: ${argv.join(" ")}` }));
});

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  runCliEffect(DaedalusCliLayer, runCli(process.argv.slice(2))).then((code) => {
    if (typeof code === "number" && code !== 0) process.exitCode = code;
  });
}
