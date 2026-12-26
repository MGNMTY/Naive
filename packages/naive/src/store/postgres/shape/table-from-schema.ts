/**
 * A record type's table, worked out from its JSON Schema, so that nothing is kept in step by hand.
 *
 * `version` stays the one place a record is written and the whole history (EE-546). This makes the
 * second half: one table per record type holding what is true now, with real columns, so a question
 * an element asks can be filtered, joined, counted and indexed in SQL rather than read back as JSON.
 *
 * Pure: no files, no database, no failure. The caller runs the SQL.
 */

/** What a field becomes in Postgres. A field with no column is still kept, in the row's `rest`. */
export type Column = {
  readonly field: string;
  readonly name: string;
  readonly type: "text" | "numeric" | "boolean" | "timestamptz" | "date" | "text[]" | "jsonb";
  readonly required: boolean;
};

export type Table = {
  readonly type: string;
  readonly name: string;
  readonly columns: readonly Column[];
  /** Fields left in `rest`: nothing is dropped. */
  readonly inRest: readonly string[];
};

type Field = {
  readonly type?: string | readonly string[];
  readonly format?: string;
  readonly enum?: readonly unknown[];
  readonly items?: { readonly type?: string };
};

type Schema = {
  readonly properties?: Readonly<Record<string, Field>>;
  readonly required?: readonly string[];
};

/** Postgres folds unquoted names to lower case, and a few field names are its own words. */
const RESERVED = new Set(["for", "from", "to", "end", "order", "group", "user", "default", "references", "do", "all"]);

const columnName = (field: string): string => {
  const plain = field.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();
  return RESERVED.has(plain) ? `${plain}_` : plain;
};

const oneOf = (t: Field["type"]): string | undefined =>
  typeof t === "string" ? t : Array.isArray(t) ? t.find((x) => x !== "null") : undefined;

const columnType = (f: Field): Column["type"] | undefined => {
  if (f.enum) return "text";
  const t = oneOf(f.type);
  if (t === "string") return f.format === "date-time" ? "timestamptz" : f.format === "date" ? "date" : "text";
  if (t === "number" || t === "integer") return "numeric";
  if (t === "boolean") return "boolean";
  if (t === "array" && f.items?.type === "string") return "text[]";
  return undefined;
};

/**
 * The table for one record type. `id`, `business` and the two clocks are added by the caller's
 * template, not taken from the schema, so a schema cannot rename them.
 */
export const tableFor = (type: string, schema: Schema): Table => {
  const props = schema.properties ?? {};
  const required = new Set(schema.required ?? []);
  const columns: Column[] = [];
  const inRest: string[] = [];
  for (const [field, f] of Object.entries(props)) {
    if (field === "$schema" || field === "id") continue;
    const kind = columnType(f);
    if (kind === undefined) { inRest.push(field); continue; }
    columns.push({ field, name: columnName(field), type: kind, required: required.has(field) });
  }
  return { type, name: type.replace(/-/g, "_"), columns, inRest };
};

/**
 * The SQL for a table. Every row carries the business (the second lock, kept even with one database
 * per business), the version it came from, and both clocks: `known` is when we learned it, kept by
 * the database; `during` is when the fact itself holds, which a person can date. `during` is an
 * application-time period, so two rows for one record can never cover the same day: Postgres itself
 * refuses the overlap. That needs btree_gist, which Neon offers on every version from 14.
 */
export const tableSql = (t: Table): string => {
  const lines = [
    "  business text not null",
    "  , id text not null",
    "  , n bigint not null",
    "  , known tstzrange not null default tstzrange(now(), null)",
    "  , during daterange not null default daterange(null, null)",
    ...t.columns.map((c) => `  , ${c.name} ${c.type}${c.required ? " not null" : ""}`),
    "  , rest jsonb not null default '{}'::jsonb",
    "  , primary key (business, id, during without overlaps)",
  ];
  return `create table if not exists ${t.name} (\n${lines.join("\n")}\n);`;
};

/** Everything a reader needs before the tables load. */
export const needsExtensions: readonly string[] = ["btree_gist"];
