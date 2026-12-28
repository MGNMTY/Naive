// DaedalusKit service (driving-ports/README.md, rule-registry/README.md, EE-392, EE-477, EE-478, EE-511).
// Every capability call opens one Effect span so CLI, MCP, and HTTP bindings are observed identically.
import { join } from "node:path";
import { Context, Effect, Layer } from "effect";
import { CannotRun, type Refused } from "../../../effect-base/src/errors.ts";
import { readJson, Files } from "../../../effect-base/src/fs.ts";
import { Process } from "../../../effect-base/src/process.ts";
import { checkConfigManifest, type ManifestFinding } from "../checks/check-config-manifest.ts";
import { dispatchRule, type RuleRunReport } from "../rules/dispatch.ts";
import { listRules, type RuleFilter } from "../rules/registry.ts";
import type { Rule } from "../rules/schema.ts";
import { MANIFEST_PIN, PIN, type ResolvedPin, resolvePinFromObjects } from "../testing/release.ts";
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
  readonly checkRule: (root: string, idOrLocal: string) => Effect.Effect<RuleRunReport, CannotRun | Refused>;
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

    const checkRuleAt = (root: string, idOrLocal: string): Effect.Effect<RuleRunReport, CannotRun | Refused> =>
      dispatchRule(idOrLocal, {
        root,
        inProcess: {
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
        Effect.provide(procLayer),
        Effect.withSpan("daedalus.kit.check.run", { attributes: { root, rule: idOrLocal } }),
      );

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
      inspectWorktree: inspectAt,
      queryGraph: queryGraphAt,
    };
  }),
);
