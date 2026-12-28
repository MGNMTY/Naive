// The record type catalog: each function module may keep `record-types.json` beside its manifest, listing record types
// it owns as data (F-record-types of the debt program). One generator, packages/naive/importers/record-catalog.ts, turns every entry into
// the files a record type needs: its schema with its lifecycle, its data-model entry, its route, its need-now priors,
// its place in the owning package's manifest and a thin record generator. The catalog is the one place such a type is
// defined; the generated files carry no hand edits, and `node packages/naive/importers/record-catalog.ts --check` fails when one is stale.
//
// Everything here is pure: the script reads the files and writes what these functions return.


/** One lifecycle shape: its states, where a record starts, which states absorb, and its rows. */
export type LifecycleShape = {
  start: string;
  absorbing: string[];
  /** Each state's stage, the word every surface reads. */
  stages: Record<string, "proposed" | "open" | "done" | "gone">;
  /** Each event's rule in one sentence, which a refusal prints. */
  why: Record<string, string>;
  rows: { event: string; from: string; to: string; who: "person" | "code-or-person" | "system"; system?: string }[];
};

/** A JSON Schema fragment, as the catalog carries it. */
export type SchemaFragment = Record<string, unknown>;

/** One record type in a function's catalog. */
export type CatalogEntry = {
  id: string;
  title: string;
  description: string;
  /** The logical folder its records sit in, one file per record (`<folder>/<id>.json`); also its route. */
  folder: string;
  data: "master" | "reference" | "transactional";
  /** A lifecycle shape from the catalog's shapes, or null for a dated fact that is appended and never moved. */
  lifecycle: string | null;
  standard: string;
  properties: Record<string, SchemaFragment>;
  required?: string[];
  /** Fields of which a record needs at least one, such as the plan of either kind an exercise drills. None of them is in `required`. */
  at_least_one_of?: string[];
  /** The fields that name another record. checked_by is a narrower check that already follows the field; without it, nameCheck (record-references.ts) names the shared one. */
  refs?: { field: string; to: string; checked_by?: string }[];
  decision_class?: string;
  writer?: "function" | "person";
  /** Of record or mirrored (EE-390); left out while the type does not declare one yet. */
  source_role?: "of-record" | "mirrored";
  /** The drafts only a person writes for this type, by event name: where its build contract gives a person a draft its shape gives code. */
  person_events?: string[];
  /** The person's events of its lifecycle Naive's own code may fire for this type too, by event name: where its build contract names code as their sender. */
  code_events?: string[];
  /** By state: the fields nobody has approved yet there, which Naive's own code may still write. */
  still_open?: Record<string, string[]>;
  /** The version of its fields, from 2 on; left out for the first. A breaking change raises it and adds a migration (record-migrations.ts). */
  version?: number;
  need_now: Record<"discovery" | "validation" | "beachhead" | "scale" | "platform", number>;
  why: string;
};

/** A function's record-types.json. */
export type Catalog = { function: string; types: CatalogEntry[] };

/** The shared lifecycle shapes, model-checked once each under TLC (docs/master/D2-element-and-record-type-modules-in-effect/models/record-types/). */
export type Shapes = Record<string, LifecycleShape>;

/** Every state a shape names. */
export const statesOf = (s: LifecycleShape): string[] =>
  [...new Set([s.start, ...s.rows.flatMap((r) => [r.from, r.to])])];

/** The fields every catalog record carries before its own. */
const COMMON = (e: CatalogEntry, shape: LifecycleShape | null): Record<string, SchemaFragment> => ({
  venture: { type: "string", description: "The business this record belongs to" },
  id: { type: "string", pattern: "^[a-z0-9-]+$" },
  ...(shape ? { status: { enum: statesOf(shape), description: `Where it stands in the ${e.lifecycle} lifecycle; it starts ${shape.start} and moves only along that lifecycle's rows` } } : {}),
});

/**
 * An event's rule as a refusal prints it. A shape words a draft as code's or a person's, so where `person_events`
 * keeps that draft for a person the sentence says so too.
 */
const saidOf = (said: string, personOnly: boolean): string => (personOnly
  ? said.replace(/ once [^;]+; Naive's code may [^.]+ too\.$/, ".").replace(/^Naive's (own )?code or a person /, "Only a person ")
  : said);

/** The outside system whose report makes every move of a shape, or null when somebody in the box makes one. */
const reporterOf = (shape: LifecycleShape): string | null => {
  const systems = new Set(shape.rows.map((r) => (r.who === "system" ? r.system ?? "naive:evidence" : null)));
  return systems.size === 1 ? [...systems][0]! : null;
};

