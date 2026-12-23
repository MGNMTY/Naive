// Record schema versions, breaking-change detection, and pure v -> v + 1 migrations (B1 R5).
// Pure module: zero filesystem I/O, zero thrown errors.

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

const typesOf = (t: string | readonly string[] | undefined): readonly string[] =>
  t === undefined ? [] : typeof t === "string" ? [t] : t;

const sameJson = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The values a schema allows when it names them: a const is a list of one. */
const valuesOf = (schema: JsonSchemaObject): readonly unknown[] | undefined => schema.enum ?? (schema.const === undefined ? undefined : [schema.const]);

/**
 * Detects structural breaking changes between two JSON Schema versions.
 * Breaking: removed property, new required property without default, narrowed or changed type,
 * narrowed enum, changed const, tightened additionalProperties, or nested breaking changes.
 * Pure.
 */
export function breakingChanges(prev: JsonSchemaObject, next: JsonSchemaObject, path = "$"): readonly string[] {
  const reasons: string[] = [];

  const prevTypes = typesOf(prev.type);
  const nextTypes = typesOf(next.type);
  if (prevTypes.length > 0 && nextTypes.length > 0) {
    const nextSet = new Set(nextTypes);
    for (const pt of prevTypes) {
      if (!nextSet.has(pt)) {
        reasons.push(`${path}: type narrowed or changed from ${prevTypes.join("|")} to ${nextTypes.join("|")}`);
        break;
      }
    }
  } else if (prevTypes.length === 0 && nextTypes.length > 0) {
    reasons.push(`${path}: type constrained to ${nextTypes.join("|")}`);
  }

  const prevValues = valuesOf(prev), nextValues = valuesOf(next);
  if (prev.const !== undefined && (nextValues === undefined || (next.const !== undefined && !sameJson(prev.const, next.const)))) {
    reasons.push(`${path}: const changed from ${JSON.stringify(prev.const)} to ${JSON.stringify(next.const)}`);
  } else if (nextValues !== undefined) {
    if (prevValues === undefined) {
      reasons.push(`${path}: enum restriction added`);
    } else {
      for (const allowed of prevValues) {
        if (!nextValues.some((x) => sameJson(x, allowed))) {
          reasons.push(`${path}: enum value removed (${JSON.stringify(allowed)})`);
        }
      }
    }
  }

  if (prev.additionalProperties !== false && next.additionalProperties === false) {
    reasons.push(`${path}: additionalProperties tightened to false`);
  }

  const prevProps = prev.properties ?? {};
  const nextProps = next.properties ?? {};
  const prevReq = new Set(prev.required ?? []);
  const nextReq = new Set(next.required ?? []);

  for (const key of Object.keys(prevProps)) {
    if (!Object.hasOwn(nextProps, key)) {
      reasons.push(`${path}.${key}: property removed`);
    } else {
      reasons.push(...breakingChanges(prevProps[key]!, nextProps[key]!, `${path}.${key}`));
    }
  }

  for (const reqKey of nextReq) {
    if (!prevReq.has(reqKey)) {
      const prop = nextProps[reqKey];
      if (!prop || prop.default === undefined) {
        reasons.push(`${path}.${reqKey}: new required property without default`);
      }
    }
  }

  if (prev.items && next.items) {
    reasons.push(...breakingChanges(prev.items, next.items, `${path}[]`));
  }

  return reasons;
}

/** True when moving from prev to next contains at least one breaking change. Pure. */
export function isBreakingChange(prev: JsonSchemaObject, next: JsonSchemaObject): boolean {
  return breakingChanges(prev, next).length > 0;
}

const matchesType = (value: unknown, expected: string): boolean => {
  if (expected === "null") return value === null;
  if (expected === "array") return Array.isArray(value);
  if (expected === "object") return value !== null && typeof value === "object" && !Array.isArray(value);
  if (expected === "integer") return typeof value === "number" && Number.isInteger(value);
  if (expected === "number") return typeof value === "number" && Number.isFinite(value);
  if (expected === "string") return typeof value === "string";
  if (expected === "boolean") return typeof value === "boolean";
  return false;
};

/**
 * Pure structural JSON Schema validator for RecordReadable enforcement.
 * Returns an empty array when valid, or one reason per violation.
 */
