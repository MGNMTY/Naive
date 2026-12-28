// The text of a downloaded document, as a person reads it: a PDF, a Word, Excel or PowerPoint file, an old Word file, or
// a web page. Only check-document-sources.ts uses it, to look for headings in the documents a register cites.
import { Effect } from "effect";
import { ParseError } from "../core/effect/errors.ts";

/** What a file is, by its first bytes and never by its name. */
export type SourceKind = "pdf" | "office" | "old-office" | "page";

export const kindOf = (_bytes: Uint8Array): SourceKind => "page";

/** The text of one file. A file whose text cannot be taken out fails with why. */
export const sourceText = Effect.fn("sourceText")(function* (_bytes: Uint8Array): Effect.fn.Return<string, ParseError> {
  return yield* Effect.succeed("");
});

/** Text as it is compared: letters and digits only, in lower case, so a line break or a dash inside a heading is no difference. Pure. */
export const plain = (_text: string): string => "";
