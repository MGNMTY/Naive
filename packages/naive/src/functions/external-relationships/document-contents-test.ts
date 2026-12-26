// The register's claim that a record already holds an item, tested against that record's schema.
//   node packages/naive/src/functions/external-relationships/document-contents-test.ts
//
// check-document-contents.ts proves a field named in `fields`. An item another record holds has no `fields`, because
// the activity does not write that record, so the claim sits in its note. This holds the note to it: it names at least
// one field of its holder, and every field of the holder it names is one the schema defines. And no item waits on a
// field of a record this function owns, because this function adds its own.

import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { readJson } from "../../core/effect/fs.ts";
import { runSync } from "../../core/effect/run.ts";
import { readDataModel } from "../../records/index.ts";

const FUNCTION = "external-relationships";
const register = runSync(readJson(new URL("./document-contents.json", import.meta.url).pathname)) as Register;
const ours = new Set(readDataModel().records.filter((r) => r.function === FUNCTION).map((r) => r.id));

/** The fields of one record type a note names, as paths into its schema. */
const pathsIn = (note: string, type: string): string[] =>
  [...note.matchAll(/(?<![\w-])([a-z][a-z0-9-]*)\.([a-z_][a-z0-9_]*(?:\[\])?(?:\.[a-z_][a-z0-9_]*(?:\[\])?)*)/g)]
    .flatMap(([, id, path]) => (id === type && path !== undefined ? [path.replace(/\[\]$/, "")] : []));

const problems = (rows: Register["rows"]): string[] =>
  rows.flatMap((r) => r.contents.flatMap((i) => {
    const at = `${r.activity} "${i.item}"`;
    const holder = i.holder ?? null;
    if (holder === null) return [];
    if (i.fix === "add-field") return ours.has(holder) ? [`${at} waits on a field of ${holder}, which this function owns`] : [];
    const paths = pathsIn(i.note, holder);
    if (!paths.length) return [`${at} names no field of ${holder}`];
    return paths.filter((p) => !definesPath(holder, p)).map((p) => `${at} names ${holder}.${p}, which its schema does not define`);
  }));

let failed = 0;
const expect = (name: string, ok: boolean, why = ""): void => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok || !why ? "" : `: ${why}`}`);
  if (!ok) failed++;
};

const found = problems(register.rows);
for (const p of found) console.log(`FAIL  ${p}`);
expect("every item another record holds names a field that record's schema defines", found.length === 0, `${found.length} do not`);

const row = register.rows[0]!;
const broken = (note: string, fix: "other-record" | "add-field"): string[] =>
  problems([{ ...row, contents: [{ item: "x", state: "absent", fields: [], fix, holder: "partner", note }] }]);
expect("a note that names a field no schema defines is found", broken("partner.no_such_field holds it", "other-record").length === 1);
expect("a note that names no field is found", broken("the partner record holds it", "other-record").length === 1);
expect("an item waiting on a field of our own record is found", broken("partner gains x", "add-field").length === 1);
expect("a note that names a real field passes", broken("partner.party holds it", "other-record").length === 0);

process.exit(failed ? 1 : 0);
