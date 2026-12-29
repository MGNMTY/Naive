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
  /** Whether the record may say it is empty (`null`). A field that is required and may be empty has to be there all the same. */
  readonly mayBeEmpty: boolean;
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
  /** Another schema by file name, such as `audience.schema.json`. A field can name its kind that way. */
  readonly $ref?: string;
  readonly format?: string;
  readonly enum?: readonly unknown[];
  readonly items?: { readonly type?: string };
};

type Schema = {
  readonly properties?: Readonly<Record<string, Field>>;
  readonly required?: readonly string[];
};

/**
 * Postgres folds an unquoted name to lower case, and refuses its own reserved words as a column name. A field named
 * `for`, `case` or `primary` is real (survey-response has `case`, icp has `primary`), so such a name gets a trailing
 * underscore rather than a quoted column, which would make every query that reads it quote it too. A field that
 * collides with a column of ours, such as `business`, moves aside the same way: ours decides. ./column-names-test.ts
 * tries every word Postgres knows.
 */
const RESERVED = new Set("all analyse analyze and any array as asc asymmetric both case cast check collate column constraint create current_catalog current_date current_role current_time current_timestamp current_user default deferrable desc distinct do else end except false fetch for foreign from grant group having in initially intersect into lateral leading limit localtime localtimestamp not null offset on only or order placing primary references returning select session_user some symmetric system_user table then to trailing true union unique user using variadic when where window with authorization binary collation concurrently cross current_schema freeze full ilike inner is isnull join left like natural notnull outer overlaps right similar tablesample verbose".split(" "));
const OURS = new Set("business id n known during rest".split(" "));

const columnName = (field: string): string => {
  const plain = field.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();
  return RESERVED.has(plain) || OURS.has(plain) ? `${plain}_` : plain;
};

const oneOf = (t: Field["type"]): string | undefined =>
  typeof t === "string" ? t : Array.isArray(t) ? t.find((x) => x !== "null") : undefined;

const mayBeEmpty = (f: Field): boolean => (Array.isArray(f.type) && f.type.includes("null")) || f.enum?.includes(null) === true;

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
 * A record type whose table cannot take the type's own name. `consent` is also the table a guest's yes to being recorded
 * will be kept in (EE-563), and one database cannot hold two tables of one name. The two are one kind of fact, so this
 * line goes when a guest's answer is kept as a consent record.
 */
const TABLE_NAMES: Readonly<Record<string, string>> = { consent: "consent_answer" };

/**
 * The table for one record type. `id`, `business` and the two clocks are added by the caller's
 * template, not taken from the schema, so a schema cannot rename them.
 */
export const tableFor = (type: string, schema: Schema, named?: (file: string) => Schema | undefined): Table => {
  const props = schema.properties ?? {};
  const required = new Set(schema.required ?? []);
  const columns: Column[] = [];
  const inRest: string[] = [];
  for (const [field, f] of Object.entries(props)) {
    if (field === "$schema" || field === "id") continue;
    // A field can name its kind by pointing at another schema (`audience.schema.json`). When that schema is a plain
    // string or a list of words, the field is as much a column as if it had been written out here, so it is resolved
    // rather than left whole in `rest`, where no question could reach it.
    const pointed = f.$ref && named ? named(f.$ref) : undefined;
    const says = f.type === undefined && f.enum === undefined && pointed ? (pointed as Field) : f, kind = columnType(says);
    if (kind === undefined) { inRest.push(field); continue; }
    const name = columnName(field);
    // Two fields can only ask for one column name, such as `for` and `for_`. The first keeps it and the second is kept
    // whole in `rest`, because quietly running them together would lose one of them.
    if (columns.some((c) => c.name === name)) { inRest.push(field); continue; }
    columns.push({ field, name, type: kind, required: required.has(field), mayBeEmpty: mayBeEmpty(says) });
  }
  return { type, name: TABLE_NAMES[type] ?? type.replace(/-/g, "_"), columns, inRest };
};

/**
 * The SQL for a table. Every row carries the business (the second lock, kept even with one database per business),
 * the version it came from, and when we learned it, which the database keeps.
 *
 * `dated` adds the second clock: `during`, when the fact itself holds, which a person can date. It is an
 * application-time period, so two rows for one record can never cover the same day: Postgres itself refuses the
 * overlap. It needs btree_gist, and Postgres 18, and a plain foreign key cannot point at a table that has it, which is
 * why only a record type whose fact a person dates asks for it.
 */
