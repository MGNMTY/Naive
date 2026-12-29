// Every document of this function whose sections all come from its register reads its records from the business's own
// tables, on a real Postgres, and every field a section names reaches the page.
//   node packages/naive/src/functions/capabilities/documents-on-tables-test.ts
//
// One record of each type is filled from its own schema, each text value naming the field it stands in, so a column
// that is dropped, misnamed or read from the wrong list is named by the field that is not on the page. No business is
// made up: the values say only where they came from.
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { fieldsOf } from "../../checks/check-document-fetching.ts";
import { NodeFs } from "../../core/effect/fs.ts";
import { documentFrom } from "../../engine/document-records.ts";
import { recordPaths, recordTypesOf } from "../../engine/document-sources.ts";
import { catalog } from "../../engine/documents.ts";
import { readSchema } from "../../records/index.ts";
import { validateValue } from "../../records/validate.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Session } from "../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)?.slice(0, 600)}`); }
};

type Shape = {
  readonly type?: string | readonly string[]; readonly enum?: readonly unknown[]; readonly const?: unknown; readonly format?: string; readonly pattern?: string;
  readonly minimum?: number; readonly items?: Shape; readonly properties?: Readonly<Record<string, Shape>>;
  readonly anyOf?: readonly Shape[]; readonly oneOf?: readonly Shape[];
};
/** One value a schema allows, a text naming the path it stands at, so the page shows which field it came from. */
const filled = (s: Shape, at: string): unknown => {
  if (s.const !== undefined) return s.const;
  if (s.enum) return s.enum[0];
  const either = s.anyOf ?? s.oneOf;
  if (either && !s.type) return filled(either[0] ?? {}, at);
  const type = Array.isArray(s.type) ? s.type.find((t: string) => t !== "null") : s.type;
  if (type === "object") return Object.fromEntries(Object.entries(s.properties ?? {}).map(([k, v]) => [k, filled(v, `${at}-${k}`)]));
  if (type === "array") return [filled(s.items ?? {}, at)];
  if (type === "number" || type === "integer") return s.minimum ?? 0;
  if (type === "boolean") return true;
  if (s.format === "date") return "2026-01-02";
  if (s.format === "date-time") return "2026-01-02T03:04:05Z";
  if (s.pattern === "^[A-Z]{3}$") return "USD";
  const slug = at.replace(/[^a-z0-9]+/g, "-");
  if (s.pattern === undefined || new RegExp(s.pattern).test(slug)) return slug;
  return s.pattern.startsWith("^[0-9]+") ? "13.1.3" : slug;
};
/** Every text the value holds at a field path, so a list and a list inside a list both count. */
const at = (value: unknown, path: string): readonly unknown[] =>
  path.split(".").reduce<readonly unknown[]>((found, step) => found.flatMap((v) => {
    const one = typeof v === "object" && v !== null ? (v as Readonly<Record<string, unknown>>)[step.replace("[]", "")] : undefined;
    return Array.isArray(one) ? one : one === undefined ? [] : [one];
  }), [value]);

const B = "magnanimity";
const types = recordPaths();
const kinds = catalog().kinds.filter((k) => k.function === "capabilities" && k.sections.every((s) => s.from?.startsWith("capabilities/")));
const read = [...new Set(kinds.flatMap((k) => k.sections.flatMap((s) => recordTypesOf(s.from ?? "", types))))].sort();
/** One record of a type with every field filled, under its own id and in the business it is written to. */
const example = (type: string) => {
  const value = filled(readSchema(type) as Shape, type) as Readonly<Record<string, unknown>>;
  return { ...value, id: `the-${type}`, ...("venture" in value ? { venture: B } : {}) };
};
const records = new Map(read.map((type) => [type, example(type)] as const));
ok("the documents read every record type this function keeps for them", JSON.stringify(read) === JSON.stringify([
  "benchmark-comparison", "knowledge-article", "metric", "metric-reading", "postmortem", "process", "project", "project-stakeholder-register",
]), read);
for (const [type, value] of records) {
  const checked = validateValue(`${type}.schema.json`, value);
  ok(`a ${type} with every field filled fits its schema`, checked.status === 0, checked.stdout + checked.stderr);
}

const DB = `naive_capability_docs_${process.pid}`, OWNER = "naive_docs_owner", KEY = "test-key-founder";
const pg = await startPostgres();
const server = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")) }));
await server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`)));
await server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(`create database ${DB} owner ${OWNER}`)));
const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }), NodeFs));
await owner.runPromise(makeTables);
await owner.runPromise(makeRecordTables);
await owner.runPromise(found({
  business: { id: B, name: "Magnanimity" },
  people: [{ id: `${B}-founder`, name: "Test founder", role: "owner", key: KEY, aiKey: "test-key-founders-ai" }],
  rights: { owner: { "*": ["read", "write", "approve"] } },
  gated: [],
}));
const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", DB)) }))));
type Needs = "naive/BusinessRecords" | SqlClient.SqlClient;
const as = <A, E>(work: (_r: typeof Records.Service, _s: Session) => Effect.Effect<A, E, Needs>) => app.runPromise(Effect.gen(function* () {
  const r = yield* Records;
  return yield* work(r, yield* r.connect(KEY));
}).pipe(Effect.orDie));
const copy = (id: string) => as((_r, s) => documentFrom(s, id, { at: "2026-01-02T03:00:00Z", business: "Magnanimity" }));

for (const k of kinds) {
  const empty = await copy(k.id);
  ok(`${k.title}: with no records nothing is cited and nothing is filled in`, empty.cited.length === 0 && empty.missing.length > 0, empty.missing);
}
for (const [type, value] of records) {
  await as((r, s) => r.change(s, { type, id: value.id, base: 0, value: value as never, reads: [], task: "write" }));
}
for (const k of kinds) {
  const made = await copy(k.id);
  ok(`${k.title}: every section finds its record`, made.missing.length === 0 && made.withheld.length === 0, { missing: made.missing, withheld: made.withheld });
  const lost = k.sections.flatMap((s) => fieldsOf(s).flatMap((f) => recordTypesOf(s.from ?? "", types).flatMap((type) => {
    const values = at(records.get(type), f);
    return values.length > 0 && values.every((v) => made.markdown.includes(typeof v === "boolean" ? "Yes" : String(v))) ? [] : [`${s.id}: ${type}.${f}`];
  })));
  ok(`${k.title}: every field its sections name is on the page`, lost.length === 0, lost);
  ok(`${k.title}: it cites the version it was made of`, made.cited.length > 0 && made.cited.every((c) => c.n === 1), made.cited);
}

console.log(`${pass} passed, ${fail} failed`);
await app.dispose(); await owner.dispose(); await server.dispose(); pg.stop();
process.exit(fail ? 1 : 0);
