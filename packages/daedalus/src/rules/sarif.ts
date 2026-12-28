// The SARIF 2.1.0 log of Daedalus's rule runs (EE-730, EE-734, EE-735).
// One pure mapping: the registry's rules become the log's rules, and each rule run becomes one result.
// Built with node-sarif-builder and typed by @types/sarif. Nothing here reads a file, a clock or the environment.
import type { Invocation, Log, Notification, ReportingConfiguration, Result } from "sarif";
import { SarifBuilder, SarifResultBuilder, SarifRuleBuilder, SarifRunBuilder } from "node-sarif-builder";
import { Refused } from "../../../effect-base/src/errors.ts";
import type { RuleRunReport } from "./dispatch.ts";
import type { Rule, Severity } from "./schema.ts";

/** The key, in a result's property bag, that says the result stands for a whole rule run and not for one located finding. */
export const WHOLE_RUN = "wholeRun";

/** Where to learn about the tool (SARIF 3.19.17): the repository address in packages/daedalus/package.json, at Daedalus's folder. */
export const INFORMATION_URI = "https://github.com/MGNMTY/Naive/tree/main/packages/daedalus";

/** A rule that was asked for and could not run at all (the dispatch's CannotRun). */
export interface CouldNotRun {
  readonly id: string;
  readonly message: string;
}

export interface SarifOptions {
  /** Daedalus's own version, written as the tool's version. */
  readonly version: string;
  readonly couldNotRun?: readonly CouldNotRun[];
}

/** SARIF 3.27.10 and 3.50: an error rule fails at "error", an advisory rule at "warning". */
const failLevel = (severity: Severity): ReportingConfiguration.level => (severity === "error" ? "error" : "warning");

const refuse = (id: string, why: string): never => {
  throw new Refused({ rule: "daedalus:rule-registry", message: `rule ${id} ${why}, so the log cannot name it` });
};

/**
 * The log of one run of Daedalus's rules. `reports` are the runs that finished, in the order they ran;
 * `rules` is the registry they were run from. A rule with no report has no result. A report for a rule the
 * registry does not hold, or holds as retired, is refused.
 */
export function sarifOf(reports: readonly RuleRunReport[], rules: readonly Rule[], options: SarifOptions): Log {
  const live = rules.filter((r) => !r.retired);
  const indexOf = new Map(live.map((r, i) => [r.id, i] as const));
  const known = new Set(rules.map((r) => r.id));
  const indexFor = (id: string): number => indexOf.get(id) ?? refuse(id, known.has(id) ? "is retired" : "is not in the registry");

  const run = new SarifRunBuilder().initSimple({ toolDriverName: "Daedalus", toolDriverVersion: options.version, url: INFORMATION_URI });
  for (const r of live) {
    const rule = new SarifRuleBuilder().initSimple({ ruleId: r.id, shortDescriptionText: r.says, fullDescriptionText: r.about });
    rule.rule.defaultConfiguration = { level: failLevel(r.severity) };
    run.addRule(rule);
  }

  for (const report of reports) {
    const ruleIndex = indexFor(report.id);
    // An advisory rule that found something is still `ok` to the dispatch; its exit code says what it found.
    const failed = !report.ok || report.exitCode !== 0;
    const level: Result.level = failed ? failLevel(report.severity) : "none";
    const built = new SarifResultBuilder().initSimple({ level, messageText: report.summary, ruleId: report.id });
    built.result.kind = failed ? "fail" : "pass";
    built.result.ruleIndex = ruleIndex;
    built.result.properties = {
      [WHOLE_RUN]: true,
      findingsCount: report.findingsCount,
      lands: report.lands,
      ...(report.baseline === null ? {} : { baseline: report.baseline }),
    };
    run.addResult(built);
  }

  const couldNotRun = options.couldNotRun ?? [];
  const notifications: Notification[] = couldNotRun.map((c) => ({
    level: "error",
    message: { text: c.message },
    associatedRule: { id: c.id, index: indexFor(c.id) },
  }));
  const invocation: Invocation = {
    executionSuccessful: notifications.length === 0,
    ...(notifications.length === 0 ? {} : { toolExecutionNotifications: notifications }),
  };
  run.run.invocations = [invocation];

  const log = new SarifBuilder();
  log.addRun(run);
  return log.buildSarifOutput();
}
