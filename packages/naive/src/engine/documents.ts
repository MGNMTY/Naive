// The document catalog (EE-218): which documents a venture makes, in which format, from which records, and in what
// order. A record is the source of truth; a document is an artifact rendered from records and never the record.
//
//   catalog()                       the catalog, packages/naive/src/functions/documents.json
//   kind(c, "one-pager")            one document kind, or null
//   climbTo(c, "live")              the rungs from the first rung up to that one, in order
//   rungBelow(c, "interactive")     the rung a rung comes after, or null for the first
//   prerequisites(c, "site-copy", "live")   what that rung needs before it is built, in the shape EE-217 reads
//   renderSections(c, kind, read)   each section as structured parts: its kind, how it shows, its sources, its Markdown
//   renderMarkdown(c, kind, read)   the reading copy, with every section citing the record it came from
//   renderMarkdown(c, kind, read, { audience })   the copy for one audience: a field above its clearance is withheld
//
// Everything here but catalog() and audienceTitles() is pure: it takes the catalog and, for the render, a function
// that reads a record. renderMarkdown reads audience titles through audienceTitles(). Readers are names already resolved.
// The I/O is packages/naive/src/engine/render-document.ts, the naive render command. Which records a section reads is
// packages/naive/src/engine/document-sources.ts, the one resolver every caller asks (`sourceOf`).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseFieldPath, valueAt } from "../core/field-path.ts";
import { whenEmpty } from "./document-selection.ts";
import { passagePath, sourceOf } from "./document-sources.ts";
import type { DocumentCatalog } from "../records/types/records.d.ts";
import { visibleTo, type Clearance, type Level } from "./visibility.ts";

const root = new URL("../../../..", import.meta.url).pathname;
export const CATALOG = "packages/naive/src/functions/documents.json";
export const AUDIENCES = "packages/naive/src/functions/audiences.json";

export type Kind = DocumentCatalog["kinds"][number];
export type Rung = DocumentCatalog["ladder"]["rungs"][number];
export type Format = DocumentCatalog["formats"][number];
export type Section = Kind["sections"][number];
/** What a rung needs before it is built, in the shape packages/naive/src/engine/prerequisites.ts reads (EE-217). */
export type Requires = { records: string[]; meetings: string[]; decisions: string[] };

/** The catalog Naive ships. */
export const catalog = (at: string = root): DocumentCatalog => JSON.parse(readFileSync(join(at, CATALOG), "utf8"));

/** The audience catalog's entries, as the file holds them. */
const audiencesIn = (at: string): readonly { id?: unknown; title?: unknown; clearance?: unknown }[] =>
  (JSON.parse(readFileSync(join(at, AUDIENCES), "utf8")) as { audiences?: { id?: unknown; title?: unknown; clearance?: unknown }[] }).audiences ?? [];

/** Each audience with its clearance, which says who is outside the business. */
export const audienceClearances = (at: string = root): readonly { readonly id: string; readonly clearance: string }[] =>
  audiencesIn(at).flatMap((a) => (typeof a.id === "string" && typeof a.clearance === "string" ? [{ id: a.id, clearance: a.clearance }] : []));

/** The audience catalog's titles, by id. An id it does not name is shown as the id. */
export function audienceTitles(at: string = root): Map<string, string> {
  return new Map(audiencesIn(at).flatMap((a) => (typeof a.id === "string" && typeof a.title === "string" ? [[a.id, a.title] as const] : [])));
}

/** "A and B", or "A, B and C". One name is itself. */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export const kind = (c: DocumentCatalog, id: string): Kind | null => c.kinds.find((k) => k.id === id) ?? null;
export const rung = (c: DocumentCatalog, id: string): Rung | null => c.ladder.rungs.find((r) => r.id === id) ?? null;
export const format = (c: DocumentCatalog, id: string): Format | null => c.formats.find((f) => f.id === id) ?? null;
/** The one rung with no rung below it, or null when the ladder has none or several. */
export const firstRung = (c: DocumentCatalog): Rung | null => {
  const roots = c.ladder.rungs.filter((r) => r.after === null);
  return roots.length === 1 ? roots[0] : null;
};
export const rungBelow = (c: DocumentCatalog, id: string): Rung | null => {
  const r = rung(c, id);
  return r?.after ? rung(c, r.after) : null;
};

