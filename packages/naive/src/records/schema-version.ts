// Record schema versions, breaking-change detection, and pure v -> v + 1 migrations (B1 R5).
import { Data, Effect } from "effect";

export interface JsonSchemaObject {
  readonly type?: string | readonly string[];
  readonly properties?: Readonly<Record<string, JsonSchemaObject>>;
  readonly required?: readonly string[];
  readonly enum?: readonly unknown[];
  readonly const?: unknown;
  readonly default?: unknown;
  readonly items?: JsonSchemaObject;
  readonly additionalProperties?: boolean | JsonSchemaObject;
  readonly description?: string;
  readonly title?: string;
}

export interface RecordSchemaVersion {
  readonly type: string;
  readonly version: number;
  readonly schema: JsonSchemaObject;
}

export interface RecordMigration {
  readonly type: string;
  readonly from: number;
  readonly to: number;
  readonly description: string;
  readonly migrate: (_record: Readonly<Record<string, unknown>>) => Record<string, unknown>;
}

export class SchemaMigrationMissing extends Data.TaggedError("SchemaMigrationMissing")<{
  readonly type: string;
  readonly from: number;
  readonly to: number;
  readonly missingStep: number;
  readonly message: string;
}> {}

export class BreakingSchemaChange extends Data.TaggedError("BreakingSchemaChange")<{
  readonly type: string;
  readonly fromVersion: number;
  readonly toVersion: number;
  readonly reasons: readonly string[];
  readonly message: string;
}> {}

export class RecordDecodeError extends Data.TaggedError("RecordDecodeError")<{
  readonly type: string;
  readonly version: number;
  readonly reasons: readonly string[];
  readonly message: string;
}> {}

export type SchemaEvolutionResult =
  | { readonly ok: true; readonly breaking: boolean; readonly chain: readonly RecordMigration[] }
  | { readonly ok: false; readonly breaking: true; readonly reasons: readonly string[] };

export function breakingChanges(_prev: JsonSchemaObject, _next: JsonSchemaObject, _path = "$"): readonly string[] {
  return [];
}

export function isBreakingChange(_prev: JsonSchemaObject, _next: JsonSchemaObject): boolean {
  return false;
}

export function validateAgainstSchema(_value: unknown, _schema: JsonSchemaObject, _path = "$"): readonly string[] {
  return ["not implemented"];
}

export const resolveMigrationChain = Effect.fn("schema-version.resolveMigrationChain")(function* (
  type: string,
  fromVersion: number,
  toVersion: number,
  _migrations: readonly RecordMigration[],
): Effect.fn.Return<readonly RecordMigration[], SchemaMigrationMissing> {
  return yield* new SchemaMigrationMissing({ type, from: fromVersion, to: toVersion, missingStep: fromVersion, message: "not implemented" });
});

export function checkSchemaEvolution(
  _prev: RecordSchemaVersion,
  _next: RecordSchemaVersion,
  _migrations: readonly RecordMigration[],
): SchemaEvolutionResult {
  return { ok: false, breaking: true, reasons: ["not implemented"] };
}

export const migrateRecord = Effect.fn("schema-version.migrateRecord")(function* (
  _record: Readonly<Record<string, unknown>>,
  fromVersion: number,
  toVersion: number,
  type: string,
  _migrations: readonly RecordMigration[],
): Effect.fn.Return<Record<string, unknown>, SchemaMigrationMissing> {
  return yield* new SchemaMigrationMissing({ type, from: fromVersion, to: toVersion, missingStep: fromVersion, message: "not implemented" });
});
