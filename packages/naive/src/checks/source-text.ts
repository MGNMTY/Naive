// The text of a downloaded document, as a person reads it: a PDF, a Word, Excel, PowerPoint or OpenDocument file, a zip
// of such files, an old Word file, or a web page. Only check-document-sources.ts uses it, to look for headings in the documents a register cites.
//
// A PDF is read by unpdf (Mozilla's PDF.js, packed without its drawing parts). An Office file is a zip of XML parts, read
// with Node's zlib. An old Word file keeps its text in two encodings side by side, so both are read, from an even and from
// an odd byte: what comes out is good enough to look a heading up in, and for nothing else.
import { inflateRawSync } from "node:zlib";
import { Effect } from "effect";
import { ParseError } from "../core/effect/errors.ts";

/** What a file is, by its first bytes and never by its name. */
export type SourceKind = "pdf" | "office" | "old-office" | "page";

const starts = (bytes: Uint8Array, ...first: readonly number[]): boolean => first.every((b, i) => bytes[i] === b);
export const kindOf = (bytes: Uint8Array): SourceKind =>
  starts(bytes, 0x25, 0x50, 0x44, 0x46) ? "pdf" : starts(bytes, 0x50, 0x4b, 0x03, 0x04) ? "office" : starts(bytes, 0xd0, 0xcf, 0x11, 0xe0) ? "old-office" : "page";

const ENTITIES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
/** The words of a page or an XML part, with its markup and its scripts taken out. Pure. */
const words = (markup: string): string => markup
  .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, " ")
  .replace(/<!--[\s\S]*?-->/g, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&(?:#(\d{1,7})|#x([0-9a-f]{1,6})|([a-z]{2,8}));/gi, (whole, ten?: string, hex?: string, name?: string) => {
    if (name !== undefined) return ENTITIES[name.toLowerCase()] ?? " ";
    const n = ten !== undefined ? Number(ten) : parseInt(hex ?? "", 16);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : whole;
  });

/** The parts of an Office or an OpenDocument file that a reader sees. Its properties and its settings are not among them. */
const SEEN = /^(?:(?:word|xl|ppt)\/.*|content)\.xml$/;
/** An Office, an old Office or an OpenDocument file inside a zip that a publisher packed. */
const PACKED = /\.(?:docx?|dotx?|xlsx?|xltx?|pptx?|potx?|odt|ott|ods|ots|odp)$/i;

/** The files of a zip that `wanted` names, each with its name. */
const filesIn = (bytes: Uint8Array, wanted: (name: string) => boolean): readonly (readonly [string, Uint8Array])[] => {
  const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = b.length - 22;
  while (end >= 0 && b.readUInt32LE(end) !== 0x06054b50) end--;
  let at = b.readUInt32LE(end + 16);
  const out: (readonly [string, Uint8Array])[] = [];
  for (let left = b.readUInt16LE(end + 10); left > 0; left--) {
    const name = b.toString("utf8", at + 46, at + 46 + b.readUInt16LE(at + 28));
    if (wanted(name)) {
      const local = b.readUInt32LE(at + 42), from = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
      const data = b.subarray(from, from + b.readUInt32LE(at + 20));
      out.push([name, b.readUInt16LE(at + 10) === 8 ? inflateRawSync(data) : data]);
    }
    at += 46 + b.readUInt16LE(at + 28) + b.readUInt16LE(at + 30) + b.readUInt16LE(at + 32);
  }
  return out;
};

/** What an old Office file holds: its text stands in two encodings side by side, among bytes that are no text. */
const oldWords = (bytes: Uint8Array): string => {
  const b = Buffer.from(bytes);
  return [b.toString("latin1"), b.toString("utf16le"), b.subarray(1).toString("utf16le")].join("\n");
};

const partWords = (part: Uint8Array): string => words(Buffer.from(part).toString("utf8"));
/** The words of an Office or an OpenDocument file, or of each one in a zip. A zip inside a zip stays closed. */
const officeWords = (bytes: Uint8Array): string => filesIn(bytes, (name) => SEEN.test(name) || PACKED.test(name))
  .flatMap(([name, file]) => SEEN.test(name) ? [partWords(file)] : kindOf(file) === "old-office" ? [oldWords(file)] : filesIn(file, (part) => SEEN.test(part)).map(([, part]) => partWords(part)))
  .join("\n");

/**
 * The words in the fields of a PDF form: a template that is filled in on a screen may keep its labels there and not on the
 * page. PDF.js gives what a field shows as `textContent`, and the value of one that shows nothing as `fieldValue`.
 */
const fieldWords = (fields: readonly { readonly textContent?: unknown; readonly fieldValue?: unknown }[]): readonly string[] =>
  fields.flatMap((f) => [f.textContent, f.fieldValue].flat()).filter((v) => typeof v === "string");

/** PDF.js takes the bytes over, so it gets a copy. It is loaded only when a PDF is opened. */
const pdfWords = (bytes: Uint8Array): Promise<string> =>
  import("unpdf").then(({ extractText, getDocumentProxy }) => getDocumentProxy(bytes.slice(), { verbosity: 0 }).then((pdf) => Promise.all([
    extractText(pdf, { mergePages: true }).then((r) => r.text),
    ...Array.from({ length: pdf.numPages }, (_, i) => pdf.getPage(i + 1).then((page) => page.getAnnotations()).then((found) => fieldWords(found).join("\n"))),
  ]))).then((texts) => texts.join("\n"));

/** The text of one file. A file whose text cannot be taken out fails with why. */
export const sourceText = Effect.fn("sourceText")(function* (bytes: Uint8Array): Effect.fn.Return<string, ParseError> {
  const kind = kindOf(bytes);
  const failed = (cause: unknown) => new ParseError({ path: `a file of kind ${kind}`, cause });
  switch (kind) {
    case "pdf": return yield* Effect.tryPromise({ try: () => pdfWords(bytes), catch: failed });
    case "office": return yield* Effect.try({ try: () => officeWords(bytes), catch: failed });
    case "old-office": return oldWords(bytes);
    case "page": return words(Buffer.from(bytes).toString("utf8"));
  }
});

/** Text as it is compared: letters and digits only, in lower case, so a line break or a dash inside a heading is no difference. Pure. */
export const plain = (text: string): string => text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
