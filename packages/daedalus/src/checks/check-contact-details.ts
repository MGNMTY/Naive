// Contact details never enter a box (EE-412, the authority view part 5.3). This check reads every record type's JSON
// Schema in the product and finds the ways a contact detail could be stored as a field of a record:
//
//   field   a property, at any depth, whose name is a contact detail (CONTACT_FIELD: email, phone, mobile, fax,
//           telephone, whatsapp, or a postal, street or home address, with or without a trailing s)
//   format  a property, at any depth, whose `format` is `email` or `idn-email`
//   open    a schema whose top-level properties point at a party, a person or a contact (PARTY_POINTER) and whose
//           top-level `additionalProperties` is not `false`, so any field can ride along beside the pointer
//
// A finding is written `<file> <rule> <JSON pointer>`, for example
// `packages/naive/src/records/data-master.schema.json open /`. contact-details.json, beside this file, lists the
// findings the repository had when the check was built; it may only shrink, and --fix only lowers it.
//
//   node packages/daedalus/src/checks/check-contact-details.ts          check, exit 1 on a finding the list lacks or a stale line
//   node packages/daedalus/src/checks/check-contact-details.ts --fix    lower the list to what is found; it never adds a line
//   node packages/daedalus/src/checks/check-contact-details.ts --json   the findings and errors as JSON
//
// What it does not prove: that a record's data holds no contact detail in a free-text field, or that an HMAC of a
// handle is really an HMAC. The door refusing a contact detail at write is not built.

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { readJson, Files, writeJson } from "../../../effect-base/src/fs.ts";
import { describe, handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { listAt } from "../where.ts";

export const LIST = listAt("packages/daedalus/src/checks/contact-details.json");
/** Where the product's record schemas live: every `*.schema.json` under this folder, at any depth. */
export const SCHEMAS = "packages/naive/src/records";

/** A property name that is a contact detail. */
export const CONTACT_FIELD = /^(e_?mail|email_address|phone|phone_number|telephone|mobile|fax|whatsapp|postal_address|street_address|home_address)s?$/i;
/** A top-level property name that points at a party, a person or a contact. */
export const PARTY_POINTER = /(^|_)(party|parties|person|people|contact|contacts)(_id|_ids)?$/i;

export type Rule = "field" | "format" | "open";
/** One finding: the schema file (repository path), the rule and the JSON pointer of the property (`/` for the root). */
export interface Finding { readonly file: string; readonly rule: Rule; readonly pointer: string }
/** contact-details.json. */
export interface Listed { readonly says?: string; readonly findings: readonly string[] }

/** A finding as one line of the list: `<file> <rule> <pointer>`. Pure. */
export function lineOf(f: Finding): string {
  return `${f.file} ${f.rule} ${f.pointer}`;
}

const isObject = (u: unknown): u is Record<string, unknown> => typeof u === "object" && u !== null && !Array.isArray(u);
/** JSON pointer token: `~` then `/` (RFC 6901). Pure. */
const token = (s: string): string => s.replace(/~/g, "~0").replace(/\//g, "~1");
/** Schema keywords whose value is a map of schemas. Property names in `properties` are the only field names. */
const MAPS = new Set(["$defs", "definitions", "patternProperties", "dependentSchemas"]);
/** Schema keywords whose value is one schema (or, for `items`, one schema or a tuple). */
const SCHEMA = new Set(["not", "if", "then", "else", "items", "contains", "additionalProperties", "unevaluatedProperties", "unevaluatedItems", "additionalItems", "propertyNames"]);
/** Schema keywords whose value is an array of schemas. */
const LISTS = new Set(["allOf", "anyOf", "oneOf", "prefixItems"]);
const EMAIL_FORMAT = new Set(["email", "idn-email"]);

/** Every `field` and `format` finding in one schema, at any depth (properties, items, $defs, allOf and the rest), in document order. Pure. */
export function contactFields(file: string, schema: unknown): Finding[] {
  const out: Finding[] = [];
  const walk = (node: unknown, pointer: string): void => {
    if (Array.isArray(node)) {
      node.forEach((item, i) => walk(item, `${pointer}/${i}`));
      return;
    }
    if (!isObject(node)) return;
    for (const [key, value] of Object.entries(node)) {
      if (key === "properties" && isObject(value)) {
        for (const [name, sub] of Object.entries(value)) {
          const at = `${pointer}/properties/${token(name)}`;
          if (CONTACT_FIELD.test(name)) out.push({ file, rule: "field", pointer: at });
          if (isObject(sub) && typeof sub.format === "string" && EMAIL_FORMAT.has(sub.format)) out.push({ file, rule: "format", pointer: at });
          walk(sub, at);
        }
      } else if (MAPS.has(key) && isObject(value)) {
        for (const [name, sub] of Object.entries(value)) walk(sub, `${pointer}/${token(key)}/${token(name)}`);
      } else if (SCHEMA.has(key) || LISTS.has(key)) walk(value, `${pointer}/${token(key)}`);
    }
  };
  walk(schema, "");
  return out;
}

/** The `open` finding of one schema, or null when its top level points at no party or closes additionalProperties. Pure. */
export function openPartySchema(file: string, schema: unknown): Finding | null {
  if (!isObject(schema) || !isObject(schema.properties)) return null;
  const points = Object.keys(schema.properties).some((name) => PARTY_POINTER.test(name));
  if (!points || schema.additionalProperties === false) return null;
  return { file, rule: "open", pointer: "/" };
}

/** Every finding of one schema: its field and format findings, then its open finding. Pure. */
export function findingsOf(file: string, schema: unknown): Finding[] {
  const found = contactFields(file, schema);
  const open = openPartySchema(file, schema);
  if (open) found.push(open);
  return found;
}

/** The errors comparing what was found with the list: a finding the list lacks, and a listed line no longer found. Pure. */
export function compare(found: readonly Finding[], listed: Listed): string[] {
  const allowed = new Set(listed.findings);
  const present = new Set(found.map(lineOf));
  const out: string[] = [];
  for (const f of found) {
    const line = lineOf(f);
    if (!allowed.has(line)) out.push(`${line}: new, not listed in ${LIST}`);
  }
  for (const line of listed.findings) {
    if (!present.has(line)) out.push(`${line}: listed in ${LIST} but no longer found; lower the list (it only shrinks, --fix does it)`);
  }
  return out;
}

/** The list with every line no longer found removed, in its order; never a line added. Pure. */
export function lowerList(found: readonly Finding[], listed: Listed): Listed {
  const present = new Set(found.map(lineOf));
  return { ...listed, findings: listed.findings.filter((line) => present.has(line)) };
}

const cannot = (path: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${path}: ${describe(e)}`, cause: e });

const asListed = (value: unknown): Listed | null => {
  if (!isObject(value) || !Array.isArray(value.findings) || value.findings.some((x) => typeof x !== "string")) return null;
  const findings = value.findings as readonly string[];
  return typeof value.says === "string" ? { says: value.says, findings } : { findings };
};

/**
 * Reads every `*.schema.json` under `<root>/SCHEMAS` at any depth (with `fs.listTree`, sorted by path) and the list at
 * `<root>/LIST`, and answers `{ found, listed, errors }`: every finding with its repository-relative file, the list as
 * read, and `compare(found, listed)`. A schema that is not JSON fails with CannotRun naming the file.
 */
export const checkContactDetails = Effect.fn("checkContactDetails")(function* (root: string) {
  const fs = yield* Files;
  const dir = join(root, SCHEMAS);
  const tree = yield* fs.listTree(dir).pipe(Effect.mapError(cannot(SCHEMAS)));
  const found: Finding[] = [];
  for (const rel of tree) {
    if (!rel.endsWith(".schema.json")) continue;
    const repo = `${SCHEMAS}/${rel}`;
    const schema = yield* readJson(join(dir, rel)).pipe(Effect.mapError(cannot(repo)));
    found.push(...findingsOf(repo, schema));
  }
  const raw = yield* readJson(join(root, LIST)).pipe(Effect.mapError(cannot(LIST)));
  const listed = asListed(raw);
  if (!listed) return yield* new CannotRun({ message: `${LIST}: findings is not a list of strings` });
  return { found, listed, errors: compare(found, listed) };
});

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1]! : process.cwd();
  await runMain(Effect.gen(function* () {
    const r = yield* checkContactDetails(root);
    if (args.includes("--fix")) {
      yield* writeJson(join(root, LIST), lowerList(r.found, r.listed)).pipe(Effect.mapError(cannot(LIST)));
      console.log(`contact details: --fix lowered ${LIST} to the findings still present; it never adds a line`);
      return;
    }
    if (handOver(r.errors, `${r.found.length} contact detail field(s) of another shape, listed in ${LIST}`)) return;
    if (args.includes("--json")) console.log(JSON.stringify({ found: r.found, errors: r.errors }, null, 2));
    else {
      console.log(`contact details: ${r.found.length} finding(s); ${r.errors.length ? "new or stale lines below" : `all listed in ${LIST}`}`);
      for (const e of r.errors) console.log(`  ${e}`);
    }
    process.exitCode = r.errors.length ? 1 : 0;
  }));
}