/**
 * The rungs a document climbs to reach `to`, first rung first, `to` last. Empty when `to` is not a rung or the chain
 * does not reach a first rung, which check-documents reports as a broken ladder.
 */
export function climbTo(c: DocumentCatalog, to: string): Rung[] {
  const chain: Rung[] = [];
  const seen = new Set<string>();
  let at = rung(c, to);
  while (at) {
    if (seen.has(at.id)) return [];
    seen.add(at.id);
    chain.unshift(at);
    if (at.after === null) return chain;
    at = rung(c, at.after);
  }
  return [];
}

/**
 * What a rung of one document kind needs before it is built: the rung below it as a live artifact a person approved
 * (the ladder's own requirement, fail closed), plus whatever that rung's `requires` adds. The artifact path is the one
 * render-document.ts writes, artifacts/<kind>-<rung>.json.
 */
export function prerequisites(c: DocumentCatalog, kindId: string, rungId: string): Requires {
  const r = rung(c, rungId);
  const below = rungBelow(c, rungId);
  const extra = r?.requires ?? {};
  return {
    records: [...(below ? [artifactPath(kindId, below.id)] : []), ...(extra.records ?? [])],
    meetings: [...(extra.meetings ?? [])],
    decisions: [...(extra.decisions ?? [])],
  };
}

/** Where the artifact record of one kind at one rung lives, as a logical path. A copy for one audience has its own. */
export const artifactPath = (kindId: string, rungId: string, audience?: string): string => `artifacts/${kindId}-${rungId}${audience ? `-for-${audience}` : ""}.json`;
/** Where the reading copy itself lives, beside its artifact record. */
export const outputPath = (kindId: string, rungId: string, ext: string, audience?: string): string => `artifacts/${kindId}-${rungId}${audience ? `-for-${audience}` : ""}.${ext}`;

const SECTION = /<!-- naive:section ([a-z0-9-]+) -->\n([\s\S]*?)<!-- naive:end -->/g;
/** A line a render writes that is not the person's words: a placeholder for what is missing, or a citation. */
const MACHINE = /^(_(None on record|Not recorded|To write|Still to prepare|Not written yet|To be written from|Withheld for)[^_]*_|Source: .*|\[\^\d+\]: .*)$/;

/**
 * Each marked section of a Markdown document, by id, as the person's words: the heading, placeholders, citations and
 * footnote marks taken off. It reads the passages file and a whole rendered document alike, so the Obsidian read-back
 * and the render share one parser. A section with no words of its own maps to "". Pure.
 */
export function passagesFrom(text: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of text.replace(/\r\n/g, "\n").matchAll(SECTION)) {
    const lines = m[2].split("\n");
    if (/^#{1,6} /.test(lines.find((l) => l.trim()) ?? "")) lines.splice(lines.findIndex((l) => l.trim()), 1);
    const words = lines.filter((l) => !MACHINE.test(l.trim()) && !/^<!-- naive:/.test(l.trim())).map((l) => l.replace(/ ?\[\^\d+\]/g, ""));
    out.set(m[1], words.join("\n").trim());
  }
  return out;
}

/**
 * The passages file for one document kind: its title, then every written section and hole in catalog order under its
 * heading, holding the person's words or, when there are none yet, the sentence saying what to write. Pure.
 */
export function passagesMarkdown(c: DocumentCatalog, kindId: string, passages: ReadonlyMap<string, string> | Record<string, string>): string {
  const k = kind(c, kindId);
  if (!k) throw new Error(`no document kind ${kindId} in ${CATALOG}: ${c.kinds.map((x) => x.id).join(", ")}`);
  const get = (id: string) => (passages instanceof Map ? passages.get(id) : (passages as Record<string, string>)[id])?.trim() ?? "";
  const lines = [`# ${k.title}`, ""];
  for (const s of k.sections) {
    if (s.write === undefined && s.hole === undefined) continue;
    const text = get(s.id);
    lines.push(`<!-- naive:section ${s.id} -->`, `## ${s.title}`, "", text || missingLine(s), "", "<!-- naive:end -->", "");
  }
  return lines.join("\n");
}

