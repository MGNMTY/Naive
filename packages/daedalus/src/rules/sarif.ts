// The SARIF 2.1.0 log of Daedalus's rule runs (EE-730, EE-734, EE-735).
// One pure mapping: the registry's rules become the log's rules, and each rule run becomes one result.
// Built with node-sarif-builder and typed by @types/sarif. Nothing here reads a file, a clock or the environment.
import type { Invocation, Log, Notification, ReportingConfiguration, Result, VersionControlDetails } from "sarif";
import { SarifBuilder, SarifResultBuilder, SarifRuleBuilder, SarifRunBuilder } from "node-sarif-builder";
import { Refused } from "../../../effect-base/src/errors.ts";
import { FINDINGS_FLAG } from "../../../effect-base/src/findings.ts";
import type { Located, RuleRunReport } from "./dispatch.ts";
import { RULES } from "./registry.ts";
import type { Rule, Severity } from "./schema.ts";

/** The key, in a result's property bag, that says the result stands for a whole rule run and not for one located finding. */
export const WHOLE_RUN = "wholeRun";

/**
 * The rules that hand over their findings one by one: those the kit runs itself, and those whose command asks for them.
 * Every other rule is listed in sarif-whole-run.json.
 */
export const LOCATED: ReadonlySet<string> = new Set([
  "daedalus:config-manifest", "daedalus:tlc",
  ...RULES.filter((r) => r.run._tag === "command" && r.run.argv.includes(FINDINGS_FLAG)).map((r) => r.id),
]);

/** The base every file address in the log is relative to: the top of the repository (SARIF 3.4.4). */
const SRCROOT = "SRCROOT";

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
  /** The commit that was scanned (SARIF 3.14.13), where one says what was there (./revision.ts). */
  readonly revision?: VersionControlDetails | null;
}

/** SARIF 3.27.10 and 3.50: an error rule fails at "error", an advisory rule at "warning". */
const failLevel = (severity: Severity): ReportingConfiguration.level => (severity === "error" ? "error" : "warning");

const refuse = (id: string, why: string): never => {
  throw new Refused({ rule: "daedalus:rule-registry", message: `rule ${id} ${why}, so the log cannot name it` });
};

/**
 * A plain text message as the standard writes one: no indentation and no columns made of spaces (SARIF 3.11.3), each brace
 * doubled so that none reads as a placeholder (3.11.5), and no link to a location by its number (3.11.6).
 */
const plain = (text: string): string =>
  text.split("\n").map((line) => line.trim().replace(/[ \t]{2,}/g, " ")).join("\n").trim()
    .replace(/[{}]/g, "$&$&").replace(/(?<!\\)\](?=\(\d+\))/g, "\\]");

/** A message of the log as a person reads it: what `plain` doubled or escaped, once. */
export const messageShown = (text: string): string => text.replace(/\{\{|\}\}/g, (two) => two[0]!).replace(/\\\](?=\(\d+\))/g, "]");

/** A path inside the repository as a relative reference (SARIF 3.4.3, RFC 3986): each name percent-encoded, with no `.` or empty segment. */
const addressOf = (file: string): string => file.split("/").filter((name) => name !== "" && name !== ".").map(encodeURIComponent).join("/");

/** A finding whose file is a plain path inside the repository and whose line is a whole number from 1 up, or a refusal. */
const placed = (id: string, found: Located): Located => {
  const { file, line, context } = found;
  if (file !== undefined && (addressOf(file) === "" || file.startsWith("/") || file.includes("\\") || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(file) || file.split("/").includes(".."))) {
    return refuse(id, `gave a finding in ${JSON.stringify(file)}, which is not a path inside the repository`);
  }
  if (line !== undefined && (file === undefined || !Number.isInteger(line) || line < 1)) {
    return refuse(id, file === undefined ? "gave a finding with a line and no file" : `gave a finding at line ${line}, which is not a whole number from 1 up`);
  }
  if (line !== undefined && context !== undefined && (context.startLine > line || context.endLine < line)) {
    return refuse(id, `gave a finding at line ${line} with the lines ${context.startLine} to ${context.endLine} around it, which do not hold it`);
  }
  return found;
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
    const add = (kind: Result.kind, level: Result.level, text: string, properties: Result["properties"], at?: Located): void => {
      const built = new SarifResultBuilder().initSimple({ level, messageText: plain(text), ruleId: report.id });
      built.result.kind = kind;
      built.result.ruleIndex = ruleIndex;
      built.result.properties = properties;
      if (at?.file !== undefined) {
        built.setLocationArtifactUri({ uri: addressOf(at.file), uriBaseId: SRCROOT });
        if (at.line !== undefined) {
          built.setLocationRegion({ startLine: at.line, ...(at.snippet === undefined ? {} : { snippet: { text: at.snippet } }) });
          // SARIF 3.29.5: a proper superset of the region, so the line alone is no context.
          if (at.context !== undefined && at.context.endLine > at.context.startLine) {
            built.result.locations![0]!.physicalLocation!.contextRegion = { startLine: at.context.startLine, endLine: at.context.endLine, snippet: { text: at.context.snippet } };
          }
        }
      }
      run.addResult(built);
    };
    const facts = { findingsCount: report.findingsCount, lands: report.lands, ...(report.baseline === null ? {} : { baseline: report.baseline }) };
    if (report.notApplicable !== undefined) {
      // SARIF 3.27.9: the rule was not evaluated, because it does not apply to what was scanned.
      add("notApplicable", "none", report.summary, facts);
    } else if (report.findings === undefined) {
      // An advisory rule that found something is still `ok` to the dispatch; its exit code says what it found.
      const failed = !report.ok || report.exitCode !== 0;
      add(failed ? "fail" : "pass", failed ? failLevel(report.severity) : "none", report.summary, { [WHOLE_RUN]: true, ...facts });
    } else if (report.findings.length === 0) {
      add("pass", "none", report.summary, facts);
    } else {
      for (const found of report.findings) add("fail", failLevel(report.severity), found.message, { lands: report.lands }, placed(report.id, found));
    }
  }

  const couldNotRun = options.couldNotRun ?? [];
  const notifications: Notification[] = couldNotRun.map((c) => ({
    level: "error",
    message: { text: plain(c.message) },
    associatedRule: { id: c.id, index: indexFor(c.id) },
  }));
  const invocation: Invocation = {
    executionSuccessful: notifications.length === 0,
    ...(notifications.length === 0 ? {} : { toolExecutionNotifications: notifications }),
  };
  run.run.invocations = [invocation];
  // SARIF 3.14.27: a string's length in JavaScript counts UTF-16 code units.
  run.run.columnKind = "utf16CodeUnits";
  if (options.revision) run.run.versionControlProvenance = [{ ...options.revision, mappedTo: { uriBaseId: SRCROOT } }];

  const log = new SarifBuilder();
  log.addRun(run);
  return log.buildSarifOutput();
}
