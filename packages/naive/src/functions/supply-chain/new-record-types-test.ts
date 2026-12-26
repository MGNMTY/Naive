// Supply Chain's new record types and fields as built, held to their specification (new-record-types.ts).
//   node packages/naive/src/functions/supply-chain/new-record-types-test.ts
// Everything here is read from what is built: the schemas, the data model, the elements and the register.
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { definesPath, splitField, type Register } from "../../checks/check-document-contents.ts";
import { readDataModel } from "../../records/index.ts";
import { dataModelEntryOf, functionLayer, schemaOf, type Shapes } from "../../records/record-catalog.ts";
import { nameCheck } from "../../records/record-references.ts";
import { type Json, registryOf, Validator } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { NEW_TYPES } from "./new-record-type-shapes.ts";
import { FIELD_RECORDS, holderOf, pathOf, RECORDS, startOf, wrongAbout } from "./new-record-types-cases.ts";
import { AGREED_BY, CLOSES, FIELDS, WRITERS } from "./new-record-types.ts";

const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as Register;
const SHAPES = (JSON.parse(readFileSync(new URL("../../records/lifecycle-shapes.json", import.meta.url), "utf8")) as { shapes: Shapes }).shapes;
const model = readDataModel().records, reg = registryOf();

let pass = 0, fail = 0;
const ok = (holds: boolean, says: string, saw = ""): void => {
  if (holds) { pass += 1; console.log(`pass  ${says}`); } else { fail += 1; console.log(`FAIL  ${says}${saw ? `\n      ${saw}` : ""}`); }
};

/** Where two values part, as paths, so that a wrong build says which field is wrong. Order counts in a list, not in an object. */
const apart = (want: unknown, have: unknown, at = ""): string[] => {
  if (isDeepStrictEqual(want, have)) return [];
  const object = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
  if (!object(want) || !object(have)) return [`${at || "all of it"} is ${JSON.stringify(have)?.slice(0, 80) ?? "absent"}`];
  return [...new Set([...Object.keys(want), ...Object.keys(have)])].flatMap((k) => apart(want[k], have[k], at ? `${at}.${k}` : k));
};
const few = (list: readonly string[]): string => `${list.length} differ: ${list.slice(0, 3).join("; ")}`;

ok(/^(EE-\d+|cmsg_\w+)$/.test(AGREED_BY), "a person has agreed it", AGREED_BY);
// The data-model entries as the catalog's importer writes them, with the references check named on each reference it resolves.
const specified = nameCheck(
  [...model.filter((r) => !NEW_TYPES.types.some((t) => t.id === r.id)), ...NEW_TYPES.types.map((t) => dataModelEntryOf(t, "supply-chain", functionLayer(model, "supply-chain")))] as unknown as { id: string; catalog?: string }[],
  (id) => reg.get(`${id}.schema.json`),
);
for (const t of NEW_TYPES.types) {
  const built = reg.get(`${t.id}.schema.json`), entry = model.find((r) => r.id === t.id);
  const fields = built ? apart(schemaOf(t, SHAPES), built) : ["there is no schema"];
  ok(fields.length === 0, `${t.id} has the fields specified, each with its shape, and no other`, few(fields));
  const facts = entry ? apart(specified.find((r) => r.id === t.id), entry) : ["it is not in the data model"];
  ok(facts.length === 0, `${t.id} is ${t.data} data of Supply Chain, with the references and the writer specified`, few(facts));
  const wrong = wrongAbout(reg, t.id, RECORDS[t.id], startOf(t, SHAPES));
  ok(wrong.length === 0, `${t.id} as built takes a good record and refuses a bad one`, wrong.join("; "));
}
for (const f of FIELDS) {
  const name = `${f.type}.${pathOf(f)}`, schema = reg.get(`${f.type}.schema.json`), holder = holderOf(schema, f.at);
  const have = (holder?.["properties"] as Record<string, unknown> | undefined)?.[f.name];
  const shape = have === undefined ? ["there is no such field"] : apart(f.schema, have);
  ok(shape.length === 0, `${name} has the shape specified`, few(shape));
  const c = FIELD_RECORDS[name], wrong = wrongAbout(reg, f.type, c, c?.today ?? {});
  ok(wrong.length === 0, `${name} as built takes a good value and refuses a bad one`, wrong.join("; "));
  const bare = structuredClone({ ...c?.today, ...c?.takes }) as Record<string, Json>;
  let inside: Json = bare;
  for (const step of f.at.split(".").filter(Boolean)) { const next: Json = (inside as Record<string, Json>)[step.replace("[]", "")] ?? null; inside = Array.isArray(next) ? next[0] ?? null : next; }
  delete (inside as Record<string, Json>)[f.name];
  const refused = schema ? new Validator(reg).validate(bare, schema, `${f.type}.schema.json`).map((x) => `${x.path}: ${x.message}`) : ["there is no schema"];
  ok(have !== undefined && refused.length === 0, `${name} may be left out, so a record written before it still stands`, have === undefined ? "there is no such field" : refused.join("; "));
}
for (const w of WRITERS) {
  const e = elements.find((x) => x.id === w.activity);
  // A settled slot is a plain list, and one still proposed holds its list in `value`.
  type Outputs = readonly { record: { id: string; owed?: string }; type: string }[];
  const slot = e?.outputs as Outputs | { value?: Outputs } | undefined, out = (Array.isArray(slot) ? slot as Outputs : (slot as { value?: Outputs } | undefined)?.value) ?? [];
  const mine = out.find((o) => o.record.id === w.writes), dropped = w.keeps.filter((k) => !out.some((o) => o.record.id === k));
  ok(mine !== undefined && mine.record.owed === undefined && mine.type === "stored" && dropped.length === 0, `${w.activity} stores ${w.writes}${w.keeps.length ? ` and still names ${w.keeps.join(", ")}` : ""}`, dropped.length ? `it no longer names ${dropped.join(", ")}` : mine ? "it names a type that is owed, not one that exists" : `it writes ${out.map((o) => o.record.id).join(", ") || "nothing"}`);
}
const open = CLOSES.filter(([activity, content, fields]) => {
  const row = register.rows.find((r) => r.activity === activity), i = row?.contents.find((x) => x.item === content);
  if (!row || !i) return true;
  const parts = fields.map((f) => splitField(f));
  if (!parts.every((f) => f !== null && definesPath(f.type, f.path))) return true;
  if (parts.every((f) => f !== null && row.writes.includes(f.type))) return i.state !== "held" || !fields.every((f) => i.fields?.includes(f));
  return i.state !== "held" && !parts.some((f) => f?.type === i.holder);
});
ok(open.length === 0, `the ${CLOSES.length} contents are held by the fields specified, or name the record another activity writes that holds them`, `${open.length} are not, the first ${open[0]?.[0]} "${open[0]?.[1]}"`);

console.log(`${pass} pass, ${fail} fail`);
process.exitCode = fail ? 1 : 0;