/**
 * A record as the render reads it: its logical path and its parsed body, or null when the record is missing. The
 * section that asks is given too, so a reader that applies a section's `where` answers with the records it selects.
 */
export type Read = (_path: string, _section?: Section) => Found[];
/** The party a record is shown under in the business's own copy: its id, its name, and the record the name is read from. */
export type Under = { readonly id: string; readonly name: string; readonly path?: string };
type Found = { path: string; body: unknown; under?: Under };

/** One table cell as the record holds it: a number stays a number. */
export type Cell = string | number | boolean | null;
/** Where a section's words came from: a record, the field in it, and for a row of an array inside it, the item's index. */
export type SectionSource = { path: string; field?: string; item?: number };
/** One section as the render made it, for a caller that wraps or reads sections back (the Obsidian mirror, EE-282). */
export type RenderedSection = {
  id: string;
  title: string;
  /** bound reads record fields; written is prose kept in documents/<kind>.json; hole is a fact no record type holds. */
  kind: "bound" | "written" | "hole";
  as: "text" | "list" | "table" | "entries";
  /** Bound text and list: each record (or item) that gave words. Table: each row in order. Entries: each key, as its field. Written or hole: the passage, where an edit goes. */
  sources: SectionSource[];
  /** The section's Markdown, heading included, or "" when an optional section shows nothing. */
  markdown: string;
  /** Text from one record, or a passage: the string. List: the bullets. Table: the cells, row by row. Entries: [key, value] rows. Otherwise null. */
  value: string | string[] | Cell[][] | null;
};
/**
 * How a render is laid out: markers wrap each section for read-back, and link gives a table row's first cell as a link
 * to its record, from the record's path and the cell's text (a Markdown link, or a wikilink in Obsidian), or null.
 *
 * `markers: true` wraps each section and puts a table's record paths before it. `markers: "sections"` writes the two
 * section markers alone, which is all a read-back needs: it works out each row's record from the records themselves
 * (`renderSections(...).sources`), so nothing reads the rows marker, and on a page a person reads every day that
 * marker is one line of up to forty-six paths. The business folder's pages ask for `"sections"`.
 */
export type RenderOptions = { markers?: boolean | "sections"; link?: (_path: string, _text: string) => string | null; audience?: Audience };
/**
 * Who a copy is rendered for (EE-303): the audience's title, its clearance from audiences.json, and the level of each
 * cited field, which the caller reads from the records' visibility sidecars. A record that is confidential as a whole
 * gives confidential for every field. A bound field whose value sits above the clearance is shown as "Withheld for
 * <title>", keeping its citation; a written section or a hole is the person's words for this kind and is shown.
 *
 * A section that gathers records leaves nothing of one that is withheld whole from someone outside the business (a
 * clearance other than `internal`): no row, no file name in a footnote and no count, because each of those tells the
 * reader that the record exists. A record of the business that is one of its kind keeps its marker and its citation.
 */
export type Audience = { /** Its id, which names the copy's own record. */ id?: string; title: string; clearance: Clearance; levelOf: (_path: string, _field: string) => Level };
/** The marker a withheld value shows, without the italics. */
export const withheld = (a: Audience): string => `Withheld for ${a.title}`;

const isObject = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v);
/** The last field a path names, for the phrase a missing section shows ("the problem's statement"). */
const leafName = (path: string): string => {
  const steps = parseFieldPath(path) ?? [];
  for (let i = steps.length - 1; i >= 0; i--) { const s = steps[i]; if (s && s.k === "field") return s.name; }
  return path;
};
const strings = (v: unknown): string[] | null =>
  typeof v === "string" ? [v] : Array.isArray(v) && v.every((x) => typeof x === "string") ? v as string[] : null;
