// DaedalusKit service (driving-ports/README.md, rule-registry/README.md, EE-392, EE-477, EE-478, EE-511).
// Every capability call opens one Effect span so CLI, MCP, and HTTP bindings are observed identically.
import { join } from "node:path";
import { Context, Effect, Layer } from "effect";
import type { Log } from "sarif";
import { CannotRun, Refused } from "../../../effect-base/src/errors.ts";
import { readJson, Files } from "../../../effect-base/src/fs.ts";
import { Process } from "../../../effect-base/src/process.ts";
import { checkConfigManifest, type ManifestFinding } from "../checks/check-config-manifest.ts";
import { dispatchRule, type Range, rangeProblem, type RuleRunReport } from "../rules/dispatch.ts";
import { findRule, listRules, RULES, type RuleFilter } from "../rules/registry.ts";
import { NEEDS, notApplicable } from "../rules/applies.ts";
import { INSTALLED } from "../where.ts";
import { type CouldNotRun, sarifOf } from "../rules/sarif.ts";
import type { Rule } from "../rules/schema.ts";
import { checkEveryModel, TLC } from "../testing/every-model.ts";
import { MANIFEST_PIN, PIN, type ResolvedPin, resolvePinFromObjects } from "../testing/release.ts";
import pkg from "../../package.json" with { type: "json" };
import { GitRepoPort } from "./driven.ts";
import { executeGraphQuery, type GraphQuery, type GraphQueryResult, loadArchitectureGraph, queryDecisionChecks } from "./query.ts";

export type ConfigManifestReport = {
  readonly ok: boolean;
  readonly findings: readonly ManifestFinding[];
  readonly daedalusVersion: string | null;
};

export type WorktreeInspectReport = {
  readonly head: string;
  readonly trackedCount: number;
  readonly pin: ResolvedPin;
  readonly manifestOk: boolean;
  readonly findingsCount: number;
};

export type DaedalusKitShape = {
  readonly readPin: (root: string) => Effect.Effect<ResolvedPin, CannotRun>;
  readonly checkConfigManifest: (root: string) => Effect.Effect<ConfigManifestReport, CannotRun>;
  readonly listRules: (filter?: RuleFilter) => Effect.Effect<readonly Rule[]>;
  readonly checkRule: (root: string, idOrLocal: string, range?: Range) => Effect.Effect<RuleRunReport, CannotRun | Refused>;
  /** Runs every rule in force, in the registry's order, and gives the SARIF log of the run (EE-730). A rule that cannot run is written into the log as such and the others still run. */
  readonly checkAll: (root: string, range?: Range) => Effect.Effect<Log, Refused>;
  readonly inspectWorktree: (root: string, ref?: string) => Effect.Effect<WorktreeInspectReport, CannotRun | Refused>;
  readonly queryGraph: (root: string, query: GraphQuery, ref?: string) => Effect.Effect<GraphQueryResult, CannotRun | Refused>;
};

export const DaedalusKit = Context.Service<"daedalus/Kit", DaedalusKitShape>("daedalus/Kit");

const readJsonOptional = Effect.fnUntraced(function* (path: string) {
  const fs = yield* Files;
  if (!(yield* fs.exists(path))) return null;
  return yield* readJson(path).pipe(Effect.catch(() => Effect.succeed(null)));
});

export const DaedalusKitLive: Layer.Layer<
  "daedalus/Kit",
  never,
  "kernel/Files" | "daedalus/GitRepoPort" | "kernel/Process"
