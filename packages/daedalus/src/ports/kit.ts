// DaedalusKit service for the Build #1 walking skeleton (driving-ports/README.md, EE-477, EE-478, EE-479).
// Every capability call opens one Effect span so CLI, MCP, and HTTP bindings are observed identically.
import { join } from "node:path";
import { Context, Effect, Layer } from "effect";
import { CannotRun, type Refused } from "../../../effect-core/src/errors.ts";
import { readJson, VentureFs } from "../../../effect-core/src/fs.ts";
import { checkConfigManifest, type ManifestFinding } from "../checks/check-config-manifest.ts";
import { MANIFEST_PIN, PIN, type ResolvedPin, resolvePinFromObjects } from "../testing/release.ts";
import { GitRepoPort } from "./driven.ts";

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
  readonly inspectWorktree: (root: string, ref?: string) => Effect.Effect<WorktreeInspectReport, CannotRun | Refused>;
};

export const DaedalusKit = Context.Service<"daedalus/Kit", DaedalusKitShape>("daedalus/Kit");

const readJsonOptional = (path: string) =>
  Effect.gen(function* () {
    const fs = yield* VentureFs;
    if (!(yield* fs.exists(path))) return null;
    return yield* readJson(path).pipe(Effect.catch(() => Effect.succeed(null)));
  });

export const DaedalusKitLive: Layer.Layer<"daedalus/Kit", never, "naive/VentureFs" | "daedalus/GitRepoPort"> = Layer.effect(
  DaedalusKit,
  Effect.gen(function* () {
    const fs = yield* VentureFs;
    const git = yield* GitRepoPort;
    const fsLayer = Layer.succeed(VentureFs, fs);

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

    const inspectAt = (root: string, ref?: string): Effect.Effect<WorktreeInspectReport, CannotRun | Refused> => {
      const inspectDir = (dir: string) =>
        Effect.gen(function* () {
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

      const work = ref ? git.withWorktree(root, ref, inspectDir) : inspectDir(root);
      return work.pipe(Effect.withSpan("daedalus.kit.worktree.inspect", { attributes: { root, ref: ref ?? "HEAD" } }));
    };

    return {
      readPin: readPinAt,
      checkConfigManifest: checkManifestAt,
      inspectWorktree: inspectAt,
    };
  }),
);