const cell = (v: unknown): Cell =>
  typeof v === "string" || typeof v === "number" || typeof v === "boolean" ? v
    : Array.isArray(v) && v.every((x) => typeof x === "string" || typeof x === "number") ? v.join(", ") : null;
/** A cell as the copy shows it. */
// A large number is grouped by thousands, the way a reader expects money and counts; a year-sized one stays as it is.
export const cellText = (c: Cell): string => (c === null ? "" : typeof c === "boolean" ? (c ? "Yes" : "No")
  : typeof c === "number" && Math.abs(c) >= 10000 ? c.toLocaleString("en-US", { maximumFractionDigits: 2 })
  : String(c).replace(/\r?\n/g, " ").replace(/\|/g, "\\|").trim());
/** A map key as a reader says it: primary_dark, primaryDark and primary-dark all read "Primary dark". */
export const humanize = (key: string): string => {
  const words = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};
/** A column's field read from a row: a leading ^ reads the record a row from items sits in. */
const columnValue = (f: string, r: { row: unknown; record: unknown }): unknown => (f.startsWith("^") ? valueAt(r.record, f.slice(1)) : valueAt(r.row, f));
const columnCite = (s: Section, f: string): string => (f.startsWith("^") ? f.slice(1) : s.items ? `${s.items}.${f}` : f);
const cite = (paths: string[], fields: string[]) =>
  `Source: ${[...new Set(paths)].map((p) => `\`${p}\``).join(", ")}${fields.length ? ` (${fields.map((f) => `\`${f}\``).join(", ")})` : ""}`;

/** Whether a value says something: not absent, not an empty text, and not a list or an object in which nothing says something. */
const says = (v: unknown): boolean => v !== undefined && v !== null && v !== "" && (typeof v !== "object" || Object.values(v).some(says));
/** The rows of a table or list: each record, or each item of the array at `items` inside each record. With `holding`, only those that hold one of its fields. */
const rowsOf = (s: Section, found: Found[]): { path: string; item?: number; row: unknown; record: unknown }[] => {
  const rows = found.flatMap(({ path, body }) => {
    if (!s.items) return [{ path, row: body, record: body }];
    const list = valueAt(body, s.items);
    return Array.isArray(list) ? list.map((row, item) => ({ path, item, row, record: body })) : [];
  });
  return s.holding === undefined ? rows : rows.filter((r) => s.holding?.some((f) => says(valueAt(r.row, f))));
};

/** What a section prints of one record: each value it shows and the field that cites it, blanks left out. */
const printed = (s: Section, record: Found): { field: string; value: unknown }[] => {
  const name = s.field ?? "";
  const all = s.as === "table" ? rowsOf(s, [record]).flatMap((r) => (s.columns ?? []).map((c) => ({ field: columnCite(s, c.field), value: cell(columnValue(c.field, r)) as unknown })))
    : s.as === "list" && s.field ? rowsOf(s, [record]).map((r) => ({ field: s.items ? `${s.items}.${name}` : name, value: valueAt(r.row, name) }))
    : s.field ? [{ field: name, value: valueAt(record.body, name) }] : [];
  return all.filter(({ value }) => value !== null && value !== undefined && value !== "" && !(Array.isArray(value) && value.length === 0));
};

/** The text of a passage the person wrote for one section, or null when documents/<kind>.md holds none. */
const passageOf = (read: Read, kindId: string, id: string): string | null => {
  const body = read(passagePath(kindId))[0]?.body;
  const text = typeof body === "string" ? passagesFrom(body).get(id) : undefined;
  return text ? text : null;
};

type Made = Omit<RenderedSection, "markdown"> & { lines: string[]; missing?: string };

/** The first sentence of a catalog sentence: what a reader needs, before the note for whoever builds the record type. */
const firstSentence = (t: string): string =>
  (/^(.+?[.!?])(\s|$)/.exec(t.trim())?.[1] ?? t.trim()).split(/,? which no record type|; /)[0].replace(/[.!?]$/, "");
