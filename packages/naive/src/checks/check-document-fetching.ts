// Where every document fetches from, and everywhere each record is fetched to.
//   node packages/naive/src/checks/check-document-fetching.ts [--json] [--record <type>] [--document <kind>]
//
// A document is never written to: it fetches from the database (Torian, 2026-12-26). This check holds the document
// catalog to that, in both directions, which is the thing no single file said before:
//
//   - what one document fetches: every section with the logical path it reads, the record types that path resolves
//     to in the data model, and the field each column or line takes from them;
//   - where one record is fetched to: every document and section that reads it, so a record type's own page can say
//     "this is read by nine documents" and a change to it can be weighed before it is made.
//
// It fails when:
//   - a section reads nothing at all: neither a record path, a hole a person fills, nor words of its own;
//   - a section's path resolves to no record type in the data model, so it fetches from a table nobody writes;
//   - a section takes a field the schema of the record type it reads does not define;
//   - more sections are handwritten than the baseline below, which may only shrink. A handwritten section is one
//     whose words are the document's own passages rather than a record: a `write` section, which is prose, and a
//     `hole`, which a person fills in. They are the places a document still holds something the database does not.
//
// What it does not check. Whether a document's contents are the right contents is the register's question, held by
// check-document-contents.ts against the records each activity writes. Nor does it check
// that a document renders from what a business holds. This check is the wiring between them: that every passage of every
// document names where it fetches from, and that the reverse index is complete.

import { Effect } from "effect";
import { readJson } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { parseFieldPath, schemaHasPath } from "../core/field-path.ts";
import { catalog, type Kind } from "../engine/documents.ts";
import { recordPaths, recordTypesOf, sourceOf, type RecordPaths, type Section } from "../engine/document-sources.ts";
import { readDataModel, readSchema } from "../records/index.ts";
import { handOver } from "../../../effect-base/src/run.ts";

/** Today's handwritten sections, which may only shrink (EE-409). Lower it when one is bound to a record. */
export const BASELINE = { sections: 464, bound: 378, handwritten: 86, holes: 38, written: 48 };

/** What one section of a document fetches. */
export type Fetch = {
  readonly document: string;
  readonly section: string;
  /** The logical path it reads, or the document's own passages when it is handwritten. */
  readonly from: string;
  /** The record types in the data model that path resolves to, sorted. Empty for a handwritten section. */
  readonly types: readonly string[];
  /** True when it gathers every record beside the ones it names, a `*` in its path. */
  readonly gathers: boolean;
  /** Why it holds words rather than a record: prose of its own, or a hole a person fills. Null when it is bound. */
  readonly handwritten: "written" | "hole" | null;
  /** The fields it takes, as the section names them: a bound line's field, or a table's columns. */
  readonly fields: readonly string[];
};
/** One finding, in the order the check prints them. */
export type Finding = { readonly document: string; readonly section: string; readonly why: string };

const byString = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
const sectionId = (s: Section, at: number): string => (typeof s.id === "string" ? s.id : `section ${at + 1}`);

/**
 * The fields one section takes, as a path into the record it reads: a bound line's own `field`, and a table's
 * `columns`, each inside the list the table walks. A table over `items: "revenue_streams"` whose column is `name`
 * takes `revenue_streams[].name`, which is the path the schema defines. Pure.
 */
export const fieldsOf = (s: Section): readonly string[] => {
  const into = typeof s.items === "string" && s.items !== "" ? `${s.items}[].` : "";
  // A list over `items` reads its `field` inside each row, the same as a table's column (`as === "list"` in
  // documents.ts), so the path into the schema carries the list in front of it.
  const one = typeof s.field === "string" ? [s.field.startsWith("^") ? s.field.slice(1) : `${into}${s.field}`] : [];
  // A leading ^ reads the record the rows sit in rather than the row, as columnValue in documents.ts does.
  const many = Array.isArray(s.columns)
    ? s.columns.flatMap((c) => (typeof c?.field === "string" ? [c.field.startsWith("^") ? c.field.slice(1) : `${into}${c.field}`] : []))
    : [];
  return [...one, ...many];
};

/** What every section of one document kind fetches, in the order the document holds them. Pure. */
export function fetchesOf(k: Kind, types: readonly RecordPaths[]): readonly Fetch[] {
  return k.sections.map((s, at) => {
    const src = sourceOf(s, k.id);
    const hand = s.hole !== undefined ? "hole" as const : s.write !== undefined ? "written" as const : null;
    return {
      document: k.id,
      section: sectionId(s, at),
      from: src?.from ?? "",
      types: src === null || src.passage ? [] : recordTypesOf(src.from, types),
      gathers: src?.gathers === true,
      handwritten: hand,
      fields: fieldsOf(s),
    };
  });
}

