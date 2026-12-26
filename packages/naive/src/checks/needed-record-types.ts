// A record type a function's register still needs, held against the data model, the schemas and the register.
//
// A function's document control register (functions/<name>/document-contents.json) names, for each content no record
// holds, the record type that would hold it. A few contents name none, because no existing type can hold them.
// A specification of the types those contents need says, per type, its class, the activity that writes it, the
// fields its schema must define and the register contents those fields hold. The four rules here say what of that
// is not true yet. They are pure: a test hands them the data model's types, a way to ask a schema for a field path
// and the register's rows, so each rule can be broken on a copy.
//
// It has no command of its own. Each function's acceptance test (needed-record-types-<function>-test.ts) holds its
// specification and runs these rules on the repository as it stands; needed-record-types-test.ts breaks each rule.
//
// What it does not prove: that a field means what the register's content asks, only that the schema defines it and
// that the register says the content is held by it. check-document-contents.ts proves the register tells the truth.

import type { Row } from "./check-document-contents.ts";

/** The classes a stored record type may have. A computed figure has no type, so `derived` is not one of them. */
export type StoredClass = "master" | "transactional" | "reference";

/** One content of one activity's document, and the fields of the needed type that will hold it. */
export type Held = {
  readonly activity: string;
  /** The content, word for word as the register's row states it. */
  readonly item: string;
  /** The field paths inside the needed type that hold it. */
  readonly fields: readonly string[];
};

/** One record type the register needs and the data model lacks. */
export type Needed = {
  readonly id: string;
  /** The function that owns it, a departments.json id. */
  readonly function: string;
  readonly data: StoredClass;
  /** The activity of the owning function that writes it, by APQC hierarchy id. */
  readonly writer: string;
  /** The field paths its schema must define, as the register writes them: `criteria[].weight`. */
  readonly fields: readonly string[];
  /** Figures worked out on read. Its schema must not define them, because a computation is stored nowhere. */
  readonly computed: readonly string[];
  readonly holds: readonly Held[];
};

/** A record type as the data model states it. */
export type TypeEntry = { readonly id: string; readonly function?: string | null | undefined; readonly data?: string | undefined };

/** Whether a record type's schema defines a field path. */
export type Defines = (type: string, path: string) => boolean;

/** What is wrong with the specification itself: a held content must rest on fields the type is specified to have. */
export const specProblems = (n: Needed): string[] => {
  const out: string[] = [];
  const fields = new Set(n.fields);
  for (const c of n.computed) if (fields.has(c)) out.push(`${n.id}: ${c} is both a field and a computed figure`);
  if (n.holds.length === 0) out.push(`${n.id}: it holds no content of the register, so the register does not need it`);
  for (const h of n.holds) {
    if (h.fields.length === 0) out.push(`${n.id}: ${h.activity} "${h.item}" names no field`);
    for (const f of h.fields) if (!fields.has(f)) out.push(`${n.id}: ${h.activity} "${h.item}" rests on ${f}, which is not one of its fields`);
  }
  return out;
};

/** Rule 1: the data model has the type, owned by its function, with its class. */
export const modelProblems = (n: Needed, types: readonly TypeEntry[]): string[] => {
  const entry = types.find((t) => t.id === n.id);
  if (!entry) return [`${n.id}: the data model has no record type of that name`];
  const out: string[] = [];
  if ((entry.function ?? null) !== n.function) out.push(`${n.id}: owned by ${entry.function ?? "no function"}, not by ${n.function}`);
  if (entry.data !== n.data) out.push(`${n.id}: its class is ${entry.data ?? "not stated"}, not ${n.data}`);
  return out;
};

/** Rule 2: its schema defines every field, and stores no computed figure. */
export const schemaProblems = (n: Needed, defines: Defines): string[] => [
  ...n.fields.filter((f) => !defines(n.id, f)).map((f) => `${n.id}: its schema does not define ${f}`),
  ...n.computed.filter((f) => defines(n.id, f)).map((f) => `${n.id}: its schema stores ${f}, which is worked out on read`),
];

/** Rule 3: the activity that writes it says so, and the type it names exists. An owed name writes nothing. */
export const writerProblems = (n: Needed, rows: readonly Row[], types: readonly TypeEntry[]): string[] => {
  const row = rows.find((r) => r.activity === n.writer);
  if (!row) return [`${n.id}: its writer ${n.writer} has no row in the register`];
  if (!row.writes.includes(n.id)) return [`${n.id}: ${n.writer} ${row.name} writes ${row.writes.length ? row.writes.join(", ") : "nothing"}, not ${n.id}`];
  if (!types.some((t) => t.id === n.id)) return [`${n.id}: ${n.writer} ${row.name} names it, and no record type of that name exists to write`];
  return [];
};

/** Rule 4: each register content it was specified to hold is held, by its fields. */
export const heldProblems = (n: Needed, rows: readonly Row[]): string[] => {
  const out: string[] = [];
  for (const h of n.holds) {
    const at = `${h.activity} "${h.item}"`;
    const item = rows.find((r) => r.activity === h.activity)?.contents.find((i) => i.item === h.item);
    if (!item) { out.push(`${at}: the register has no such content`); continue; }
    if (item.state !== "held") out.push(`${at}: is ${item.state}, not held`);
    for (const f of h.fields) if (!item.fields.includes(`${n.id}.${f}`)) out.push(`${at}: is not held by ${n.id}.${f}`);
  }
  return out;
};