/** A record a section reads, as a reader names it: strategy/problem.json is the problem, offers/*.json the offers. */
const noun = (from: string): string => {
  const parts = from.replace(/\.[a-z]+$/, "").split("/").filter((p) => p !== "*" && p !== "");
  const last = (parts.at(-1) ?? from).replace(/\*/g, "");
  return last === "venture" ? "business profile" : humanize(last).toLowerCase();
};
/** What a written section or a hole says while nobody has written it, in a reader's words. */
const missingLine = (s: Section): string => (s.hole !== undefined ? `_Still to prepare: ${firstSentence(s.hole)}._` : `_Not written yet. ${s.write}_`);

/**
 * One section's lines and parts. A bound text section shows the value when it is a string or a list of strings, else
 * what is missing, and the citation; a list shows one bullet per string; a table one row per record or item. A hole
 * or a written section shows the passage from documents/<kind>.json when there is one, else the hole or what to write.
 * A fact no record holds is shown, never filled in. An optional bound section leaves the hole out, and goes out itself
 * when every record it reads is a hole.
 */
function section(s: Section, kindId: string, read: Read, opts: RenderOptions): Made {
  const as = s.as ?? "text";
  const head = [`## ${s.title}`, ""];
  const src = sourceOf(s, kindId);
  if (src !== null && src.passage) {
    const kind = s.hole !== undefined ? "hole" as const : "written" as const;
    const at = { path: src.from, field: s.id };
    const text = passageOf(read, kindId, s.id);
    // A fact the catalog knows no record type holds yet is shown as a hole (EE-230) until a passage fills it.
    const lines = text !== null ? [...head, text, "", cite([at.path], [at.field]), ""] : [...head, missingLine(s), ""];
    return { id: s.id, title: s.title, kind, as, sources: [at], value: text, lines, ...(text === null ? { missing: s.hole !== undefined ? firstSentence(s.hole) : "not written yet" } : {}) };
  }
  const who = opts.audience;
  /** Whether the value at this record's field sits above the audience's clearance. */
  const hidden = (path: string, field: string): boolean => who !== undefined && !visibleTo(who.levelOf(path, field), who.clearance);
  /** Whether a gathered record is withheld whole from someone outside, so that nothing of it may be left. */
  const gone = (r: Found): boolean => {
    if (who === undefined || who.clearance === "internal" || src?.gathers !== true) return false;
    const shown = printed(s, r);
    return shown.length > 0 && shown.every(({ field }) => hidden(r.path, field));
  };
  const found = src === null ? [] : read(src.from, s).filter((r) => !gone(r));
  const mark = who ? `_${withheld(who)}_` : "";
  const markLine = who ? `_${withheld(who)}._` : "";
  const made = (lines: string[], sources: SectionSource[], value: RenderedSection["value"], missing?: string): Made =>
    ({ id: s.id, title: s.title, kind: "bound", as, sources, value, lines: lines.length ? [...head, ...lines] : [], ...(missing && lines.length ? { missing } : {}) });
  const what = s.from === undefined ? "its record" : `the ${noun(s.from)}${s.field && as !== "table" ? `${noun(s.from).endsWith("s") ? "'" : "'s"} ${humanize(leafName(s.field)).toLowerCase()}` : ""}`;
  const gap = (): [string[], SectionSource[], null, string?] => {
    if (s.where === undefined) return [s.optional ? [] : [`_Still to prepare: ${what}._`, ""], [], null, what];
    // A section that selects its records and found none owes nothing, so it is not listed as still to prepare.
    const empty = whenEmpty(s);
    return [empty._tag === "Says" ? [empty.line, ""] : [], [], null];
  };
  if (!found.length) return made(...gap());
  if (found.some((r) => r.under !== undefined)) return grouped(s, found, (rows) => section(s, kindId, () => rows, opts), hidden, mark);

  if (as === "table") {
    const columns = s.columns ?? [];
    const rows = rowsOf(s, found);
    if (!rows.length) return made(...gap());
    const value = rows.map((r) => columns.map((c) => {
      const v = cell(columnValue(c.field, r));
      return v !== null && v !== "" && hidden(r.path, columnCite(s, c.field)) ? mark : v;
    }));
    const body = rows.map((r, i) => value[i].map((c, j) => {
      const text = cellText(c);
      return (j === 0 && opts.link ? opts.link(r.path, text || r.path) : null) ?? text;
    }));
    const lines = [
      ...(opts.markers === true ? [`<!-- naive:rows ${rows.map((r) => (r.item === undefined ? r.path : `${r.path}#items/${r.item}`)).join(",")} -->`] : []),
      `| ${columns.map((c) => cellText(c.title)).join(" | ")} |`,
      `| ${columns.map(() => "---").join(" | ")} |`,
      ...body.map((cells) => `| ${cells.join(" | ")} |`),
      "",
      cite(rows.map((r) => r.path), columns.map((c) => columnCite(s, c.field))),
      "",
    ];
    return made(lines, rows.map((r) => (r.item === undefined ? { path: r.path } : { path: r.path, item: r.item })), value);
  }

  if (as === "entries" && s.field) {
    const name = s.field;
    // A withheld map is one row, so neither its keys nor how many it has reach the audience.
    const rows = found.flatMap(({ path, body }) => {
      const map = valueAt(body, name);
      if (!isObject(map)) return [];
      if (hidden(path, name)) return [{ path, key: mark, v: null, shown: mark }];
      return Object.entries(map).map(([key, v]) => ({ path, key, v: cell(v), shown: humanize(key) }));
    });
    if (!rows.length) return made(...gap());
    const lines = [
      ...(opts.markers === true ? [`<!-- naive:rows ${rows.map((r) => `${r.path}#entries/${r.key}`).join(",")} -->`] : []),
      "| Key | Value |",
      "| --- | --- |",
      ...rows.map((r) => `| ${cellText(r.shown)} | ${cellText(r.v)} |`),
      "",
      cite(rows.map((r) => r.path), [name]),
      "",
    ];
    return made(lines, rows.map((r) => ({ path: r.path, field: `${name}.${r.key}` })), rows.map((r) => [r.key, r.v]));
  }

  if (as === "list" && s.field) {
    const name = s.field;
    const cited = s.items ? `${s.items}.${name}` : name;
    // A withheld row is one bullet, however many strings it holds.
    const rows = rowsOf(s, found).flatMap((r) => {
      const vs = (strings(valueAt(r.row, name)) ?? []).map((v) => v.trim()).filter(Boolean);
      return vs.length && hidden(r.path, cited) ? [{ ...r, v: markLine }] : vs.map((v) => ({ ...r, v }));
    });
    if (!rows.length) return made(...gap());
    const sources = rows.map((r) => ({ path: r.path, field: name, ...(r.item === undefined ? {} : { item: r.item }) }));
    return made([...rows.map((r) => `- ${r.v}`), "", cite(rows.map((r) => r.path), [cited]), ""], sources, rows.map((r) => r.v));
  }

  const body: string[] = [];
  const sources: SectionSource[] = [];
  let value: RenderedSection["value"] = null;
  let missing: string | undefined;
  for (const { path, body: record } of found) {
    if (!s.field) {
      body.push(`_To be written from the ${noun(path)}._`, "", cite([path], []), "");
      sources.push({ path });
      missing = what;
      continue;
    }
    const v = valueAt(record, s.field);
    const filled = (typeof v === "string" && v.trim()) || (Array.isArray(v) && v.length && v.every((x) => typeof x === "string"));
    if (filled && hidden(path, s.field)) { body.push(markLine, ""); value = found.length === 1 ? mark : null; }
    else if (typeof v === "string" && v.trim()) { body.push(v.trim(), ""); value = found.length === 1 ? v.trim() : null; }
    else if (Array.isArray(v) && v.every((x) => typeof x === "string") && v.length) { body.push(...v.map((x) => `- ${x}`), ""); value = found.length === 1 ? v as string[] : null; }
    else { if (!s.optional) { body.push(`_Still to prepare: ${what}._`, ""); missing = what; } continue; }
    body.push(`Source: \`${path}\` (\`${s.field}\`)`, "");
    sources.push({ path, field: s.field });
  }
  return made(body, sources, value, missing);
}

/**
 * One section whose records are each shown under a party: a heading per party, in the order their first record comes,
 * then the section as it would read for that party alone. The heading's name is cited after the block, and a name above
 * the audience's clearance is withheld. Such a section has no one value to read back, so its value is null.
 */
function grouped(s: Section, found: Found[], of: (_rows: Found[]) => Made, hidden: (_path: string, _field: string) => boolean, mark: string): Made {
  const parties = new Map<string, { under: Under | undefined; rows: Found[] }>();
  for (const { under, ...r } of found) {
    const key = under?.id ?? "";
    const party = parties.get(key) ?? { under, rows: [] };
    party.rows.push(r);
    parties.set(key, party);
  }
  const parts = [...parties.values()].map(({ under, rows }) => ({ under, made: of(rows) })).filter(({ made }) => made.lines.length > 0);
  const lines = parts.flatMap(({ under, made }) => {
    const name = under?.path !== undefined && hidden(under.path, "name") ? mark : cellText(under?.name ?? "");
    return [`### ${name}`, "", ...made.lines.slice(2), ...(under?.path === undefined ? [] : [cite([under.path], ["name"]), ""])];
  });
  const missing = parts.find(({ made }) => made.missing !== undefined)?.made.missing;
  return { id: s.id, title: s.title, kind: "bound", as: s.as ?? "text", sources: parts.flatMap(({ made }) => made.sources), value: null,
    lines: lines.length ? [`## ${s.title}`, "", ...lines] : [], ...(missing === undefined ? {} : { missing }) };
}

/** Each section of one document kind as the render makes it, wrapped in markers when asked, in catalog order. Pure. */
function sectionsOf(c: DocumentCatalog, kindId: string, read: Read, opts: RenderOptions): Made[] {
  const k = kind(c, kindId);
  if (!k) throw new Error(`no document kind ${kindId} in ${CATALOG}: ${c.kinds.map((x) => x.id).join(", ")}`);
  return k.sections.map((s) => {
    const m = section(s, k.id, read, opts);
    return opts.markers && m.lines.length ? { ...m, lines: [`<!-- naive:section ${m.id} -->`, ...m.lines, "<!-- naive:end -->", ""] } : m;
  });
}

/**
 * Every section of one document kind as structured parts: its kind (bound, written or hole), how it shows, the
 * records and fields it came from, its Markdown and its value. The Obsidian mirror wraps each in markers and reads
 * edits back against it (EE-282). Pure.
 */
export function renderSections(c: DocumentCatalog, kindId: string, read: Read, opts: RenderOptions = {}): RenderedSection[] {
  return sectionsOf(c, kindId, read, opts).map(({ lines, missing: _missing, ...m }) => ({ ...m, markdown: lines.join("\n") }));
}

/**
 * Turns each citation line into a footnote, so the body reads without paths (EE-282). The mark goes on the last line
 * of the block the citation follows (inside the last cell of a table's last row), and the notes go at the end, where
 * a reader can still check every claim. Markers and headings are left as they are. Pure.
 */
export function footnoted(lines: string[]): { body: string[]; notes: string[] } {
  const body: string[] = [];
  const notes: string[] = [];
  for (const line of lines) {
    if (!/^Source: /.test(line)) { body.push(line); continue; }
    let j = body.length - 1;
    while (j >= 0 && body[j].trim() === "") j--;
    if (j < 0 || /^(#|<!-- naive:)/.test(body[j])) { body.push(line); continue; }
    const n = notes.length + 1;
    notes.push(`[^${n}]: ${line}`);
    body[j] = body[j].startsWith("|") && body[j].trimEnd().endsWith("|") ? body[j].trimEnd().replace(/ ?\|$/, ` [^${n}] |`) : `${body[j]} [^${n}]`;
    // The blank lines between the block and its citation go with the citation; the one after it stays.
    while (body.length && body[body.length - 1].trim() === "") body.pop();
  }
  return { body, notes };
}

/**
 * The reverse of footnoted: each footnote mark taken off its line and its citation put back on the line after the
 * block, so a checker that reads citation lines (the artifact lint, the citation check) reads a footnoted copy as it
 * reads the older inline form. A copy with no footnotes comes back unchanged. Pure.
 */
export function unfootnoted(text: string): string {
  const notes = new Map<string, string>();
  const kept: string[] = [];
  for (const line of text.split("\n")) {
    const def = /^\[\^(\d+)\]: (Source: .*)$/.exec(line);
    if (def) notes.set(def[1], def[2]); else kept.push(line);
  }
  if (!notes.size) return text;
  const out: string[] = [];
  for (const line of kept) {
    const refs = [...line.matchAll(/ ?\[\^(\d+)\]/g)].map((m) => m[1]).filter((n) => notes.has(n));
    if (!refs.length) { out.push(line); continue; }
    out.push(line.replace(/ ?\[\^(\d+)\]/g, (m, n: string) => (notes.has(n) ? "" : m)));
    for (const n of refs) out.push("", notes.get(n) as string);
  }
  return out.join("\n");
}

/** Who a document is for and where it stands, for its title block. `readers` are party names, already resolved. */
export type TitleBlock = { business?: string; status?: "draft" | "ready" | "approved"; approved_by?: string; readers?: readonly string[] };

const longDate = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
};

/**
 * The reading copy of one document kind, as Markdown, laid out for a reader (EE-282): a title block with the business,
 * the date, the status and a Written for line, then the sections with plain headings, each claim marked with a footnote that cites the
 * record and field it came from, and one "Still to prepare" list at the end naming every section that still waits on a
 * record or on the person's words. A fact no record holds is shown as missing and never filled in. `read` returns
 * every record matching a section's `from` (one for a plain path, any number for a path with *) and the document's
 * own passages at passagePath(kind). With `markers`, each section is wrapped in `<!-- naive:section <id> -->` and
 * `<!-- naive:end -->`, which a reader never sees, and a table carries its rows' record paths before it;
 * with `markers: "sections"` the section markers are written and the rows marker is left out.
 */
export function renderMarkdown(c: DocumentCatalog, kindId: string, read: Read, { at, business, status = "draft", approved_by, readers, ...opts }: { at: string } & TitleBlock & RenderOptions): string {
  const k = kind(c, kindId);
  if (!k) throw new Error(`no document kind ${kindId} in ${CATALOG}: ${c.kinds.map((x) => x.id).join(", ")}`);
  const made = sectionsOf(c, k.id, read, opts);
  const state = status === "approved" ? `Approved${approved_by ? ` by ${approved_by}` : ""}` : status === "ready" ? "Ready for review" : "Draft";
  const who = opts.audience ? opts.audience.title : joinNames(k.audience.map((id) => audienceTitles().get(id) ?? id));
  const named = readers?.length ? `: ${joinNames(readers)}` : "";
  const lines = [`# ${k.title}`, "", [business ? `**${business}**` : null, longDate(at), state].filter(Boolean).join(" · "), "", `Written for ${who}${named}.`, ""];
  const { body, notes } = footnoted(made.flatMap((m) => m.lines));
  lines.push(...body);
  const waiting = made.filter((m) => m.missing);
  if (waiting.length) lines.push("---", "", "**Still to prepare**", "", ...waiting.map((m) => `- ${m.title}: ${m.missing}.`), "");
  const highest = k.highest_rung;
  lines.push("---", "", `_${k.purpose}. For ${k.audience.join(", ")}. Built from the business's records${highest === "reading-copy" ? "" : `; once approved it can become ${highest === "slides" ? "slides" : highest === "interactive" ? "an interactive page" : "a live page"}`}._`, "");
  if (notes.length) lines.push(...notes, "");
  return lines.join("\n");
}
