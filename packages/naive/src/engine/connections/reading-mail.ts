// What a mail in Gmail says, as Gmail's own parts of it, and whether a person wrote it. Pure: nothing here reaches outside.
//
// A machine's mail is known by its headers, its parts or its sender: `Auto-Submitted` (RFC 3834), or a report on a mail that
// could not be delivered (RFC 3464). One with none of the signs looked for here counts as a person's.

import { DateTime, Option, Result, Schema } from "effect";
import * as Base64Url from "effect/encoding/Base64Url";

/** One part of a mail, which may hold more. */
export type Part = { readonly headers?: readonly { readonly name: string; readonly value: string }[] | undefined; readonly mimeType?: string | undefined; readonly filename?: string | undefined; readonly body?: { readonly data?: string | undefined; readonly size?: number | undefined; readonly attachmentId?: string | undefined } | undefined; readonly parts?: readonly Part[] | undefined };
export const Part: Schema.Codec<Part> = Schema.Struct({
  headers: Schema.optional(Schema.Array(Schema.Struct({ name: Schema.String, value: Schema.String }))), mimeType: Schema.optional(Schema.String), filename: Schema.optional(Schema.String),
  body: Schema.optional(Schema.Struct({ data: Schema.optional(Schema.String), size: Schema.optional(Schema.Number), attachmentId: Schema.optional(Schema.String) })), parts: Schema.optional(Schema.Array(Schema.suspend((): Schema.Codec<Part> => Part))),
});
/** One mail of a conversation, as Gmail lists it. */
export const Listed = Schema.Struct({ id: Schema.String, labelIds: Schema.optional(Schema.Array(Schema.String)), internalDate: Schema.optional(Schema.String), payload: Schema.optional(Part) });
type Listed = typeof Listed.Type;

export const partsOf = (p: Part): readonly Part[] => [p, ...(p.parts ?? []).flatMap(partsOf)];
/** Every value of one header, joined, or null when there is none. */
export const headerOf = (p: Part, name: string): string | null => p.headers?.filter((h) => h.name.toLowerCase() === name).map((h) => h.value).join(", ") || null;
/** The one address a header names, in small letters, or null when it names none or more than one. */
export const addressIn = (header: string | null): string | null => {
  const m = /^\s*(?:(?:"(?:[^"\\]|\\.)*"\s*|[^"<>,]*)<([^<>\s,]+@[^<>\s,]+)>|([^<>\s,"]+@[^<>\s,"]+))\s*$/.exec(header ?? "");
  return (m?.[1] ?? m?.[2])?.toLowerCase() ?? null;
};
const textOf = (p: Part | undefined): string | null => {
  if (p?.body?.data === undefined) return p?.body?.size === 0 ? "" : null;
  const text = Result.getOrElse(Base64Url.decodeString(p.body.data), () => "\uFFFD");
  return text.includes("\uFFFD") ? null : text;
};
const NAMED: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
/** The words of a page of HTML, with a new line where one of a few blocks ends. */
const plain = (html: string): string => html
  .replace(/<!--[\s\S]*?-->|<(style|script|head)\b[\s\S]*?<\/\1>/gi, "").replace(/\s+/g, " ").replace(/<br\b[^>]*>|<\/(?:p|div|tr|li|h[1-6]|blockquote)>/gi, "\n").replace(/<[^>]*>/g, "")
  .replace(/&(?:#(\d{1,7})|#x([0-9a-f]{1,6})|([a-z]+));/gi, (all, ten: string | undefined, hex: string | undefined, name: string | undefined) => {
    const code = ten ? Number(ten) : hex ? parseInt(hex, 16) : null;
    return code === null ? NAMED[name!.toLowerCase()] ?? all : code <= 0x10ffff ? String.fromCodePoint(code) : all;
  }).replace(/ *\n */g, "\n").trim();

/** `person` wrote it, a machine answered for them (`automatic`), or it says that the mail did not arrive (`returned`). */
export type Kind = "person" | "automatic" | "returned";
const kindOf = (mail: Part): Kind => {
  const parts = partsOf(mail), says = (name: string) => headerOf(mail, name)?.toLowerCase() ?? "";
  const report = parts.find((p) => p.mimeType === "message/delivery-status"), from = addressIn(headerOf(mail, "from")) ?? "";
  const status = [textOf(report), ...(report?.parts ?? []).flatMap((p) => [textOf(p), ...(p.headers ?? []).map((h) => `${h.name}: ${h.value}`)])].join("\n");
  if (report || /report-type="?delivery-status/.test(says("content-type")) || says("x-failed-recipients") || /^(?:mailer-daemon|postmaster)@/.test(from)) {
    // A report that the mail is late is not one that it failed.
    return /^action:\s*(?:delayed|delivered|relayed|expanded)/im.test(status) && !/^action:\s*failed/im.test(status) || /\(delay\)/.test(says("subject")) ? "automatic" : "returned";
  }
  const auto = says("auto-submitted").split(";")[0]!.trim();
  return auto !== "" && auto !== "no" || says("x-autoreply") || says("x-autorespond") || /^(?:auto_reply|bulk|junk)$/.test(says("precedence").trim()) || mail.mimeType === "multipart/report" ? "automatic" : "person";
};

/** One mail that came in. `words` holds whatever of the earlier mail the writer left under theirs, and `whole` is false when the text to read, the plain one or else the HTML, is missing or could not be read. */
export type Reply = { readonly mail: string; readonly at: DateTime.Utc | null; readonly kind: Kind; readonly sameAddress: boolean; readonly words: string; readonly files: number; readonly whole: boolean };
export type Replies = { readonly replies: readonly Reply[]; readonly whole: boolean };
/** From this many mails on, a conversation counts as full. */
const LONGEST = 100;

const replyOf = (m: Listed, to: string | null): Reply => {
  const mail = m.payload ?? {}, parts = partsOf(mail), text = (type: string) => parts.filter((p) => p.mimeType === type && !p.filename), read = (ps: readonly Part[]) => ps.map(textOf);
  // The plain text and the HTML of a mail are taken to say the same, so the HTML is read only when the text is missing or empty.
  const words = read(text("text/plain")), html = words.some((w) => w === null || w.trim() !== "") ? [] : read(text("text/html")), all = html.length ? html.map((h) => h === null ? null : plain(h)) : words;
  return {
    mail: m.id, at: Option.getOrNull(DateTime.make(Number(m.internalDate ?? NaN))), kind: kindOf(mail), sameAddress: to !== null && addressIn(headerOf(mail, "from")) === to,
    words: all.filter((w) => w !== null).join("\n").trim(), files: parts.filter((p) => p.filename).length, whole: m.payload !== undefined && all.length > 0 && !all.includes(null),
  };
};
/** What came back in the conversation of the mail `sent`. The person's own mails, sent or being written, are left out. `whole` is false when some of it may be missing. */
export const repliesIn = (mails: readonly Listed[], sent: string): Replies => {
  const first = mails.find((m) => m.id === sent), to = first?.payload ? addressIn(headerOf(first.payload, "to")) : null;
  const replies = mails.filter((m) => !m.labelIds?.some((l) => l === "SENT" || l === "DRAFT") && m.id !== sent).map((m) => replyOf(m, to));
  return { replies, whole: first !== undefined && mails.length < LONGEST && mails.every((m) => m.labelIds !== undefined) && replies.every((r) => r.whole && r.at !== null) };
};
