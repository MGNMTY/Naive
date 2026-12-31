// Which fields of a record say that a person did something, and whether a write says so where the stored record does not.
// A schema marks each such field once, with "x-person-act": true, or with { "unless": [...] } where a fixed word says
// Naive set it. The router holds an agent's write that adds or
// changes one, so no record type needs a rule of its own for it.
//
//   claimsPersonAct(schema, stored, next)   the first marked field the write newly fills or changes, as a path, or null
//   personActFields(schema)                 every field whose name or description says who did something, and whether it is marked
//   personActMarks(schema)                  every marked field with the way to it, for the tables on Postgres, which ask the same question
//
// Pure. In a list a claim belongs to the whole entry, the outermost one where lists nest: what a person approved or signed there was the entry as it stood, so
// changing any part of it counts as a new claim. Taking a claim away is not a claim: a revised document that drops its approval says less, not more.

import { readSchema } from "./index.ts";

/** The rule a held or refused claim names. */
export const PERSON_ACT = "person-act";

type Obj = Readonly<Record<string, unknown>>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const listOf = (v: unknown): readonly Obj[] => (Array.isArray(v) ? v.filter(isObj) : []);

/** A schema, and the document its local references are read in. */
interface Node { readonly schema: Obj; readonly root: Obj }

/** The schema a `$ref` points at: a definition in the same document, or another record schema. */
function follow({ schema, root }: Node): Node {
  const ref = schema["$ref"];
  if (typeof ref !== "string") return { schema, root };
  const [file = "", pointer = ""] = ref.split("#");
  const home: unknown = file === "" ? root : readSchema((file.split("/").at(-1) ?? file).replace(".schema.json", ""));
  const at = pointer.split("/").filter(Boolean).reduce<unknown>((o, k) => (isObj(o) ? o[k] : undefined), home);
  return isObj(at) && isObj(home) ? follow({ schema: at, root: home }) : { schema: {}, root };
}

/** The node and every alternative it offers, references followed. */
function shapes(node: Node): readonly Node[] {
  const here = follow(node);
  return [here, ...["allOf", "anyOf", "oneOf"].flatMap((k) => listOf(here.schema[k])).flatMap((schema) => shapes({ schema, root: here.root }))];
}

/** Whether a field's mark covers this value: "unless" names the words that say Naive set it, not a person. */
function marked(mark: unknown, value: unknown): boolean {
  return mark === true || (isObj(mark) && !(Array.isArray(mark["unless"]) && mark["unless"].includes(value)));
}

const empty = (v: unknown): boolean => v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);

/** Every claim in `value`, by path: what each marked field says, with the list item it is said of when it sits in one, the outermost where lists nest. */
function claims(node: Node, value: unknown, path: string, item: string, out: Map<string, Set<string>>): void {
  for (const { schema, root } of shapes(node)) {
    if (Array.isArray(value)) {
      if (isObj(schema["items"])) for (const x of value) claims({ schema: schema["items"], root }, x, path, item === "" ? JSON.stringify(x) : item, out);
      continue;
    }
    if (!isObj(value)) continue;
    const props = isObj(schema["properties"]) ? schema["properties"] : {};
    for (const [key, x] of Object.entries(value)) {
      const s = props[key] ?? schema["additionalProperties"];
      if (!isObj(s) || empty(x)) continue;
      const at = path === "" ? key : `${path}.${key}`;
      if (marked(s["x-person-act"], x)) out.set(at, (out.get(at) ?? new Set()).add(`${item}\n${JSON.stringify(x)}`));
      claims({ schema: s, root }, x, at, item, out);
    }
  }
}

/** The first field in which `next` says a person did something that `stored` does not already say, or null. */
export function claimsPersonAct(schema: unknown, stored: unknown, next: unknown): string | null {
  if (!isObj(schema)) return null;
  const node: Node = { schema, root: schema }, was = new Map<string, Set<string>>(), now = new Map<string, Set<string>>();
  claims(node, stored, "", "", was);
  claims(node, next, "", "", now);
  for (const [at, says] of now) for (const say of says) if (!was.get(at)?.has(say)) return at;
  return null;
}

const NAMED = /(^|_)by$/;
const SAYS = /^(Optional: )?The person who\b|\bonly a person\b|\bnever an agent\b|\bwho(ever)? (signed|confirmed|agreed|accepted|approved|settled|judged|filled|stopped|revoked|activated|deleted|did|took it|looked|rated)\b/i;

/** Every field of a schema whose name or description says who did something, and whether it is marked. */
export function personActFields(schema: unknown): readonly { readonly path: string; readonly marked: boolean }[] {
  const out = new Map<string, boolean>();
  const walk = (s: unknown, path: string): void => {
    if (!isObj(s)) return;
    if (isObj(s["properties"])) for (const [key, v] of Object.entries(s["properties"])) {
      if (!isObj(v)) continue;
      const at = `${path}${key}`, fixed = Array.isArray(v["enum"]) || "const" in v || v["type"] === "boolean" || v["type"] === "number";
      if ("x-person-act" in v) out.set(at, true);
      else if (!fixed && (NAMED.test(key) || SAYS.test(String(v["description"] ?? "")))) out.set(at, out.get(at) ?? false);
      walk(v, `${at}.`);
    }
    if (isObj(s["$defs"])) for (const [name, v] of Object.entries(s["$defs"])) walk(v, `$${name}.`);
    walk(s["items"], path);
    walk(s["additionalProperties"], `${path}*.`);
    for (const k of ["allOf", "anyOf", "oneOf"]) for (const v of listOf(s[k])) walk(v, path);
  };
  walk(schema, "");
  return [...out].map(([path, marked]) => ({ path, marked }));
}

/** Where a marked field stands in a record, as the keys that lead to it, `[]` for each entry of a list, and the words that say Naive set it. */
export type PersonActMark = { readonly at: readonly string[]; readonly unless?: readonly string[] };

/** Every marked field of a schema, references followed, as data the tables on Postgres can walk (store/postgres/person-moves.json). */
export function personActMarks(schema: unknown): readonly PersonActMark[] {
  const out = new Map<string, PersonActMark>();
  const walk = (node: Node, at: readonly string[]): void => {
    for (const { schema: here, root } of shapes(node)) {
      const mark = here["x-person-act"];
      if (mark === true || isObj(mark)) out.set(at.join("\n"), { at, ...(isObj(mark) && Array.isArray(mark["unless"]) && { unless: mark["unless"].map(String) }) });
      for (const [key, inner] of Object.entries(isObj(here["properties"]) ? here["properties"] : {})) if (isObj(inner)) walk({ schema: inner, root }, [...at, key]);
      if (isObj(here["items"])) walk({ schema: here["items"], root }, [...at, "[]"]);
    }
  };
  if (isObj(schema)) walk({ schema, root: schema }, []);
  return [...out.values()];
}