export const tableSql = (t: Table, dated = false): string => {
  const lines = [
    "  business text not null",
    "  , id text not null",
    "  , n bigint not null",
    "  , known timestamptz not null default now()",
    ...(dated ? ["  , during daterange not null default daterange(null, null)"] : []),
    ...t.columns.map((c) => `  , ${c.name} ${c.type}${c.required && !c.mayBeEmpty ? " not null" : ""}`),
    "  , rest jsonb not null default '{}'::jsonb",
    dated ? "  , primary key (business, id, during without overlaps)" : "  , primary key (business, id)",
  ];
  return `create table if not exists ${t.name} (\n${lines.join("\n")}\n);`;
};

/** Everything a dated table needs before it loads. */
export const needsExtensions: readonly string[] = ["btree_gist"];

/** How a field of the record's value is read back out of it, for the copy that fills the table. */
export const readsField = (c: Column, from = "new.value"): string => {
  const value = `to_jsonb(${from})`;
  const at = `${value} -> ${quote(c.field)}`;
  // An empty list is an empty list. `array_agg` over no rows gives null, which would make a record that says "it does
  // nothing" look like a record that never said. A field the record leaves out, or says is empty, is null.
  if (c.type === "text[]") return `case when jsonb_typeof(${at}) = 'array' then coalesce((select array_agg(x) from jsonb_array_elements_text(${at}) x), '{}'::text[]) end`;
  const out = `${value} ->> ${quote(c.field)}`;
  return c.type === "text" ? out : `(${out})::${c.type}`;
};

const quote = (s: string): string => `'${s.replace(/'/g, "''")}'`;

/** What a table's copy asks before it writes: a column cannot tell a field that is empty from one that was left out. */
const leftOut = (t: Table): readonly string[] => t.columns.filter((c) => c.required && c.mayBeEmpty).map((c) =>
  `  if not to_jsonb(new.value) ? ${quote(c.field)} then raise exception 'a ${t.type} has to say its ${c.field}, also when it is empty' using errcode = 'not_null_violation'; end if;`);

/**
 * The copy that fills the table: after a version of this type is kept, its newest value becomes the row. The table is
 * never written by anything else, so what is true now can never disagree with the history. It fires on an update of a
 * version as well, because erasing a person's details rewrites the versions in place, and the row has to lose them too.
 */
export const copyStatements = (t: Table): readonly string[] => {
  const names = t.columns.map((c) => c.name);
  const values = t.columns.map((c) => readsField(c));
  const rest = restOf(t, "new.value");
  return [
    [
    `create or replace function copy_${t.name}() returns trigger language plpgsql security definer set search_path = public, pg_temp as $copy$`,
    "begin",
    "  perform set_config('naive.engine', 'yes', true);",
    ...leftOut(t),
    `  insert into ${t.name} (business, id, n, known, ${names.join(", ")}, rest)`,
    `  values (new.business, new.id, new.n, now(), ${values.join(", ")}, ${rest})`,
    `  on conflict (business, id) do update set n = excluded.n, known = excluded.known, rest = excluded.rest${names.map((n) => `, ${n} = excluded.${n}`).join("")}`,
    `  where ${t.name}.n <= excluded.n;`,
    "  return new;",
    "end $copy$;",
  ].join("\n"),
    `drop trigger if exists fill_${t.name} on version;`,
    `create trigger fill_${t.name} after insert or update on version for each row when (new.type = ${quote(t.type)}) execute function copy_${t.name}();`,
  ];
};

/**
 * The copy that fills a dated table, where the record's own history is the table. A master record is edited, so every
 * version keeps the period it held: the open period closes on the day the next version is written, and the new one opens
 * from that day. A second write on the same day replaces that day's row, because a period is a day and the day's last
 * value is the day's value. A later version touches nothing earlier, which is the one thing an `update` cannot promise
 * (`docs/master/B7-ownership-and-master-records/models/dated-master-record/README.md`).
 *
 * The day comes from the version's own clock, so a record holds from the day it was written. Backdating a fact to the
 * day it really started is not built: it needs a date on the write, which `version` has no field for.
 */
