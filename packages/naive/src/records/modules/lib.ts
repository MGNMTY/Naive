// The shared pieces every record type module is built from (master design section 13). Each piece is an Effect Schema
// whose decoder and whose exported JSON Schema say the same thing, so a module checks a record exactly as the schema
// scripts/record-modules.ts writes from it. Pure: nothing here reads a file.
import { Schema } from "effect";

/** A string matching a pattern. The `u` flag is what lets Effect export the pattern exactly rather than leave it out. */
export const pat = (re: string) => Schema.String.check(Schema.isPattern(new RegExp(re, "u")));
export const nonEmpty = Schema.String.check(Schema.isMinLength(1));
/** An id the way a file name holds it: lowercase letters, digits and hyphens. */
export const slugId = pat("^[a-z0-9-]+$");

/** format date-time is an annotation only, as in packages/naive/src/records/validate.ts, which does not check it. */
export const dateTime = Schema.String.annotate({ format: "date-time" });

const isRealDate = (s: string): boolean => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
};
/** format date is checked by validate.ts (a real calendar date), so the module checks it too. */
export const date = Schema.String.check(Schema.makeFilter(isRealDate, { expected: "a date", toJsonSchema: () => ({ format: "date" }) }));

export const unit = Schema.Finite.check(Schema.isBetween({ minimum: 0, maximum: 1 }));
export const nonNeg = Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0));
export const positiveInt = Schema.Int.check(Schema.isGreaterThanOrEqualTo(1));
export const unique = <A extends Schema.Top>(item: A) => Schema.Array(item).check(Schema.isUnique());

// Named pieces. A piece with an identifier is exported once under $defs and named by $ref wherever it is used.

/** A sha256 in lowercase hex. */
export const sha = pat("^[0-9a-f]{64}$").annotate({ identifier: "sha", description: "A sha256 in lowercase hex" });
/** A UTC timestamp, to the second or finer. */
export const time = pat("^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\\.[0-9]+)?Z$").annotate({ identifier: "time", description: "A UTC timestamp" });
/** A signal's address: the first 24 hex characters of the sha256 of its canonical JSON (packages/naive/src/core/signal-id.ts). */
export const address = pat("^[0-9a-f]{24}$").annotate({ identifier: "address", description: "A signal's address: the first 24 hex characters of the sha256 of its canonical JSON" });
/** An id that starts with a letter or a digit. */
export const slug = pat("^[a-z0-9][a-z0-9-]*$").annotate({ identifier: "slug" });

/** Where a record came from in the founder's own words (conversation-ref.schema.json). */
export const ConversationRef = Schema.Struct({
  source: Schema.optionalKey(Schema.String.annotate({ description: "The raw source holding the message: conversations-<date>[-n]" })),
  file: Schema.String,
  timestamp: Schema.String,
  sha256: pat("^[0-9a-f]{64}$"),
}).annotate({
  identifier: "conversation-ref",
  title: "Conversation citation",
  description: "Where a record came from in the founder's own words: the transcript file, the message's timestamp and the sha256 of the redacted message, as kept in raw/sources/conversations-<date>/messages.jsonl (naive diagnose)",
});

// Rules across fields. JSON Schema says them with if/then and dependentRequired, which Effect has no builder for, so
// each helper takes the rule once, as data, and gives both the check the decoder runs and the fragment it exports.

/** When a record matches: every key in `has` is present, and each key in `eq` or `in`, where present, takes that value. */
export type Cond = { readonly has?: readonly string[]; readonly eq?: Readonly<Record<string, unknown>>; readonly in?: Readonly<Record<string, readonly unknown[]>> };
/**
 * What then holds: every key in `require` is present, no key in `forbid` is, each key in `eq`, where present, takes that
 * value, and each object in `within`, where present, holds every key listed for it.
 */
export type Then = {
  readonly require?: readonly string[];
  readonly forbid?: readonly string[];
  readonly eq?: Readonly<Record<string, unknown>>;
  readonly within?: Readonly<Record<string, readonly string[]>>;
};