/** Where each record type is fetched to: the documents and sections that read it, by type id. Pure. */
export function fetchedTo(fetches: readonly Fetch[]): Record<string, readonly string[]> {
  const to = new Map<string, string[]>();
  for (const f of fetches) {
    for (const t of f.types) {
      const at = to.get(t) ?? [];
      at.push(`${f.document}#${f.section}`);
      to.set(t, at);
    }
  }
  return Object.fromEntries([...to].sort((a, b) => byString(a[0], b[0])).map(([t, at]) => [t, at.sort(byString)]));
}

/** What is wrong with the wiring, most important first. A `schema` of null means the type has none to hold it to. */
export function findingsFor(
  fetches: readonly Fetch[],
  schemaOf: (type: string) => unknown | null,
): readonly Finding[] {
  const out: Finding[] = [];
  for (const f of fetches) {
    if (f.from === "") {
      out.push({ document: f.document, section: f.section, why: "reads nothing: no record path, no hole and no words of its own" });
      continue;
    }
    if (f.handwritten !== null) continue;
    if (f.types.length === 0) {
      out.push({ document: f.document, section: f.section, why: `fetches from ${f.from}, which resolves to no record type in the data model` });
      continue;
    }
    for (const field of f.fields) {
      const path = parseFieldPath(field);
      const held = path !== null && f.types.some((t) => {
        const schema = schemaOf(t);
        return schema === null ? false : schemaHasPath(schema, path);
      });
      if (!held) out.push({ document: f.document, section: f.section, why: `takes ${field}, which the schema of ${f.types.join(" or ")} does not define` });
    }
  }
  return out;
}

/** Every section of every document, and the reverse index, as this check reads them. */
export const checkDocumentFetching = Effect.fn("checkDocumentFetching")(function* () {
  const model = readDataModel();
  const types = recordPaths(model.records);
  const c = catalog();
  const fetches = c.kinds.flatMap((k) => fetchesOf(k, types));
  const schemas = new Map<string, unknown | null>();
  for (const t of new Set(fetches.flatMap((f) => f.types))) {
    const record = model.records.find((r) => r.id === t);
    const path = typeof record?.schema === "string" ? record.schema : null;
    schemas.set(t, path === null ? null : yield* readJson(path).pipe(Effect.orElseSucceed(() => null)));
  }
  const findings = findingsFor(fetches, (t) => schemas.get(t) ?? null);
  const counts = {
    sections: fetches.length,
    bound: fetches.filter((f) => f.handwritten === null && f.from !== "").length,
    handwritten: fetches.filter((f) => f.handwritten !== null).length,
    holes: fetches.filter((f) => f.handwritten === "hole").length,
    written: fetches.filter((f) => f.handwritten === "written").length,
  };
  const over = (Object.keys(BASELINE) as (keyof typeof BASELINE)[]).flatMap((k) =>
    // A section that fetches is what we want more of, and the total is only fetching plus handwritten, so neither
    // is held down: what may only shrink is what a document still holds that no record does.
    k === "bound" || k === "sections" ? [] : counts[k] > BASELINE[k] ? [`${counts[k]} ${k}, over the baseline of ${BASELINE[k]}`] : []);
  return { fetches, to: fetchedTo(fetches), counts, findings, over };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  const want = (flag: string): string | null => {
    const at = argv.indexOf(flag);
    return at < 0 || at + 1 >= argv.length ? null : argv[at + 1];
  };
  runMain(checkDocumentFetching().pipe(Effect.map((out) => {
    if (handOver([...out.findings.map((f) => `${f.document}#${f.section}: ${f.why}`), ...out.over], `${out.counts.sections} sections`)) return;
    const record = want("--record");
    const document = want("--document");
    if (argv.includes("--json")) {
      console.log(JSON.stringify(record !== null ? { record, fetched_to: out.to[record] ?? [] }
        : document !== null ? { document, fetches: out.fetches.filter((f) => f.document === document) }
        : out, null, 2));
    } else if (record !== null) {
      const at = out.to[record] ?? [];
      console.log(`${record} is fetched by ${at.length} sections: ${at.join(", ") || "none"}`);
    } else if (document !== null) {
      for (const f of out.fetches.filter((d) => d.document === document)) {
        console.log(`${f.section}: ${f.handwritten !== null ? `handwritten (${f.handwritten})` : `${f.from} -> ${f.types.join(", ")}${f.fields.length ? ` [${f.fields.join(", ")}]` : ""}`}`);
      }
    } else {
      const { sections, bound, handwritten, holes, written } = out.counts;
      console.log(`${sections} sections of ${new Set(out.fetches.map((f) => f.document)).size} documents: ${bound} fetch from the database, ${handwritten} are handwritten (${written} prose, ${holes} filled in by a person)`);
      console.log(`${Object.keys(out.to).length} record types are fetched by at least one document`);
    }
    for (const f of out.findings) console.log(`FAIL ${f.document}#${f.section}: ${f.why}`);
    for (const o of out.over) console.log(`FAIL ${o}`);
    if (out.findings.length + out.over.length > 0) process.exitCode = 1;
  })));
}
