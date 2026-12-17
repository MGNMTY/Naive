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

import { Effect } from "effect";
import { CannotRun } from "../../../naive/src/core/effect/errors.ts";
import { VentureFs } from "../../../naive/src/core/effect/fs.ts";
import { runMain } from "../../../naive/src/core/effect/run.ts";

export const LIST = "packages/daedalus/src/checks/contact-details.json";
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
  return "";
}

/** Every `field` and `format` finding in one schema, at any depth (properties, items, $defs, allOf and the rest), in document order. Pure. */
export function contactFields(file: string, schema: unknown): Finding[] {
  return [];
}

/** The `open` finding of one schema, or null when its top level points at no party or closes additionalProperties. Pure. */
export function openPartySchema(file: string, schema: unknown): Finding | null {
  return null;
}

/** Every finding of one schema: its field and format findings, then its open finding. Pure. */
export function findingsOf(file: string, schema: unknown): Finding[] {
  return [];
}

/** The errors comparing what was found with the list: a finding the list lacks, and a listed line no longer found. Pure. */
export function compare(found: readonly Finding[], listed: Listed): string[] {
  return [];
}

/** The list with every line no longer found removed, in its order; never a line added. Pure. */
export function lowerList(found: readonly Finding[], listed: Listed): Listed {
  return listed;
}

/**
 * Reads every `*.schema.json` under `<root>/SCHEMAS` at any depth (with `fs.listTree`, sorted by path) and the list at
 * `<root>/LIST`, and answers `{ found, listed, errors }`: every finding with its repository-relative file, the list as
 * read, and `compare(found, listed)`. A schema that is not JSON fails with CannotRun naming the file.
 */
export const checkContactDetails = Effect.fn("checkContactDetails")(function* (root: string) {
  const fs = yield* VentureFs;
  void fs;
  const found: Finding[] = [];
  const listed: Listed = { findings: [] };
  const errors: string[] = [`check-contact-details: not built (${root})`];
  return { found, listed, errors };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    return yield* new CannotRun({ message: "check-contact-details: not built" });
  }));
}
