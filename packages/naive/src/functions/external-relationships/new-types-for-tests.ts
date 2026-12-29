// What has to be true of a build of the record types new-types.ts proposes. new-types-acceptance-test.ts asks it of the
// repository, and new-types-test.ts of a right build and of wrong ones, made up there.

import type { Item, Register } from "../../checks/check-document-contents.ts";
import { readJson } from "../../core/effect/fs.ts";
import { runSync } from "../../core/effect/run.ts";
import { dataModelEntryOf, schemaOf, type CatalogEntry, type Shapes } from "../../records/record-catalog.ts";
import type { NewType } from "./new-types.ts";

const read = (file: string): unknown => runSync(readJson(new URL(file, import.meta.url).pathname));
export const register = read("./document-contents.json") as Register;
export const shapes = (read("../../records/lifecycle-shapes.json") as { readonly shapes: Shapes }).shapes;
/** Each proposed type in full, as its line in record-types.json will be. */
export const entries = (read("./new-types.json") as { readonly types: readonly CatalogEntry[] }).types;
export const entryOf = (id: string): CatalogEntry => {
  const e = entries.find((x) => x.id === id);
  if (!e) throw new Error(`new-types.json has no ${id}`);
  return e;
};
export const contentOf = (activity: string, item: string): Item | undefined => register.rows.find((r) => r.activity === activity)?.contents.find((i) => i.item === item);

/** What the check looks at: the repository, or a build made up by a test. */
export type Build = {
  /** The type's entry in the data model, or null when it has none. */
  readonly model: (_id: string) => unknown;
  readonly schema: (_id: string) => unknown;
  /** The types an activity's element writes that exist, leaving out one it only names as owed. */
  readonly writes: (_activity: string) => readonly string[];
  readonly content: (_activity: string, _item: string) => Item | undefined;
};

const isObject = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v);
/** Every place two values differ, as `path is <got>, not <want>`. The order of an object's fields does not count. */
export const differences = (got: unknown, want: unknown, at = ""): readonly string[] => {
  if (Array.isArray(got) && Array.isArray(want) && got.length === want.length) return want.flatMap((w, i) => differences(got[i], w, `${at}[${i}]`));
  if (isObject(got) && isObject(want)) return [...new Set([...Object.keys(want), ...Object.keys(got)])].flatMap((k) => differences(got[k], want[k], at ? `${at}.${k}` : k));
  return JSON.stringify(got) === JSON.stringify(want) ? [] : [`${at} is ${JSON.stringify(got) ?? "not there"}, not ${JSON.stringify(want) ?? "there"}`];
};
/** An entry without what the importer decides and nobody agrees here: the layer a type is filed under, and the check that
 *  follows each reference (nameCheck in record-references.ts). check-string-references fails on a reference no check follows. */
const agreed = (entry: unknown): unknown => {
  if (!isObject(entry)) return entry;
  const { refs } = entry;
  return { ...entry, layer: undefined, refs: Array.isArray(refs) ? refs.map((r: unknown) => isObject(r) ? { field: r.field, to: r.to } : r) : refs };
};

/** What is missing before one new type is built as agreed and the contents it closes are closed. Empty when it is done. */
export const missing = (t: NewType, b: Build): readonly string[] => {
  const model = b.model(t.id);
  if (!model) return [`no record type ${t.id} exists`];
  const entry = entryOf(t.id);
  return [
    ...differences(agreed(model), agreed(dataModelEntryOf(entry, t.owner, ""))).map((d) => `its data model entry: ${d}`),
    ...differences(b.schema(t.id), schemaOf(entry, shapes)).map((d) => `its schema: ${d}`),
    ...t.writers.filter((a) => !b.writes(a).includes(t.id)).map((a) => `${a} does not write it`),
    ...t.closes.flatMap((c) => {
      const item = b.content(c.activity, c.item), at = `${c.activity} "${c.item}"`;
      if (c.as === "named") return item?.holder === t.id ? [] : [`${at} does not name it as its holder`];
      return [
        ...(item?.state === "held" || item?.state === c.as ? [] : [`${at} is ${item?.state ?? "not in the register"}, not ${c.as}`]),
        ...c.fields.filter((f) => !item?.fields.includes(`${t.id}.${f}`)).map((f) => `${at} is not held by ${f}`),
      ];
    }),
  ];
};

let failed = 0;
/** Prints one line, and remembers whether any failed. */
export const expect = (name: string, wrong: readonly string[]): void => {
  console.log(`${wrong.length ? "FAIL" : "pass"}  ${name}${wrong.length ? `: ${wrong.slice(0, 4).join("; ")}${wrong.length > 4 ? `; and ${wrong.length - 4} more` : ""}` : ""}`);
  if (wrong.length) failed++;
};
export const finish = (): never => process.exit(failed ? 1 : 0);
