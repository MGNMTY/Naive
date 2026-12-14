// Record generator for APQC's element definitions and suggested KPIs (packages/naive/src/functions/pcf-definitions.json).
// The definitions are APQC's, so the generator never writes one by hand: draft takes every element's definition and
// KPIs as scripts/import-pcf-definitions.ts read them from APQC's Definitions and Key Measures articles, takes the
// version, published month, source and attribution from pcf.json, and puts the entries in pcf.json's order. It refuses
// an id pcf.json lacks, an element of pcf.json with no entry, and an id given twice. format writes one entry per line,
// so the same articles always give the same bytes.
import { join } from "node:path";
import { cli, questions, readJson, repo, schemaOf, validate } from "./generate.ts";
import type { Pcf, PcfDefinitions } from "../../records/types/records.d.ts";
import { FILE as PCF_FILE } from "./pcf.ts";

export const record = "pcf-definitions";
export const FILE = "packages/naive/src/functions/pcf-definitions.json";
export type PcfDefinitionEntry = PcfDefinitions["definitions"][number];
export const NOTE = "Every element's definition and suggested KPIs verbatim from APQC's 13 Definitions and Key Measures articles for PCF 8.0 (March 2026), keyed by hierarchy id, in pcf.json's order. A KPI carries APQC's metric id in its Benchmarks on Demand portal. APQC grants a perpetual, worldwide, royalty-free license to use, copy, publish, modify, and create derivative works of the PCF, provided that all copies of the PCF and any derivative works contain the attribution above; keep it with every copy of this file and anything derived from it. Written by scripts/import-pcf-definitions.ts from the articles' text (pdftotext -layout); the articles are not kept in the repository.";
export const describe = () => ({ record, ask: questions(schemaOf(record).properties.definitions.items, "definitions[]."),
  derived: { header: "version, edition, published, source and attribution are pcf.json's", order: "entries in pcf.json's order, one per element" } });

export function draft(a: { definitions?: PcfDefinitionEntry[] }, { root = repo }: { root?: string } = {}) {
  if (!a.definitions?.length) return { ok: false, record, errors: ["the definitions are needed: each element's hierarchy id, definition and KPIs"] };
  const pcf = readJson(join(root, PCF_FILE)) as Pcf | null;
  if (!pcf) return { ok: false, record, errors: [`${PCF_FILE} is missing: the definitions are keyed by its elements`] };
  const given = new Map<string, PcfDefinitionEntry>();
  const errors: string[] = [];
  const known = new Set(pcf.elements.map((e) => e.id));
  for (const d of a.definitions) {
    if (given.has(d.id)) errors.push(`${d.id} is given twice`);
    if (!known.has(d.id)) errors.push(`${d.id} is no element of ${PCF_FILE}`);
    given.set(d.id, d);
  }
  for (const e of pcf.elements) if (!given.has(e.id)) errors.push(`${e.id} ${e.name} has no definition`);
  if (errors.length) return { ok: false, record, errors };
  const definitions = pcf.elements.map((e) => { const d = given.get(e.id)!; return { id: d.id, definition: d.definition, kpis: d.kpis.map(({ metric, kpi }) => ({ metric, kpi })) }; });
  const rec: PcfDefinitions = { version: pcf.version, edition: pcf.edition, published: pcf.published, source: pcf.source, attribution: pcf.attribution, note: NOTE, definitions };
  const v = validate(record, rec);
  return { ok: v.ok, record, file: FILE, draft: rec, errors: v.errors };
}

/** The file's bytes: the header as indented JSON, then one entry per line, in the order given. */
export function format(rec: PcfDefinitions): string {
  const { definitions, ...header } = rec;
  const head = JSON.stringify(header, null, 2).slice(0, -2);
  const line = (d: PcfDefinitionEntry) => `    {"id": ${JSON.stringify(d.id)}, "definition": ${JSON.stringify(d.definition)}, "kpis": [${d.kpis.map((k) => `{"metric": ${JSON.stringify(k.metric)}, "kpi": ${JSON.stringify(k.kpi)}}`).join(", ")}]}`;
  return `${head},\n  "definitions": [\n${definitions.map(line).join(",\n")}\n  ]\n}\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = await cli({ record, describe, draft });