/**
 * The record type's transitions block (lifecycle-catalog.schema.json#/$defs/block of lever V1): the shape's own states,
 * events and moves, so the kinds generator makes it a node kind on the one machine. A record is written first into the
 * shape's start state by Naive's code or a person, and an agent's attempt is held (EE-348, the build contracts' senders).
 * An event whose rows differ in who fires them is split: the draft's rows take the name `<event>-<from>`, since a block
 * names one firer per event. `person_events` keeps a draft for a person alone, and `code_events` lets Naive's own code
 * fire a person's event as well as a person, never an agent. Where one outside system reports every move, its report
 * also writes the record first: nobody in the box writes a copy (EE-390).
 */
export function blockOf(e: CatalogEntry, shape: LifecycleShape): SchemaFragment {
  const whoOf = new Map<string, Set<string>>();
  for (const r of shape.rows) whoOf.set(r.event, (whoOf.get(r.event) ?? new Set()).add(r.who));
  const nameOf = (r: LifecycleShape["rows"][number]) => (whoOf.get(r.event)!.size > 1 && r.who === "code-or-person" ? `${r.event}-${r.from}` : r.event);
  const byOf = (name: string, who: string) => (e.person_events?.includes(name) ? "person" : e.code_events?.includes(name) ? "code-or-person" : who);
  const reported = (system: string, why: string): SchemaFragment => ({ class: "observation", by: { system }, agent: "refuse", refuse_rule: "wrong-party", why });
  const reporter = reporterOf(shape);
  const events: Record<string, SchemaFragment> = {
    create: reporter !== null ? reported(reporter, shape.why.create ?? `only a report from outside writes {id} first as ${shape.start}`)
      : byOf("create", "code-or-person") === "person"
      ? { class: "act", by: "person", agent: "hold", why: `only a person writes {id} first as ${shape.start}` }
      : { class: "act", by: "code-or-person", agent: "hold", why: `Naive's code or a person writes {id} first as ${shape.start}` },
  };
  for (const r of shape.rows) {
    const name = nameOf(r);
    if (events[name]) continue;
    const personOnly = shape.rows.some((x) => x.event === r.event && e.person_events?.includes(nameOf(x)));
    const said = saidOf(shape.why[r.event] ?? `${r.event} moves {id}`, personOnly);
    const why = e.code_events?.includes(name) ? said.replace(/^Only a person /, "Naive's code or a person ") : said;
    events[name] = r.who === "system"
      ? reported(r.system ?? "naive:evidence", why)
      : { class: "act", by: byOf(name, r.who), agent: "hold", why };
  }
  const states: Record<string, SchemaFragment> = {};
  for (const st of statesOf(shape)) states[st] = { stage: shape.stages[st], ...(shape.absorbing.includes(st) ? { absorbing: true } : {}), ...(e.still_open?.[st] ? { still_open: e.still_open[st] } : {}) };
  return {
    field: "status",
    says: `${e.title} follows the ${e.lifecycle} lifecycle`,
    default: shape.start,
    states,
    events,
    moves: [{ from: "absent", on: "create", to: shape.start }, ...shape.rows.map((r) => ({ from: r.from, on: nameOf(r), to: r.to }))],
  };
}

/** The record type's schema, written to packages/naive/src/records/<id>.schema.json. */
export function schemaOf(e: CatalogEntry, shapes: Shapes): SchemaFragment {
  const shape = e.lifecycle ? shapes[e.lifecycle] ?? null : null;
  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: `${e.id}.schema.json`,
    ...(e.version ? { "x-schema-version": e.version } : {}),
    title: e.title,
    description: `${e.description} At <business>/${e.folder}/<id>.json (${e.standard}).`,
    type: "object",
    required: ["id", ...(e.required ?? []).filter((r) => r !== "id")],
    ...(e.at_least_one_of ? { anyOf: e.at_least_one_of.map((field) => ({ required: [field] })) } : {}),
    additionalProperties: false,
    properties: { ...COMMON(e, shape), ...e.properties, updated: { type: "string", format: "date", description: "When it last changed" } },
    ...(shape ? { transitions: [blockOf(e, shape)] } : {}),
  };
}

export const CATALOG_PATH = (fn: string): string => `packages/naive/src/functions/${fn}/record-types.json`;

/** The record type's data-model entry. */
export function dataModelEntryOf(e: CatalogEntry, fn: string | null, layer: string): Record<string, unknown> {
  return {
    id: e.id,
    layer,
    function: fn,
    level: "venture",
    data: e.data,
    schema: `packages/naive/src/records/${e.id}.schema.json`,
    generator: `packages/naive/src/engine/generators/${e.id}.ts`,
    ...(e.writer ? { writer: e.writer } : {}),
    route: e.folder,
    catalog: CATALOG_PATH(fn ?? "shared"),
    paths: [`instance/**/${e.folder}/*.json`, `packages/naive/src/records/examples/**/${e.folder}/*.json`],
    refs: (e.refs ?? []).map((r) => ({ field: r.field, to: r.to, checked_by: r.checked_by ?? null })),
    note: e.description,
    ...(e.decision_class ? { decision_class: e.decision_class } : {}),
    ...(e.source_role ? { source_role: e.source_role } : {}),
  };
}

