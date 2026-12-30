// The schema a record type is to get, worked out from its specification (./shape.ts), and what a schema that was written
// has otherwise. The catalog's own generator makes both, so its common fields and the moves of a lifecycle are compared too.
import { schemaOf, type CatalogEntry, type SchemaFragment, type Shapes } from "../../../records/record-catalog.ts";
import type { AskedFor, Kind } from "./shape.ts";

const kindOf = (k: Kind): SchemaFragment => {
  if (typeof k !== "string") return "one_of" in k ? { enum: k.one_of } : "ids" in k ? { type: "array", items: { type: "string" } } : { type: "string" };
  switch (k) {
    case "text": return { type: "string", minLength: 1 };
    case "texts": return { type: "array", items: { type: "string" } };
    case "day": return { type: "string", format: "date" };
    case "moment": return { type: "string", format: "date-time" };
    case "number": return { type: "number", minimum: 0 };
    case "money": return { type: "object", additionalProperties: false, required: ["value", "currency"], properties: { value: { type: "number" }, currency: { type: "string" } } };
    case "yes-no": return { type: "boolean" };
  }
};

/** The properties of an object whose fields lie under `at`, with the parts inside it. */
const propertiesUnder = (t: AskedFor, at: string): Record<string, SchemaFragment> => {
  const out: Record<string, SchemaFragment> = {};
  for (const [path, [kind, says]] of Object.entries(t.fields)) {
    if (!path.startsWith(at)) continue;
    const [first = "", ...more] = path.slice(at.length).split("."), name = first.replace("[]", "");
    if (more.length === 0) { out[name] = { ...kindOf(kind), description: says, ...(t.person_acts?.includes(path) ? { "x-person-act": true } : {}) }; continue; }
    const inside = `${at}${first}.`, all: readonly string[] = t.required_inside ?? [];
    const needed = all.filter((r) => r.startsWith(inside) && !r.slice(inside.length).includes(".")).map((r) => r.slice(inside.length));
    const part = { type: "object", additionalProperties: false, ...(needed.length ? { required: needed } : {}), properties: propertiesUnder(t, inside) };
    out[name] ??= first.endsWith("[]") ? { type: "array", items: part } : part;
  }
  return out;
};
/** The fields that point at another record, and the type each points at. */
export const refsOf = (t: AskedFor): readonly { readonly field: string; readonly to: string }[] => Object.entries(t.fields).flatMap(([path, [k]]) =>
  typeof k === "string" || "one_of" in k ? [] : "ids" in k ? [{ field: `${path}[]`, to: k.ids }] : [{ field: path, to: k.id }]);

/** The schema the type is to have. Its title, its priors and its reason belong to the catalog, and no part of a specification. */
export const schemaFor = (t: AskedFor, shapes: Shapes): SchemaFragment => {
  const entry: CatalogEntry = {
    id: t.type, title: t.type, description: t.fact, folder: t.folder, data: t.class, lifecycle: t.lifecycle, standard: t.standard,
    required: [...t.required], properties: propertiesUnder(t, ""), refs: [...refsOf(t)],
    need_now: { discovery: 0, validation: 0, beachhead: 0, scale: 0, platform: 0 }, why: "",
  };
  return schemaOf(entry, shapes);
};

/** Words about a schema. They may differ, since a title or a description decides nothing about a record. */
const WORDS: ReadonlySet<string> = new Set(["title", "description", "says", "why", "$id", "$schema", "x-schema-version"]);
const isNode = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
/** Lists in which the order says nothing. */
const SETS: ReadonlySet<string> = new Set(["required", "enum"]);

/** Every place where a written schema differs from the one asked for, in either direction, one sentence each. */
export const unlike = (want: unknown, got: unknown, at: string, key = ""): readonly string[] => {
  if (isNode(want) && isNode(got)) return [...new Set([...Object.keys(want), ...Object.keys(got)])].flatMap((k) => {
    // Inside `properties` a key is the name of a field, even one that is called title.
    if (key !== "properties" && WORDS.has(k)) return [];
    if (!(k in got)) return [`${at}.${k} is not there`];
    if (!(k in want)) return [`${at}.${k} is there, and nobody asked for it`];
    return unlike(want[k], got[k], `${at}.${k}`, key === "properties" ? "" : k);
  });
  if (Array.isArray(want) && Array.isArray(got) && want.length === got.length) {
    if (!SETS.has(key)) return want.flatMap((x, i) => unlike(x, got[i], `${at}[${i}]`));
    if (want.every((x) => got.includes(x))) return [];
  }
  return JSON.stringify(want) === JSON.stringify(got) ? [] : [`${at} is ${JSON.stringify(got) ?? "not there"} and not ${JSON.stringify(want)}`];
};
