// The text of a downloaded document, as a person reads it: a PDF, a Word, Excel or PowerPoint file, an old Word file, or
// a web page. Only check-document-sources.ts uses it, to look for headings in the documents a register cites.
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

/** The words of every part of an Office file that a reader sees. Its properties and its settings are not among them. */
const officeWords = (bytes: Uint8Array): string => {
  const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = b.length - 22;
  while (end >= 0 && b.readUInt32LE(end) !== 0x06054b50) end--;
  let at = b.readUInt32LE(end + 16);
  const out: string[] = [];
  for (let left = b.readUInt16LE(end + 10); left > 0; left--) {
    const name = b.toString("utf8", at + 46, at + 46 + b.readUInt16LE(at + 28));
    if (/^(word|xl|ppt)\/.*\.xml$/.test(name)) {
      const local = b.readUInt32LE(at + 42), from = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
      const data = b.subarray(from, from + b.readUInt32LE(at + 20));
      out.push(words((b.readUInt16LE(at + 10) === 8 ? inflateRawSync(data) : data).toString("utf8")));
    }
    at += 46 + b.readUInt16LE(at + 28) + b.readUInt16LE(at + 30) + b.readUInt16LE(at + 32);
  }
  return out.join("\n");
};

/** PDF.js takes the bytes over, so it gets a copy. It is loaded only when a PDF is opened. */
const pdfWords = (bytes: Uint8Array): Promise<string> =>
  import("unpdf").then(({ extractText, getDocumentProxy }) => getDocumentProxy(bytes.slice(), { verbosity: 0 }).then((pdf) => extractText(pdf, { mergePages: true })).then((r) => r.text));

/** The text of one file. A file whose text cannot be taken out fails with why. */
export const sourceText = Effect.fn("sourceText")(function* (bytes: Uint8Array): Effect.fn.Return<string, ParseError> {
  const kind = kindOf(bytes);
  const failed = (cause: unknown) => new ParseError({ path: `a file of kind ${kind}`, cause });
  switch (kind) {
    case "pdf": return yield* Effect.tryPromise({ try: () => pdfWords(bytes), catch: failed });
    case "office": return yield* Effect.try({ try: () => officeWords(bytes), catch: failed });
    case "old-office": {
      const b = Buffer.from(bytes);
      return [b.toString("latin1"), b.toString("utf16le"), b.subarray(1).toString("utf16le")].join("\n");
    }
    case "page": return words(Buffer.from(bytes).toString("utf8"));
  }
});

/** Text as it is compared: letters and digits only, in lower case, so a line break or a dash inside a heading is no difference. Pure. */
export const plain = (text: string): string => text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