> = Layer.effect(
  DaedalusKit,
  Effect.gen(function* () {
    const fs = yield* Files;
    const git = yield* GitRepoPort;
    const proc = yield* Process;
    const fsLayer = Layer.succeed(Files, fs);
    const procLayer = Layer.succeed(Process, proc);
    const repoLayer = Layer.merge(fsLayer, procLayer);

    const readPinAt = (root: string): Effect.Effect<ResolvedPin, CannotRun> =>
      Effect.gen(function* () {
        const manifestObj = yield* readJsonOptional(join(root, MANIFEST_PIN));
        const legacyObj = yield* readJsonOptional(join(root, PIN));
        return resolvePinFromObjects(manifestObj, legacyObj);
      }).pipe(
        Effect.provide(fsLayer),
        Effect.withSpan("daedalus.kit.pin.read", { attributes: { root } }),
      );

    const checkManifestAt = (root: string): Effect.Effect<ConfigManifestReport, CannotRun> =>
      Effect.gen(function* () {
        const { manifest, findings } = yield* checkConfigManifest(root);
        return {
          ok: findings.length === 0,
          findings,
          daedalusVersion: manifest?.daedalusVersion ?? null,
        };
      }).pipe(
        Effect.provide(fsLayer),
        Effect.withSpan("daedalus.kit.check.config-manifest", { attributes: { root } }),
      );

    const listRulesFiltered = (filter?: RuleFilter): Effect.Effect<readonly Rule[]> => {
      const rules = listRules(filter);
      return Effect.succeed(rules).pipe(
        Effect.withSpan("daedalus.kit.rules.list", { attributes: { count: rules.length } }),
      );
    };

    /** A check's words may begin with a name that is no file at the root: a decision's id, or a file that is gone. Only a file that is there is an address in the log; the words keep the name. */
    const whereThere = Effect.fnUntraced(function* (root: string, report: RuleRunReport) {
      if (report.findings === undefined) return report;
      const findings = yield* Effect.forEach(report.findings, (f) =>
        f.file === undefined || f.file.split("/").includes("..") ? Effect.succeed({ message: f.message })
          : Effect.map(fs.exists(join(root, f.file)), (there) => (there ? f : { message: f.message })));
      return { ...report, findings };
    });

    /** Why a rule says nothing about a repository that installed the kit. In the kit's own repository every rule applies. */
    const outOfScope = Effect.fnUntraced(function* (root: string, idOrLocal: string) {
      const rule = INSTALLED ? findRule(idOrLocal) : undefined;
      if (rule === undefined) return null;
      const missing: string[] = [];
      for (const need of NEEDS[rule.id] ?? []) if (!(yield* fs.exists(join(root, need)))) missing.push(need);
      return notApplicable(rule, missing);
    });

    const checkRuleAt = Effect.fn("daedalus.kit.check.run")(function* (root: string, idOrLocal: string, range?: Range) {
      const why = yield* outOfScope(root, idOrLocal);
      return yield* dispatchRule(idOrLocal, {
        root,
        ...(why === null ? {} : { notApplicable: why }),
        ...(range === undefined ? {} : { range }),
        inProcess: {
          [TLC]: (dir) => checkEveryModel(dir).pipe(Effect.provide(repoLayer)),
          "daedalus:config-manifest": (dir) =>
            checkManifestAt(dir).pipe(
              Effect.map((report) => ({
                ok: report.ok,
                findingsCount: report.findings.length,
                summary: report.ok
                  ? `OK  daedalus:config-manifest (${dir})`
                  : `FAIL  daedalus:config-manifest (${report.findings.length} finding(s))`,
                output: report.findings
                  .map((f) => `FAIL  ${f.rule}: ${f.file} (${f.claim}, expected ${f.expected})`)
                  .join("\n"),
                daedalusVersion: report.daedalusVersion,
                findings: report.findings.map((f) => ({ message: `${f.rule}: ${f.claim}, expected ${f.expected}`, file: f.file, ...(f.line === undefined ? {} : { line: f.line, ...(f.snippet === undefined ? {} : { snippet: f.snippet }), ...(f.context === undefined ? {} : { context: f.context }) }) })),
              })),
            ),
        },
      }).pipe(
        Effect.flatMap((report) => (findRule(idOrLocal)?.run._tag === "command" && report.id !== "daedalus:config-manifest" ? whereThere(root, report) : Effect.succeed(report))),
        Effect.provide(procLayer),
      );
    });

    const checkAllAt = Effect.fn("daedalus.kit.check.all")(function* (root: string, range?: Range) {
      // Refused here, once, or every rule would be written as one that could not run.
      const problem = range === undefined ? undefined : rangeProblem(range);
      if (problem !== undefined) return yield* new Refused({ rule: "daedalus:rule-registry", message: `the commits to compare are refused: ${problem}` });
      // Read before a rule runs, because a rule may write in the working tree. Where git can't run, the log names no commit.
      const revision = yield* git.revision(root).pipe(Effect.orElseSucceed(() => null));
      const reports: RuleRunReport[] = [];
      const couldNotRun: CouldNotRun[] = [];
      // One after another: the rules read and write the same working tree.
      for (const rule of RULES.filter((r) => !r.retired)) {
        yield* checkRuleAt(root, rule.id, range).pipe(
          Effect.match({
            onSuccess: (report) => { reports.push(report); },
            onFailure: (e) => { couldNotRun.push({ id: rule.id, message: e.message }); },
          }),
        );
      }
      // The mapping refuses a finding that points outside the repository.
      return yield* Effect.try({ try: () => sarifOf(reports, RULES, { version: pkg.version, couldNotRun, revision }), catch: (e) => e as Refused });
    });

    const inspectDir = Effect.fnUntraced(function* (dir: string) {
      const head = yield* git.headCommit(dir);
      const tracked = yield* git.listTrackedFiles(dir);
      const pin = yield* readPinAt(dir);
      const report = yield* checkManifestAt(dir);
      return {
        head,
        trackedCount: tracked.length,
        pin,
        manifestOk: report.ok,
        findingsCount: report.findings.length,
      };
    });

    const inspectAt = (root: string, ref?: string): Effect.Effect<WorktreeInspectReport, CannotRun | Refused> => {
      const work = ref ? git.withWorktree(root, ref, inspectDir) : inspectDir(root);
      return work.pipe(Effect.withSpan("daedalus.kit.worktree.inspect", { attributes: { root, ref: ref ?? "HEAD" } }));
    };

    const queryDir = Effect.fnUntraced(function* (dir: string, query: GraphQuery) {
      if (query.kind === "decision-checks") {
        return queryDecisionChecks(query.decision);
      }
      const graph = yield* loadArchitectureGraph(dir).pipe(Effect.provide(repoLayer));
      return executeGraphQuery(graph, query);
    });

    const queryGraphAt = (
      root: string,
      query: GraphQuery,
      ref?: string,
    ): Effect.Effect<GraphQueryResult, CannotRun | Refused> => {
      const work = ref ? git.withWorktree(root, ref, (dir) => queryDir(dir, query)) : queryDir(root, query);
      return work.pipe(
        Effect.withSpan("daedalus.kit.graph.query", { attributes: { root, queryKind: query.kind, ref: ref ?? "HEAD" } }),
      );
    };

    return {
      readPin: readPinAt,
      checkConfigManifest: checkManifestAt,
      listRules: listRulesFiltered,
      checkRule: checkRuleAt,
      checkAll: checkAllAt,
      inspectWorktree: inspectAt,
      queryGraph: queryGraphAt,
    };
  }),
);
