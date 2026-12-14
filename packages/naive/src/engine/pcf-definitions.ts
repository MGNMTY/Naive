// APQC's element definitions and suggested KPIs, read from the text of APQC's Definitions and Key Measures articles.
//
// APQC publishes one article per category of PCF 8.0 (March 2026), each a PDF. `pdftotext -layout` turns one into text,
// and `parseArticle` reads that text against the elements pcf.json already holds for the category: for each element in
// hierarchy order it finds the heading (the hierarchy id, the name, and the five-digit element id in brackets), takes the
// prose under it as the definition, and reads a "Suggested KPI" table under it as the KPIs, each with APQC's metric id.
// It is pure: the text and the elements in, the definitions and every element it could not find out.

import type { PcfElement } from "./generators/pcf.ts";

export interface Kpi {
  /** APQC's metric id in its Benchmarks on Demand portal. */
  readonly metric: string;
  readonly kpi: string;
}

export interface PcfDefinition {
  /** The hierarchy id, as pcf.json has it. */
  readonly id: string;
  /** The definition verbatim from APQC, its paragraphs separated by a blank line. Empty when APQC gives none. */
  readonly definition: string;
  readonly kpis: readonly Kpi[];
}

export interface Parsed {
  readonly definitions: readonly PcfDefinition[];
  /** Hierarchy ids whose heading the text does not hold. */
  readonly missing: readonly string[];
}

const FOOTER = /^K0125\d+\s+\d+\s+©/;
const LEADERS = /\.{5,}\s*\d+\s*$/;
const KPI_HEAD = /^Suggested KPIs?$/;
const KPI_COLUMNS = /^Metric ID\s+KPI$/;
const KPI_ROW = /^(\d{5,7})\s+(.+)$/;
const SENTENCE_END = /[.!?:)"”’]$/;

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Joins wrapped lines: a line ending in a hyphen keeps it and takes the next with no space. */
const joinLines = (lines: readonly string[]): string =>
  lines.reduce((acc, line) => (acc === "" ? line : acc.endsWith("-") ? acc + line : `${acc} ${line}`), "");

/** The category an article covers, from the heading near its top ("Category 1.0 Develop Vision and Strategy", or
 *  "9.0 Manage Financial Resources" in the one article that leaves out the word). */
export const categoryOf = (text: string): string | null => /^\s*(?:Category\s+)?(\d{1,2})\.0\s+[A-Z]/m.exec(text)?.[1] ?? null;

/** The body lines of one article: the definitions section, with page footers and the table of contents left out. */
export function bodyLines(text: string): string[] {
  const lines = text.split("\n").map((l) => l.trim());
  const start = lines.findIndex((l, i) => /^Definitions\b/.test(l) && i > lines.findIndex((x) => x === "Structure of the Article"));
  const end = lines.findIndex((l, i) => i > start && /^About APQC.s Process Classification Framework/.test(l));
  return lines.slice(start < 0 ? 0 : start + 1, end < 0 ? lines.length : end).filter((l) => !FOOTER.test(l) && !LEADERS.test(l));
}

/** Reads one element's block, the lines under its heading, into its definition and KPIs. */
export function readBlock(block: readonly string[]): { definition: string, kpis: Kpi[] } {
  const at = block.findIndex((l) => KPI_HEAD.test(l));
  const prose = at < 0 ? block : block.slice(0, at);
  const paragraphs: string[][] = [[]];
  for (const line of prose) {
    const current = paragraphs[paragraphs.length - 1];
    if (line === "") {
      // A blank line ends a paragraph only after a sentence: a page break inside a sentence is not one.
      if (current.length > 0 && SENTENCE_END.test(current[current.length - 1])) paragraphs.push([]);
      continue;
    }
    current.push(line);
  }
  const definition = paragraphs.filter((p) => p.length > 0).map(joinLines).join("\n\n");
  const kpis: { metric: string, lines: string[] }[] = [];
  if (at >= 0) {
    for (const line of block.slice(at + 1)) {
      if (line === "" || KPI_COLUMNS.test(line)) continue;
      const row = KPI_ROW.exec(line);
      if (row) kpis.push({ metric: row[1], lines: [row[2]] });
      else if (kpis.length > 0) kpis[kpis.length - 1].lines.push(line);
    }
  }
  return { definition, kpis: kpis.map((k) => ({ metric: k.metric, kpi: joinLines(k.lines) })) };
}

/** The definitions of one category's elements, read from its article's text. `elements` are that category's
 *  elements in hierarchy order. A heading is found only after the one before it, so the order is APQC's. */
export function parseArticle(text: string, elements: readonly PcfElement[]): Parsed {
  const lines = bodyLines(text);
  const found: { id: string, from: number, to: number }[] = [];
  const missing: string[] = [];
  let cursor = 0;
  for (const e of elements) {
    const head = new RegExp(`^${escape(e.id)}\\s`);
    const close = `(${e.pcf})`;
    let hit = -1, last = -1;
    for (let i = cursor; i < lines.length && hit < 0; i += 1) {
      if (!head.test(lines[i])) continue;
      // The name may wrap: the element id in brackets closes the heading within a few lines.
      for (let j = i; j < Math.min(i + 4, lines.length); j += 1) if (lines[j].includes(close)) { hit = i; last = j; break; }
    }
    if (hit < 0) { missing.push(e.id); continue; }
    found.push({ id: e.id, from: hit, to: last });
    cursor = last + 1;
  }
  const definitions = found.map((f, i) => {
    const next = found[i + 1]?.from ?? lines.length;
    return { id: f.id, ...readBlock(lines.slice(f.to + 1, next)) };
  });
  return { definitions, missing };
}