export const datedCopyStatements = (t: Table): readonly string[] => {
  const names = t.columns.map((c) => c.name);
  const values = t.columns.map((c) => readsField(c));
  const rest = restOf(t, "new.value");
  return [
    [
      `create or replace function copy_${t.name}() returns trigger language plpgsql security definer set search_path = public, pg_temp as $copy$`,
      "declare day date := new.at::date;",
      "begin",
      "  perform set_config('naive.engine', 'yes', true);",
      ...leftOut(t),
      "  -- A version that is there already keeps its period. Erasing rewrote its words, so its own row takes them over, in an earlier period too.",
      "  if tg_op = 'UPDATE' then",
      `    update ${t.name} set known = now(), rest = ${rest}${names.map((n, i) => `, ${n} = ${values[i]}`).join("")} where business = new.business and id = new.id and n = new.n;`,
      "    return new;",
      "  end if;",
      "  -- A version that is not the newest changes nothing: the newest version is the record.",
      `  if exists (select 1 from ${t.name} where business = new.business and id = new.id and n > new.n) then return new; end if;`,
      "  -- The day's last value is the day's value.",
      `  delete from ${t.name} where business = new.business and id = new.id and upper_inf(during) and lower(during) >= day;`,
      "  -- The period the version before it held closes on this day.",
      `  update ${t.name} set during = daterange(lower(during), day)`,
      "   where business = new.business and id = new.id and upper_inf(during) and lower(during) < day;",
      `  insert into ${t.name} (business, id, n, known, during, ${names.join(", ")}, rest)`,
      `  values (new.business, new.id, new.n, now(), daterange(day, null), ${values.join(", ")}, ${rest});`,
      "  return new;",
      "end $copy$;",
    ].join("\n"),
    `drop trigger if exists fill_${t.name} on version;`,
    `create trigger fill_${t.name} after insert or update on version for each row when (new.type = ${quote(t.type)}) execute function copy_${t.name}();`,
  ];
};

/**
 * Makes every period of a dated table again from the history alone: one row per version, each closing where the next
 * one opens, the last left open. Two versions written on one day leave one row, the later one. Like the undated refill,
 * this is what says the table is only ever a copy.
 */
export const datedRefillStatements = (t: Table): readonly string[] => {
  const names = t.columns.map((c) => c.name);
  const values = t.columns.map((c) => readsField(c, "v.value"));
  return [
    "select set_config('naive.engine', 'yes', true)",
    `delete from ${t.name}`,
    `insert into ${t.name} (business, id, n, known, during, ${names.join(", ")}, rest)
     select v.business, v.id, v.n, now(), daterange(v.day, lead(v.day) over (partition by v.business, v.id order by v.day)), ${values.join(", ")}, ${restOf(t, "v.value")}
     from (
       select distinct on (business, id, at::date) business, id, n, value, at::date as day
       from version where type = ${quote(t.type)}
       order by business, id, at::date, n desc
     ) v`,
  ];
};

const restOf = (t: Table, from: string): string => t.inRest.length === 0 ? "'{}'::jsonb"
  : `coalesce((select jsonb_object_agg(k, v) from jsonb_each(to_jsonb(${from})) as e(k, v) where k in (${t.inRest.map(quote).join(", ")})), '{}'::jsonb)`;

/**
 * Makes every row of the table again from the history alone. The table is only ever a copy, so it must be possible to
 * throw it away and get it back; this is what says so. It marks itself as the engine, because `version` is forced.
 */
export const refillStatements = (t: Table): readonly string[] => {
  const names = t.columns.map((c) => c.name);
  const values = t.columns.map((c) => readsField(c, "v.value"));
  return [
    "select set_config('naive.engine', 'yes', true)",
    `delete from ${t.name}`,
    `insert into ${t.name} (business, id, n, known, ${names.join(", ")}, rest)
     select v.business, v.id, v.n, now(), ${values.join(", ")}, ${restOf(t, "v.value")}
     from version v
     join (select business, id, max(n) as n from version where type = ${quote(t.type)} group by 1, 2) newest
       on newest.business = v.business and newest.id = v.id and newest.n = v.n
     where v.type = ${quote(t.type)}`,
  ];
};

/**
 * What a table of a business that already holds records is missing, when its record type has gained a field. A column is
 * only ever added, never dropped or changed, so no record loses anything; what a dropped field leaves behind stays in
 * its column until the record is written again.
 */
export const addedColumns = (t: Table, has: readonly string[]): readonly string[] => {
  const there = new Set(has);
  return t.columns.filter((c) => !there.has(c.name)).map((c) => `alter table ${t.name} add column ${c.name} ${c.type}`);
};

/** The same, as one piece of text to read or to put in a migration file. */
export const copySql = (t: Table): string => copyStatements(t).join("\n");
