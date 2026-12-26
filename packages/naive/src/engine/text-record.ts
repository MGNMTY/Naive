// A record kept as a text file (form prose or markdown), read as the record its schema describes: the front matter
// fields the schema names, and the words as `text`. A type whose schema names no field beside `text` keeps the whole
// file as its text, front matter included, because nothing in Naive reads that front matter.

import { readSchema } from "../records/index.ts";
import { frontmatter } from "./frontmatter.ts";

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The front matter fields a text record type's schema (`raw-dump.schema.json`) names, which is every field but `text`. */
export function frontMatterFields(schema: string): string[] {
  const s: unknown = readSchema(schema.replace(/\.schema\.json$/, ""));
  return isObj(s) && isObj(s.properties) ? Object.keys(s.properties).filter((k) => k !== "text") : [];
}

/** A text file's words as the record its schema describes. */
export function textRecord(schema: string, text: string): Record<string, unknown> {
  if (!frontMatterFields(schema).length) return { text };
  const { meta, body } = frontmatter(text);
  return { ...meta, text: body.replace(/^\n/, "") };
}
