// What a mail in Gmail says, as Gmail's own parts of it. Pure: nothing here reaches outside.

import { Schema } from "effect";

/** One part of a mail, which may hold more. */
export type Part = { readonly headers?: readonly { readonly name: string; readonly value: string }[] | undefined; readonly mimeType?: string | undefined; readonly filename?: string | undefined; readonly body?: { readonly data?: string | undefined; readonly size?: number | undefined; readonly attachmentId?: string | undefined } | undefined; readonly parts?: readonly Part[] | undefined };
export const Part: Schema.Codec<Part> = Schema.Struct({
  headers: Schema.optional(Schema.Array(Schema.Struct({ name: Schema.String, value: Schema.String }))), mimeType: Schema.optional(Schema.String), filename: Schema.optional(Schema.String),
  body: Schema.optional(Schema.Struct({ data: Schema.optional(Schema.String), size: Schema.optional(Schema.Number), attachmentId: Schema.optional(Schema.String) })), parts: Schema.optional(Schema.Array(Schema.suspend((): Schema.Codec<Part> => Part))),
});
/** One mail of a conversation, as Gmail lists it. */
export const Listed = Schema.Struct({ id: Schema.String, labelIds: Schema.optional(Schema.Array(Schema.String)), internalDate: Schema.optional(Schema.String), payload: Schema.optional(Part) });

export const partsOf = (p: Part): readonly Part[] => [p, ...(p.parts ?? []).flatMap(partsOf)];
/** Every value of one header, joined, or null when there is none. */
export const headerOf = (p: Part, name: string): string | null => p.headers?.filter((h) => h.name.toLowerCase() === name).map((h) => h.value).join(", ") || null;
/** The one address a header names, in small letters, or null when it names none or more than one. */
export const addressIn = (header: string | null): string | null => {
  const m = /^\s*(?:(?:"(?:[^"\\]|\\.)*"\s*|[^"<>,]*)<([^<>\s,]+@[^<>\s,]+)>|([^<>\s,"]+@[^<>\s,"]+))\s*$/.exec(header ?? "");
  return (m?.[1] ?? m?.[2])?.toLowerCase() ?? null;
};
