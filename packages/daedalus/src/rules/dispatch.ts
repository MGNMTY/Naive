// Effect runner dispatch for the unified Daedalus Rule Registry (EE-392, EE-431, EE-434).
// Uses only packages/effect-base primitives; zero packages/naive imports.
import { Effect } from "effect";
import { CannotRun, Refused } from "../../../effect-base/src/errors.ts";
import { FINDINGS_FLAG, readFindings } from "../../../effect-base/src/findings.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { findRule, RULES } from "./registry.ts";
import type { Lands, Rule, Severity } from "./schema.ts";
import { INSTALLED, JUDGES, kitFile } from "../where.ts";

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
  /** Why the rule says nothing about this repository. It ran nothing then, and it is neither a pass nor a failure. */
  readonly notApplicable?: string;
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

/** The two commits a comparing rule reads, as git names them. */
export interface Range {
  readonly base: string;
  readonly head: string;
}

/** The names a rule's command may hold where a commit goes, written in braces in the registry. */
const NAMES = ["base", "head"] as const;
const named = (arg: string): string | undefined => /^\{([a-z]+)\}$/.exec(arg)?.[1];

/** Why a pair of commits is not usable: one is empty, or would be read by git as an option. Undefined when usable. */
export const rangeProblem = (range: Range): string | undefined =>
  NAMES.map((n) => (range[n].trim() === "" ? `${n} is empty` : range[n].startsWith("-") ? `${n} begins with "-", which git would read as an option` : undefined)).find((p) => p !== undefined);

/** Both commits or neither: a port that was handed one of the two cannot run. */
export const rangeOf = (base: string | undefined, head: string | undefined): Effect.Effect<Range | undefined, CannotRun> =>
  base === undefined && head === undefined
    ? Effect.succeed(undefined)
    : base === undefined || head === undefined
      ? Effect.fail(new CannotRun({ message: `the two commits go together: ${base === undefined ? "base" : "head"} is missing` }))
      : Effect.succeed({ base, head });

export interface DispatchOptions {
  readonly root: string;
  /** The commits to compare. A rule whose command names them is not started without them. */
  readonly range?: Range;
  readonly rules?: readonly Rule[];
  readonly inProcess?: Readonly<Record<string, InProcessRuleRunner>>;
  readonly args?: readonly string[];
  /** Judge `root` with this kit's own files, and not with the ones `root` holds: how a released kit judges a checkout of the kit (EE-797). */
  readonly own?: boolean;
  /** Why the rule does not apply to this repository. Given, the rule is not started. */
  readonly notApplicable?: string;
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

  const problem = options.range === undefined ? undefined : rangeProblem(options.range);
  if (problem !== undefined) {
    return yield* Effect.fail(new Refused({ rule: rule.id, message: `the commits to compare are refused: ${problem}` }));
  }

  if (options.notApplicable !== undefined) {
    return { id: rule.id, ok: true, severity: rule.severity, lands: rule.lands, exitCode: 0, findingsCount: 0, baseline: null, summary: `N/A  ${rule.id}: ${options.notApplicable}`, output: "", notApplicable: options.notApplicable };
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
    return yield* Effect.fail(new CannotRun({ message: `rule ${rule.id} has no check of its own yet: its command is empty, so nothing was started` }));
  }

  const needs = baseArgs.map(named).filter((n) => n !== undefined);
  const range: Readonly<Record<string, string>> = { ...options.range };
  const missing = needs.filter((n) => range[n] === undefined);
  if (missing.length > 0) {
    return yield* Effect.fail(
      new CannotRun({ message: `rule ${rule.id} compares two commits and was given none: it needs ${NAMES.join(" and ")} (${missing.map((n) => `{${n}}`).join(", ")} not filled in)` }),
    );
  }
  // An installed kit starts its own file, and the check still reads the repository it is started in.
  const started = INSTALLED || options.own === true ? baseArgs.map((a) => (a.startsWith("packages/") ? kitFile(a) : a)) : baseArgs;
  const args = [...started.map((a) => range[named(a) ?? ""] ?? a), ...(options.args ?? [])];
  const proc = yield* runProcess({
    feature: "daedalus.rules.dispatch",
    command,
    args,
    cwd: options.root,
    ...(options.own === true ? { env: { [JUDGES]: options.root } } : {}),
  });

  // A check asked for its findings hands them over as data. One that printed something else, a crash say, keeps its one result for the whole run.
  const handed = baseArgs.includes(FINDINGS_FLAG) ? readFindings(proc.stdout) : undefined;
  if (handed !== undefined && (proc.status === 0 || proc.status === 1)) {
    const { findings } = handed;
    if ((findings.length > 0) !== (proc.status === 1)) {
      return yield* Effect.fail(new CannotRun({ message: `rule ${rule.id} exited with ${proc.status} and handed over ${findings.length} finding(s), so its verdict is not clear` }));
    }
    const advisory = rule.severity === "advisory";
    return {
      id: rule.id,
      ok: advisory || findings.length === 0,
      severity: rule.severity,
      lands: rule.lands,
      exitCode: proc.status,
      findingsCount: findings.length,
      baseline: rule.list ?? null,
      summary: `${findings.length === 0 ? "OK" : advisory ? "ADVISORY" : "FAIL"}  ${rule.id}${findings.length === 0 ? "" : ` (${findings.length} finding(s))`}${handed.says === undefined ? "" : `: ${handed.says}`}`,
      output: findings.map((f) => `${f.file === undefined ? "" : `${f.file}${f.line === undefined ? "" : `:${f.line}`}  `}${f.message}`).join("\n"),
      findings: findings.map((f) => ({ message: f.message, ...(f.file === undefined ? {} : { file: f.file }), ...(f.line === undefined ? {} : { line: f.line }) })),
    };
  }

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
