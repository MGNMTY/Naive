// Driven port for Git repository mechanics (EE-423, EE-477, EE-511).
// Provides both a deterministic in-memory adapter for unit tests and a real git worktree adapter over Process and Files.
import { join } from "node:path";
import { Context, Effect, Layer } from "effect";
import type { VersionControlDetails } from "sarif";
import { CannotRun, type Refused } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { Process, runProcess } from "../../../effect-base/src/process.ts";
import { revisionAt } from "../rules/revision.ts";

export type GitRepoPortShape = {
  readonly headCommit: (repoRoot: string) => Effect.Effect<string, CannotRun | Refused>;
  /** The commit that holds all that stands at the root, or null where none does (EE-804). */
  readonly revision: (repoRoot: string) => Effect.Effect<VersionControlDetails | null, CannotRun | Refused>;
  readonly listTrackedFiles: (repoRoot: string) => Effect.Effect<readonly string[], CannotRun | Refused>;
  readonly showFileAtCommit: (repoRoot: string, commit: string, relPath: string) => Effect.Effect<string | null, CannotRun | Refused>;
  readonly withWorktree: <A, E, R>(
    repoRoot: string,
    ref: string,
    use: (worktreeDir: string) => Effect.Effect<A, E, R>,
  ) => Effect.Effect<A, E | CannotRun | Refused, R>;
};

export const GitRepoPort = Context.Service<"daedalus/GitRepoPort", GitRepoPortShape>("daedalus/GitRepoPort");

export type MemoryGitFixture = {
  readonly head: string;
  readonly trackedFiles: readonly string[];
  readonly revision?: VersionControlDetails;
  readonly filesAtCommit?: Readonly<Record<string, Readonly<Record<string, string>>>>;
  readonly worktreeDirByRef?: Readonly<Record<string, string>>;
};

/** Pure in-memory GitRepoPort adapter for unit tests (zero filesystem or git subprocesses). */
export const MemoryGitRepoPort = (fixtures: Readonly<Record<string, MemoryGitFixture>>): Layer.Layer<"daedalus/GitRepoPort"> =>
  Layer.succeed(GitRepoPort, {
    headCommit: (repoRoot) => {
      const f = fixtures[repoRoot];
      return f ? Effect.succeed(f.head) : Effect.fail(new CannotRun({ message: `memory git fixture missing for ${repoRoot}` }));
    },
    revision: (repoRoot) => {
      const f = fixtures[repoRoot];
      return f ? Effect.succeed(f.revision ?? null) : Effect.fail(new CannotRun({ message: `memory git fixture missing for ${repoRoot}` }));
    },
    listTrackedFiles: (repoRoot) => {
      const f = fixtures[repoRoot];
      return f ? Effect.succeed(f.trackedFiles) : Effect.fail(new CannotRun({ message: `memory git fixture missing for ${repoRoot}` }));
    },
    showFileAtCommit: (repoRoot, commit, relPath) => {
      const f = fixtures[repoRoot];
      if (!f) return Effect.fail(new CannotRun({ message: `memory git fixture missing for ${repoRoot}` }));
      const content = f.filesAtCommit?.[commit]?.[relPath];
      return Effect.succeed(content ?? null);
    },
    withWorktree: (repoRoot, ref, use) => {
      const f = fixtures[repoRoot];
      if (!f) return Effect.fail(new CannotRun({ message: `memory git fixture missing for ${repoRoot}` }));
      const dir = f.worktreeDirByRef?.[ref] ?? repoRoot;
      return use(dir);
    },
  });

/** Real git adapter backed by Process and Files from packages/effect-base (zero direct node:fs calls). */
export const RealGitRepoPort: Layer.Layer<"daedalus/GitRepoPort", never, "kernel/Process" | "kernel/Files"> = Layer.effect(
  GitRepoPort,
  Effect.gen(function* () {
    const proc = yield* Process;
    const fs = yield* Files;
    const git = (repoRoot: string, args: readonly string[], feature: string) =>
      proc.run({ feature, command: "git", args, cwd: repoRoot });

    return {
      headCommit: Effect.fnUntraced(function* (repoRoot: string) {
          const res = yield* git(repoRoot, ["rev-parse", "HEAD"], "git headCommit");
          if (res.status !== 0) {
            return yield* Effect.fail(new CannotRun({ message: `git rev-parse HEAD failed in ${repoRoot}: ${res.stderr.trim()}` }));
          }
          return res.stdout.trim();
        }),

      revision: (repoRoot: string) => revisionAt(repoRoot).pipe(Effect.provideService(Process, proc)),

      listTrackedFiles: Effect.fnUntraced(function* (repoRoot: string) {
          const res = yield* git(repoRoot, ["ls-files"], "git listTrackedFiles");
          if (res.status !== 0) {
            return yield* Effect.fail(new CannotRun({ message: `git ls-files failed in ${repoRoot}: ${res.stderr.trim()}` }));
          }
          return res.stdout.split("\n").filter(Boolean);
        }),

      showFileAtCommit: Effect.fnUntraced(function* (repoRoot: string, commit: string, relPath: string) {
          const res = yield* git(repoRoot, ["show", `${commit}:${relPath}`], "git showFileAtCommit");
          if (res.status !== 0) return null;
          return res.stdout;
        }),

      withWorktree: Effect.fnUntraced(function* <A, E, R>(repoRoot: string, ref: string, use: (worktreeDir: string) => Effect.Effect<A, E, R>) {
          const baseTmp = yield* fs.makeTempDirectory("daedalus-wt-").pipe(
            Effect.mapError((cause) => new CannotRun({ message: `cannot create temp dir for worktree: ${cause.message}`, cause })),
          );
          const wtDir = join(baseTmp, "checkout");
          const cleanup = Effect.gen(function* () {
            yield* Effect.ignore(git(repoRoot, ["worktree", "remove", "--force", wtDir], "git worktree remove"));
            yield* Effect.ignore(fs.remove(baseTmp));
          });
          return yield* Effect.ensuring(
            Effect.gen(function* () {
              const addRes = yield* git(repoRoot, ["worktree", "add", "--detach", wtDir, ref], "git worktree add");
              if (addRes.status !== 0) {
                return yield* Effect.fail(new CannotRun({ message: `git worktree add failed for ${ref}: ${addRes.stderr.trim()}` }));
              }
              return yield* use(wtDir);
            }),
            cleanup,
          );
        }),
    };
  }),
);

/** Convenience helper to verify git binary availability through Process. */
export const gitVersion = Effect.gen(function* () {
  const res = yield* runProcess({ feature: "git version", command: "git", args: ["--version"] });
  if (res.status !== 0) return yield* Effect.fail(new CannotRun({ message: `git --version failed: ${res.stderr.trim()}` }));
  return res.stdout.trim();
});
