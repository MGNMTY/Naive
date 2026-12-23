// The one reader and writer of a text record (a page of marketing content): a header of fields between two --- lines,
// then the words. A program and the router work on the record, a person edits the file, and both read it here. The id is
// the file's path below its root, so the header never holds it. Everything here is pure.

/** What a header field may hold. */
export type TextValue = string | boolean | readonly string[];

/** A text record as code holds it: its id, its header's fields and its words. */
export type TextRecord = { readonly id: string; readonly body: string; readonly [field: string]: TextValue | undefined };

/** A page's header: every value a string, a list, or true or false. */
export type Meta = { [field: string]: string | string[] | boolean };

type Parsed = { readonly meta: Meta; readonly body: string; readonly problems: string[]; readonly header: boolean };

const HEADER = /^---\r?\n(?:([\s\S]*?)\r?\n)?---(?:\r?\n|$)/;
const NO_HEADER = "the text has no header: it starts with --- on a line of its own, then one field a line, then ---";
const BY_PATH = "id", BELOW = "body", YES_OR_NO = "publish";

/** A value without its quotes. A double quoted value is read as JSON, which is how encodeText writes it. */
function unquoted(v: string): string {
  if (v.length > 1 && v.startsWith("\"") && v.endsWith("\"")) {
    try { return String(JSON.parse(v)); } catch { return v.slice(1, -1); }
  }
  return v.length > 1 && v.startsWith("'") && v.endsWith("'") ? v.slice(1, -1).replaceAll("''", "'") : v;
}

const inlineItems = (inside: string): string[] =>
  (inside.match(/(?:"(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^,])+/g) ?? []).map((s) => s.trim()).filter(Boolean).map(unquoted);

function valueOf(field: string, raw: string): string | string[] | boolean {
  if (raw === "") return [];
  if (raw.startsWith("[") && raw.endsWith("]")) return inlineItems(raw.slice(1, -1));
  const v = unquoted(raw);
  return (raw === v || field === YES_OR_NO) && (v === "true" || v === "false") ? v === "true" : v;
}

function parse(text: string): Parsed {
  const m = text.match(HEADER);
  if (!m) return { meta: {}, body: text, problems: [], header: false };
  const fields = new Map<string, string | string[] | boolean>(), problems: string[] = [];
  let list: string[] | null = null;
  for (const [i, line] of (m[1] ?? "").split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const field = line.match(/^([A-Za-z_][\w-]*)\s*:(?:\s+(.*))?$/), item = line.match(/^\s*-\s+(.*)$/);
    if (field?.[1] !== undefined) {
      const name = field[1], value = valueOf(name, (field[2] ?? "").trim());
      list = null;
      if (fields.has(name)) problems.push(`header line ${i + 1} gives ${name} a second time`);
      else { fields.set(name, value); if (Array.isArray(value)) list = value; }
    } else if (item?.[1] !== undefined && list) list.push(unquoted(item[1].trim()));
    else problems.push(`header line ${i + 1} is not a field: ${line}`);
  }
  return { meta: Object.fromEntries(fields), body: text.slice(m[0].length), problems, header: true };
}

/** A page's header and the text below it, exactly as it stands. Text with no header has no fields. */
export function frontmatter(text: string): { meta: Meta; body: string } {
  const { meta, body } = parse(text);
  return { meta, body };
}

/** The record a text file holds, and what in its header could not be placed. A caller that writes refuses on a problem. */
export function decodeText(text: string, id: string): { readonly record: TextRecord; readonly problems: readonly string[] } {
  const { meta: { [BY_PATH]: ownId, [BELOW]: ownBody, ...fields }, body, problems, header } = parse(text);
  const lines = text.split(/\r?\n/), lineOf = (field: string) => lines.findIndex((l) => l.startsWith(`${field}:`));
  if (ownId !== undefined) problems.push(`header line ${lineOf(BY_PATH)} gives id, which the file's path gives`);
  if (ownBody !== undefined) problems.push(`header line ${lineOf(BELOW)} gives body, which is the text below the header`);
  if (!header) problems.push(NO_HEADER);
  // One blank line parts the header from the words, and one line ending closes the file: encodeText adds both.
  const eol = text.startsWith("---\r\n") ? "\r\n" : "\n";
  const words = header && body.startsWith(eol) ? body.slice(eol.length) : body;
  return { record: { ...fields, id, body: words.endsWith(eol) ? words.slice(0, -eol.length) : words }, problems };
}

// A string another reader of YAML would also take for this string; any other is written in double quotes.
const PLAIN = /^[\p{L}\p{N}_./](?:[^\s:#"\\]|[:#](?=\S)| (?=[^\s#]))*$/u;
const written = (s: string): string => PLAIN.test(s) && !/^(?:true|false|null|yes|no|on|off)$/i.test(s) && !s.includes(",") ? s : JSON.stringify(s);

/** The file's text for a record: its fields in the order the record holds them, then its words. decodeText reads it back the same. */
export function encodeText({ id: _, body, ...fields }: TextRecord): string {
  const lines = Object.entries(fields).flatMap(([field, v]) =>
    v === undefined ? []
      : typeof v === "boolean" ? [`${field}: ${v}`]
      : typeof v === "string" ? [`${field}: ${written(v)}`]
      : v.length === 0 ? [`${field}: []`]
      : [`${field}:`, ...v.map((s) => `  - ${written(s)}`)]);
  return ["---", ...lines, "---", "", body, ""].join("\n");
}
