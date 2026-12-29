// What `naive <route> write` says when it is given no record: the file it takes, what the record must hold and what it may
// hold, read from the record's own schema, so a person can write one without looking for the schema first.
import { basename, dirname, join } from "node:path";
import { Effect } from "effect";
import { VentureFs } from "../../core/effect/fs.ts";

type Shape = {
  readonly $ref?: string; readonly $defs?: Readonly<Record<string, Shape>>; readonly anyOf?: readonly Shape[]; readonly oneOf?: readonly Shape[];
  readonly type?: string | readonly string[]; readonly enum?: readonly unknown[]; readonly const?: unknown; readonly format?: string;
  readonly description?: string; readonly items?: Shape; readonly minItems?: number;
  readonly required?: readonly string[]; readonly properties?: Readonly<Record<string, Shape>>; readonly minProperties?: number;
  readonly if?: unknown; readonly allOf?: readonly Shape[]; readonly dependentRequired?: unknown;
};

const NAMES: Readonly<Record<string, string>> = { number: "a number", integer: "a whole number", boolean: "true or false", null: "null", string: "text" };
const FORMATS: Readonly<Record<string, string>> = { date: "a date, such as 2026-01-31", "date-time": "a moment, such as 2026-01-31T09:00:00Z" };

/** One field's kind in plain words: a choice names every answer, and a list or a group names the fields it must have. Pure. */
export const kindOf = (s: Shape, defs: Readonly<Record<string, Shape>> = {}, inside: readonly string[] = []): string => {
  const name = s.$ref?.match(/^#\/\$defs\/(.+)$/)?.[1];
  if (name !== undefined) return inside.includes(name) ? `another ${name}` : kindOf(defs[name] ?? {}, defs, [...inside, name]);
  const either = s.anyOf ?? s.oneOf;
  if (either && s.type === undefined) return [...new Set(either.map((x) => kindOf(x, defs, inside)))].join(", or ");
  if (s.const !== undefined) return String(s.const);
  if (s.enum) return `one of ${s.enum.map(String).join(", ")}`;
  const one = (type: string): string => {
    if (type === "array") return `a list${s.minItems ? ` of at least ${s.minItems}` : ""}${s.items ? `, each ${kindOf(s.items, defs, inside)}` : ""}`;
    if (type === "object") return s.required?.length ? `a group with ${s.required.map((k) => `${k} (${kindOf(s.properties?.[k] ?? {}, defs, inside)})`).join(", ")}` : "a group";
    return (type === "string" && FORMATS[s.format ?? ""]) || (NAMES[type] ?? type);
  };
  return s.type === undefined ? "any value" : [s.type].flat().map(one).join(", or ");
};

/** What a schema asks of a record as a whole, beside the fields it always needs: one of several, or so many of them. Pure. */
const wholeOf = (s: Shape): readonly string[] => {
  const either = s.anyOf?.every((x) => x.required?.length) ? s.anyOf.map((x) => x.required!.join(" and ")) : [];
  return [
    ...(either.length ? [`It must have at least one of these: ${either.join(", or ")}.`] : []),
    ...(s.minProperties ? [`It must have at least ${s.minProperties} of the fields below.`] : []),
  ];
};

/** Where the record is kept, as the words the command needs for it, and who may write it when that is only a person. */
type Kept = { readonly flags?: string; readonly onlyPerson?: boolean };

/** What is said of a record only Naive's own code writes. Pure. */
export const notByHand = (route: string): string => `Naive writes ${route} itself, from other records, so nobody writes it by hand. naive ${route} read shows it`;

/** The help for writing one record: the command, the fields it must hold and the names of the rest. Pure. */
export const helpFor = (route: string, id: string | undefined, schema: Shape, kept: Kept = {}): string => {
  const must = schema.required ?? [], may = Object.keys(schema.properties ?? {}).filter((k) => !must.includes(k));
  const field = (k: string): string => {
    const s = schema.properties?.[k] ?? {}, says = s.description?.split(/(?<=\.)\s/)[0];
    return `  ${k}: ${k === "id" && id !== undefined ? id : kindOf(s, schema.$defs)}${says ? `. ${says}` : ""}`;
  };
  return [
    `${route} is written from a file that holds the whole record as JSON:`,
    `  naive ${route} write${kept.flags ?? ""} --input <file.json> --as person`,
    must.length ? "The record must have:" : "The record has no field it must have.",
    ...must.map(field),
    ...wholeOf(schema),
    ...(may.length ? [`It may also have: ${may.join(", ")}`] : []),
    ...(schema.if !== undefined || schema.dependentRequired !== undefined || schema.allOf?.some((x) => x.if !== undefined) ? ["Some answers ask for more fields, or for fewer. A write that breaks that is refused, and the refusal says where."] : []),
    `--input - reads it from what you type or pipe in. ${kept.onlyPerson ? "Only a person writes this record, so it needs --as person." : "Without --as person it is an agent's write, which may wait for your yes."}`,
  ].join("\n");
};

/** The same, with the schema read from its file. A field kept in another schema is read from there. */
export const writeHelp = Effect.fn("writeHelp")(function* (route: string, id: string | undefined, schemaFile: string, kept: Kept = {}) {
  const fs = yield* VentureFs, read = (file: string) => Effect.map(fs.readText(file), (text) => JSON.parse(text) as Shape);
  const schema = yield* read(schemaFile);
  const properties = yield* Effect.forEach(Object.entries(schema.properties ?? {}), ([k, s]) =>
    s.$ref !== undefined && /^[a-z0-9-]+\.schema\.json$/.test(s.$ref)
      ? Effect.map(read(join(dirname(schemaFile), basename(s.$ref))), (r): readonly [string, Shape] => [k, { ...r, ...(s.description ? { description: s.description } : {}) }])
      : Effect.succeed<readonly [string, Shape]>([k, s]));
  return helpFor(route, id, { ...schema, properties: Object.fromEntries(properties) }, kept);
});