/** The thin record generator beside the schema (EE-099). */
export const generatorOf = (e: CatalogEntry, fn: string): string =>
  `// Record generator for ${e.title.toLowerCase()} (${e.standard}), generated from ${CATALOG_PATH(fn)} by packages/naive/importers/record-catalog.ts.\n` +
  `import { cli } from "./generate.ts";\nimport { catalogGenerator } from "./catalog-record.ts";\n\n` +
  `const gen = catalogGenerator(${JSON.stringify(e.id)});\nexport const { record, describe, draft } = gen;\n\n` +
  `if (import.meta.url === \`file://\${process.argv[1]}\`) process.exitCode = await cli(gen);\n`;

/** Problems with one catalog before anything is generated: ids, folders, shapes, refs and priors. */
export function catalogProblems(c: Catalog, shapes: Shapes, known: Set<string>, owner: (folder: string) => string | null): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const e of c.types) {
    const at = `${c.function}/${e.id}`;
    if (seen.has(e.id)) out.push(`${at}: listed twice`);
    seen.add(e.id);
    if (!/^[a-z0-9-]+$/.test(e.id)) out.push(`${at}: an id is lower case words joined by -`);
    if (e.lifecycle && !shapes[e.lifecycle]) out.push(`${at}: no lifecycle shape ${e.lifecycle}`);
    const plain = e.lifecycle && shapes[e.lifecycle] ? Object.entries(blockOf({ ...e, person_events: [], code_events: [] }, shapes[e.lifecycle]!).events as Record<string, { by: unknown }>) : [];
    const firedBy = (who: string) => plain.filter(([, v]) => v.by === who).map(([k]) => k);
    const drafts = firedBy("code-or-person"), persons = firedBy("person");
    for (const ev of e.person_events ?? []) if (!drafts.includes(ev)) out.push(`${at}: person_events names ${ev}, which is no draft of its lifecycle: ${drafts.join(", ") || "it has none"}`);
    for (const ev of e.code_events ?? []) if (!persons.includes(ev)) out.push(`${at}: code_events names ${ev}, which is no person's event of its lifecycle: ${persons.join(", ") || "it has none"}`);
    for (const [st, fields] of Object.entries(e.still_open ?? {})) {
      const shape = e.lifecycle ? shapes[e.lifecycle] : undefined;
      if (!shape || !statesOf(shape).includes(st)) out.push(`${at}: still_open names ${st}, which is no state of its lifecycle`);
      for (const f of fields) if (!(f in e.properties)) out.push(`${at}: still_open names ${f}, which is no field of it`);
    }
    if (!e.lifecycle && e.data !== "transactional") out.push(`${at}: a record with no lifecycle is a dated fact, so its data is transactional`);
    const fn = owner(e.folder);
    if (c.function !== "shared" && fn !== c.function) out.push(`${at}: folder ${e.folder} belongs to ${fn ?? "no function"}, not ${c.function}`);
    for (const r of e.refs ?? []) if (!known.has(r.to) && !c.types.some((t) => t.id === r.to)) out.push(`${at}: ref ${r.field} names ${r.to}, which is no record type`);
    for (const r of e.required ?? []) if (r !== "id" && !(r in e.properties)) out.push(`${at}: required ${r} is not one of its properties`);
    for (const r of e.at_least_one_of ?? []) {
      if (!(r in e.properties)) out.push(`${at}: at_least_one_of ${r} is not one of its properties`);
      if (e.required?.includes(r)) out.push(`${at}: at_least_one_of ${r} is always required, so it is no choice`);
    }
    for (const k of ["venture", "id", "status", "updated"]) if (k in e.properties) out.push(`${at}: ${k} is a field every catalog record carries; leave it out`);
    for (const [p, v] of Object.entries(e.need_now)) if (typeof v !== "number" || v < 0 || v > 1) out.push(`${at}: need_now.${p} is a share from 0 to 1`);
  }
  return out;
}

/** Inserts or replaces each generated entry in the data model's records, keeping every other entry where it is, and drops
 *  a generated entry whose catalog no longer lists it. */
export function mergeDataModel<T extends { id: string; catalog?: string }>(records: T[], generated: T[]): T[] {
  const byId = new Map(generated.map((g) => [g.id, g]));
  const kept = records.filter((r) => !r.catalog || byId.has(r.id)).map((r) => byId.get(r.id) ?? r);
  const present = new Set(kept.map((r) => r.id));
  return [...kept, ...generated.filter((g) => !present.has(g.id))];
}

/** The layer a function's hand-written record types sit in most often, so a package that names no layer takes its function's; operations when it has none. */
export const functionLayer = (records: ReadonlyArray<{ function?: string | null; layer?: string; catalog?: string }>, fn: string): string => {
  const counts = new Map<string, number>();
  for (const r of records) if (r.function === fn && !r.catalog && r.layer) counts.set(r.layer, (counts.get(r.layer) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? "operations";
};