type Obj = Readonly<Record<string, unknown>>;
const holds = (o: Obj, c: Cond): boolean =>
  (c.has ?? []).every((k) => k in o) &&
  Object.entries(c.eq ?? {}).every(([k, v]) => !(k in o) || o[k] === v) &&
  Object.entries(c.in ?? {}).every(([k, vs]) => !(k in o) || vs.includes(o[k]));

const condJson = (c: Cond) => ({
  ...(c.has ? { required: [...c.has] } : {}),
  ...(c.eq || c.in ? { properties: Object.fromEntries([
    ...Object.entries(c.eq ?? {}).map(([k, v]) => [k, { const: v }]),
    ...Object.entries(c.in ?? {}).map(([k, vs]) => [k, { enum: [...vs] }]),
  ]) } : {}),
});

const forbidJson = (keys: readonly string[]) => (keys.length === 1 ? { required: [...keys] } : { anyOf: keys.map((k) => ({ required: [k] })) });

const thenJson = (t: Then) => ({
  ...(t.require ? { required: [...t.require] } : {}),
  ...(t.eq || t.within ? { properties: Object.fromEntries([
    ...Object.entries(t.eq ?? {}).map(([k, v]) => [k, { const: v }]),
    ...Object.entries(t.within ?? {}).map(([k, keys]) => [k, { required: [...keys] }]),
  ]) } : {}),
  ...(t.forbid ? { not: forbidJson(t.forbid) } : {}),
});

/** The first part of `t` a record breaks, or null. Pure. */
const broken = (o: Obj, t: Then, why: string): { path: string[]; issue: string } | null => {
  for (const k of t.require ?? []) if (!(k in o)) return { path: [k], issue: `${why}: ${k} is required` };
  for (const k of t.forbid ?? []) if (k in o) return { path: [k], issue: `${why}: ${k} is not allowed` };
  for (const [k, v] of Object.entries(t.eq ?? {})) if (k in o && o[k] !== v) return { path: [k], issue: `${why}: ${k} must be ${JSON.stringify(v)}` };
  for (const [k, keys] of Object.entries(t.within ?? {})) {
    const inner = o[k];
    if (typeof inner !== "object" || inner === null || Array.isArray(inner)) continue;
    for (const n of keys) if (!(n in inner)) return { path: [k, n], issue: `${why}: ${k}.${n} is required` };
  }
  return null;
};

/**
 * JSON Schema `if`/`then` (and `else`, when given) on an object, written once as data: `test` is the check the decoder
 * runs and `annotations` carry the fragment the schema exports. `why` is the rule in one sentence.
 */
export const rule = (iff: Cond, then: Then, why: string, otherwise?: Then) => ({
  test: (o: Obj): true | { path: string[]; issue: string } => broken(o, holds(o, iff) ? then : otherwise ?? {}, why) ?? true,
  annotations: {
    expected: why,
    toJsonSchema: () => ({ allOf: [{ description: why, if: condJson(iff), then: thenJson(then), ...(otherwise ? { else: thenJson(otherwise) } : {}) }] }),
  },
});

/** A rule as a check on a schema. */
export const when = (iff: Cond, then: Then, why: string, otherwise?: Then) => {
  const r = rule(iff, then, why, otherwise);
  return Schema.makeFilter(r.test, r.annotations);
};

/** JSON Schema dependentRequired: a key that is present needs every key listed for it. */
export const dependentRequired = (deps: Readonly<Record<string, readonly string[]>>) =>
  Schema.makeFilter((o: Obj) => {
    for (const [k, need] of Object.entries(deps)) if (k in o) for (const n of need) if (!(n in o)) return { path: [n], issue: `${n} is required with ${k}` };
    return true;
  }, { expected: "the fields each field depends on", toJsonSchema: () => ({ dependentRequired: Object.fromEntries(Object.entries(deps).map(([k, v]) => [k, [...v]])) }) });