export function validateAgainstSchema(value: unknown, schema: JsonSchemaObject, path = "$"): readonly string[] {
  const errors: string[] = [];

  const allowedTypes = typesOf(schema.type);
  if (allowedTypes.length > 0 && !allowedTypes.some((t) => matchesType(value, t))) {
    errors.push(`${path}: expected ${allowedTypes.join("|")}, got ${value === null ? "null" : Array.isArray(value) ? "array" : typeof value}`);
    return errors;
  }

  if (schema.const !== undefined && !sameJson(value, schema.const)) {
    errors.push(`${path}: expected const ${JSON.stringify(schema.const)}`);
  }

  if (schema.enum !== undefined && !schema.enum.some((x) => sameJson(x, value))) {
    errors.push(`${path}: value not in enum`);
  }

  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    for (const req of schema.required ?? []) {
      if (!Object.hasOwn(obj, req) || obj[req] === undefined) {
        errors.push(`${path}.${req}: required property missing`);
      }
    }
    const props = schema.properties ?? {};
    for (const [k, v] of Object.entries(obj)) {
      if (Object.hasOwn(props, k)) {
        errors.push(...validateAgainstSchema(v, props[k]!, `${path}.${k}`));
      } else if (schema.additionalProperties === false) {
        errors.push(`${path}.${k}: additional property not allowed`);
      } else if (typeof schema.additionalProperties === "object") {
        errors.push(...validateAgainstSchema(v, schema.additionalProperties, `${path}.${k}`));
      }
    }
  }

  if (Array.isArray(value) && schema.items) {
    for (let i = 0; i < value.length; i++) {
      errors.push(...validateAgainstSchema(value[i], schema.items, `${path}[${i}]`));
    }
  }

  return errors;
}

/**
 * Resolves an unbroken v -> v + 1 pure migration chain from fromVersion to toVersion.
 * Fails with SchemaMigrationMissing naming the first missing step.
 */
export const resolveMigrationChain = Effect.fn("schema-version.resolveMigrationChain")(function* (
  type: string,
  fromVersion: number,
  toVersion: number,
  migrations: readonly RecordMigration[],
): Effect.fn.Return<readonly RecordMigration[], SchemaMigrationMissing> {
  if (fromVersion === toVersion) return [];
  if (fromVersion > toVersion) {
    return yield* new SchemaMigrationMissing({
      type,
      from: fromVersion,
      to: toVersion,
      missingStep: fromVersion,
      message: `cannot migrate ${type} backwards from v${fromVersion} to v${toVersion}`,
    });
  }
  const chain: RecordMigration[] = [];
  for (let v = fromVersion; v < toVersion; v++) {
    const step = migrations.find((m) => m.type === type && m.from === v && m.to === v + 1);
    if (!step) {
      return yield* new SchemaMigrationMissing({
        type,
        from: fromVersion,
        to: toVersion,
        missingStep: v,
        message: `missing pure migration for ${type} from v${v} to v${v + 1}`,
      });
    }
    chain.push(step);
  }
  return chain;
});

/**
 * Checks whether evolving prev -> next is allowed under B1 R5.
 * A breaking change requires next.version > prev.version and an unbroken v -> v + 1 migration chain.
 * Pure.
 */
export function checkSchemaEvolution(
  prev: RecordSchemaVersion,
  next: RecordSchemaVersion,
  migrations: readonly RecordMigration[],
): SchemaEvolutionResult {
  const breaks = breakingChanges(prev.schema, next.schema);
  if (breaks.length === 0) {
    return { ok: true, breaking: false, chain: [] };
  }
  const reasons: string[] = [...breaks];
  if (next.version <= prev.version) {
    reasons.push(`breaking change to ${next.type} must bump version past v${prev.version} (got v${next.version})`);
    return { ok: false, breaking: true, reasons };
  }
  const chain: RecordMigration[] = [];
  for (let v = prev.version; v < next.version; v++) {
    const step = migrations.find((m) => m.type === next.type && m.from === v && m.to === v + 1);
    if (!step) {
      reasons.push(`missing pure migration for ${next.type} from v${v} to v${v + 1}`);
      return { ok: false, breaking: true, reasons };
    }
    chain.push(step);
  }
  return { ok: true, breaking: true, chain };
}

/**
 * Applies an unbroken v -> v + 1 pure migration chain to a record, setting schema_version to toVersion.
 */
export const migrateRecord = Effect.fn("schema-version.migrateRecord")(function* (
  record: Readonly<Record<string, unknown>>,
  fromVersion: number,
  toVersion: number,
  type: string,
  migrations: readonly RecordMigration[],
): Effect.fn.Return<Record<string, unknown>, SchemaMigrationMissing> {
  const chain = yield* resolveMigrationChain(type, fromVersion, toVersion, migrations);
  let current: Record<string, unknown> = { ...record };
  for (const step of chain) {
    current = step.migrate(current);
  }
  return { ...current, schema_version: toVersion };
});
