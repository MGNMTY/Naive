// Effect runner dispatch for the unified Daedalus Rule Registry (EE-392, EE-431, EE-434).
// Uses only packages/effect-base primitives; zero packages/naive imports.
import { Effect } from "effect";
import { CannotRun, Refused } from "../../../effect-base/src/errors.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { findRule, RULES } from "./registry.ts";
import type { Lands, Rule, Severity } from "./schema.ts";

/** One thing a rule found, said where it is: a message, the file it is in as a path inside the repository, and its line. */
export interface Located {
  readonly message: string;
  readonly file?: string;
  readonly line?: number;
  /** The text of that line (SARIF 3.30.13). */
  readonly snippet?: string;
  /** The line with the lines around it, a proper superset of the line (SARIF 3.29.5). */
  readonly context?: { readonly startLine: number; readonly endLine: number; readonly snippet: string };
}

export interface RuleRunReport {
  readonly id: string;
  readonly ok: boolean;
  readonly severity: Severity;
  readonly lands: Lands;
  readonly exitCode: number;
  readonly findingsCount: number;
  readonly baseline: string | null;
  readonly summary: string;
  readonly output: string;
  readonly daedalusVersion?: string | null;
  /** The findings one by one, when the rule's runner hands them over. Absent for a rule that only says pass or fail. */
  readonly findings?: readonly Located[];
}

export interface InProcessResult {
  readonly ok: boolean;
  readonly findingsCount: number;
  readonly summary: string;
  readonly output: string;
  readonly daedalusVersion?: string | null;
  readonly findings?: readonly Located[];
}

export type InProcessRuleRunner = (root: string) => Effect.Effect<InProcessResult, CannotRun | Refused>;

export interface DispatchOptions {
  readonly root: string;
  readonly rules?: readonly Rule[];
  readonly inProcess?: Readonly<Record<string, InProcessRuleRunner>>;
  readonly args?: readonly string[];
}

/**
 * Dispatches one rule by canonical RuleId or unambiguous local alias.
 * Unknown or retired rule IDs fail with Refused; advisory rules report findings
 * without failing the build exit code; exit codes other than 0 or 1 fail with CannotRun.
 */
export const dispatchRule = Effect.fn("daedalus.rules.dispatch")(function* (
  idOrLocal: string,
  options: DispatchOptions,
): Effect.fn.Return<RuleRunReport, CannotRun | Refused, "kernel/Process"> {
  const rules = options.rules ?? RULES;
  const rule = findRule(idOrLocal, rules);
  if (!rule) {
    return yield* Effect.fail(new Refused({ rule: "daedalus:rule-registry", message: `unknown rule id: ${idOrLocal}` }));
  }
  if (rule.retired) {
    return yield* Effect.fail(
      new Refused({
        rule: "daedalus:rule-registry",
        message: `rule ${rule.id} is retired (${rule.retired.on}): ${rule.retired.why}`,
      }),
    );
  }

  const localRunner = options.inProcess?.[rule.id];
  if (localRunner) {
    const res = yield* localRunner(options.root);
    const exitCode = res.ok ? 0 : 1;
    const ok = rule.severity === "advisory" ? true : res.ok;
    return {
      id: rule.id,
      ok,
      severity: rule.severity,
      lands: rule.lands,
      exitCode,
      findingsCount: res.findingsCount,
      baseline: rule.list ?? null,
      summary: res.summary,
      output: res.output,
      ...(res.daedalusVersion !== undefined ? { daedalusVersion: res.daedalusVersion } : {}),
      ...(res.findings !== undefined ? { findings: res.findings } : {}),
    };
  }

  if (rule.run._tag !== "command") {
    return yield* Effect.fail(
      new CannotRun({
        message: `rule ${rule.id} uses runner "${rule.run._tag}" and requires explicit model/config arguments`,
      }),
    );
  }

  const [command, ...baseArgs] = rule.run.argv;
  if (!command) {
    return yield* Effect.fail(new CannotRun({ message: `rule ${rule.id} has an empty command argv` }));
  }

  const args = [...baseArgs, ...(options.args ?? [])];
  const proc = yield* runProcess({
    feature: "daedalus.rules.dispatch",
    command,
    args,
    cwd: options.root,
  });

  const combined = [proc.stdout.trim(), proc.stderr.trim()].filter(Boolean).join("\n");
  if (proc.status === 0) {
    return {
      id: rule.id,
      ok: true,
      severity: rule.severity,
      lands: rule.lands,
      exitCode: 0,
      findingsCount: 0,
      baseline: rule.list ?? null,
      summary: `OK  ${rule.id}`,
      output: combined,
    };
  }

  if (proc.status === 1) {
    const ok = rule.severity === "advisory";
    return {
      id: rule.id,
      ok,
      severity: rule.severity,
      lands: rule.lands,
      exitCode: 1,
      findingsCount: 1,
      baseline: rule.list ?? null,
      summary: ok ? `ADVISORY  ${rule.id}: ${rule.says}` : `FAIL  ${rule.id}: ${rule.says}`,
      output: combined,
    };
  }

  return yield* Effect.fail(
    new CannotRun({
      message: `rule ${rule.id} could not run (status=${String(proc.status)}): ${combined || "no output"}`,
    }),
  );
});
