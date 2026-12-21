// Typed schemas for Daedalus release migrations and codemods (EE-371, daedalus-release-migrations).
// Imports only Effect and packages/effect-core; zero packages/naive imports (EE-479).
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-core/src/errors.ts";

/** Strict major.minor.patch semver string. */
export const Semver = Schema.String.check(Schema.isPattern(/^\d+\.\d+\.\d+$/));
export type Semver = typeof Semver.Type;

/** Execution mode for running migrations. */
export const MigrationMode = Schema.Literals(["check", "dry-run", "apply"]);
export type MigrationMode = typeof MigrationMode.Type;

/** One planned or applied file change produced by a migration. */
export const FileChange = Schema.Struct({
  path: Schema.String,
  kind: Schema.Literals(["create", "update", "delete"]),
  summary: Schema.String,
});
export type FileChange = typeof FileChange.Type;

/** Result of running one migration step against a repository root. */
export const MigrationStepResult = Schema.Struct({
  id: Schema.String,
  from: Semver,
  to: Semver,
  title: Schema.String,
  status: Schema.Literals(["applied", "needed", "up-to-date"]),
  changes: Schema.Array(FileChange),
});
export type MigrationStepResult = typeof MigrationStepResult.Type;

/** Full plan or execution summary across all selected migrations. */
export const MigrationPlan = Schema.Struct({
  mode: MigrationMode,
  currentVersion: Schema.NullOr(Semver),
  targetVersion: Semver,
  steps: Schema.Array(MigrationStepResult),
  changedFiles: Schema.Array(Schema.String),
});
export type MigrationPlan = typeof MigrationPlan.Type;

/** Contract implemented by each versioned release migration / codemod. */
export interface MigrationDefinition {
  readonly id: string;
  readonly from: Semver;
  readonly to: Semver;
  readonly title: string;
  readonly description: string;
  readonly decision?: string;
  readonly run: (
    _root: string,
    _mode: MigrationMode,
  ) => Effect.Effect<MigrationStepResult, CannotRun, "naive/VentureFs">;
}
