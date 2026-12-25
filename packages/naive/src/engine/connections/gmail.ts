// A founder's own Gmail, over the connection port (./port.ts), for one mail to one person
// (docs/master/C5-channels-activities-conversations-identity-and-con/email-for-a-founder.md, EE-555).
//
//   const seen = yield* draftMail(who, connection, "invite/ana", { to, subject, words });   // a draft in their own Gmail
//   yield* permitMail(who, connection, "invite/ana", seen.covers);                          // the founder's yes to exactly that
//   yield* sendMail(who, connection, "invite/ana");                                         // sent once, or why not
//
// The address and the words are in the founder's mailbox and nowhere else. The business keeps the ids of the draft and
// the mail, and a keyed hash of what the founder said yes to. Right before a mail leaves, the draft is read again, and one
// that changed waits for a new yes (EM-3).
//
// Not built: replies, reminders, who said no before (EM-4, EM-5), and a count of the mails a day.

import { createHash } from "node:crypto";
import { DateTime, Effect, Result, Schema } from "effect";
import * as Base64 from "effect/encoding/Base64";
import * as Base64Url from "effect/encoding/Base64Url";
import { Refused } from "../../core/effect/errors.ts";
import type { Session } from "../../store/postgres/records.ts";
import { type ChangeJob, Connections, type ReadJob, ReaderOf, type Service } from "./port.ts";

const service = "google-mail";
const PAGE = 500, PAGES = 10;
const Ids = Schema.Struct({ id: Schema.String, threadId: Schema.String });
/** One part of a mail, which may hold more. */
type Part = { readonly headers?: readonly { readonly name: string; readonly value: string }[] | undefined; readonly mimeType?: string | undefined; readonly filename?: string | undefined; readonly body?: { readonly data?: string | undefined; readonly size?: number | undefined } | undefined; readonly parts?: readonly Part[] | undefined };
const Part: Schema.Codec<Part> = Schema.Struct({
  headers: Schema.optional(Schema.Array(Schema.Struct({ name: Schema.String, value: Schema.String }))), mimeType: Schema.optional(Schema.String), filename: Schema.optional(Schema.String),
  body: Schema.optional(Schema.Struct({ data: Schema.optional(Schema.String), size: Schema.optional(Schema.Number) })), parts: Schema.optional(Schema.Array(Schema.suspend((): Schema.Codec<Part> => Part))),
});

const job = <I, O>(id: string, tool: string, gives: (_i: I) => unknown, output: Schema.Codec<O, unknown>): ReadJob<I, O> => ({ id, service, tool, gives, output });
const next = Schema.optional(Schema.String);

const senders = job("mail-account", "list-send-as-aliases", (_: null) => ({}), Schema.Struct({ sendAsAliases: Schema.Array(Schema.Struct({ sendAsEmail: Schema.optional(Schema.String), isPrimary: Schema.optional(Schema.Boolean) })) }));
const drafts = job("mail-drafts", "list-drafts", (i: { readonly q?: string; readonly pageToken?: string }) => ({ maxResults: PAGE, ...i }), Schema.Struct({ drafts: Schema.Array(Schema.Struct({ id: Schema.String, message: Schema.optional(Ids) })), nextPageToken: next }));
const sent = job("mail-sent", "list-messages", (i: { readonly q: string; readonly pageToken?: string }) => ({ maxResults: PAGE, labelIds: ["SENT"], ...i }), Schema.Struct({ messages: Schema.Array(Ids), nextPageToken: next }));
const readDraft = job("mail-read-draft", "get-draft", (id: string) => ({ id }), Schema.Struct({ message: Schema.Struct({ payload: Part }) }));

/** The first thing on a list that fits, null when the whole list has none, and "too-long" when it was not read to its end. */
const onList = Effect.fnUntraced(function* <T, E>(page: (_at: { readonly pageToken?: string }) => Effect.Effect<{ readonly items: readonly T[]; readonly next?: string | undefined }, E>, fits: (_t: T) => boolean) {
  let at: { readonly pageToken?: string } = {};
  for (let n = 0; n < PAGES; n++) {
    const got = yield* page(at), hit = got.items.find(fits);
    if (hit !== undefined) return { hit };
    if (got.next === undefined) return null;
    at = { pageToken: got.next };
  }
  return "too-long" as const;
});

const DraftKept = Schema.Struct({ draft: Schema.String, thread: Schema.String });
/** `mark` is the mail's own Message-ID, by which a draft is found again when Gmail's answer was lost. */
const makeDraft: ChangeJob<{ readonly raw: string; readonly mark: string }, typeof Ids.Type, typeof DraftKept.Type> = {
  ...job("mail-draft", "create-draft", ({ raw }) => ({ raw }), Ids),
  kept: DraftKept, keep: (o) => ({ draft: o.id, thread: o.threadId }),
  look: ({ mark }, _at, read) => Effect.map(onList((at) => Effect.map(read(drafts, { q: `rfc822msgid:${mark}`, ...at }), (r) => ({ items: r.drafts, next: r.nextPageToken })), (d) => d.message !== undefined), (f) =>
    f === null ? "not-there" : f === "too-long" ? "cannot-tell" : { there: { draft: f.hit.id, thread: f.hit.message!.threadId } }),
};
const SentKept = Schema.Struct({ mail: Schema.String, thread: Schema.String });
const sendDraft: ChangeJob<typeof DraftKept.Type, typeof Ids.Type, typeof SentKept.Type> = {
  ...job("mail-send", "send-draft", ({ draft }) => ({ id: draft }), Ids),
  kept: SentKept, keep: (o) => ({ mail: o.id, thread: o.threadId }),
  // The draft's conversation is on the list of sent mail once it left, and the draft is on the list of drafts until then.
  // On neither, the founder deleted one of them, and Gmail cannot say which. Only ids are read.
  look: Effect.fnUntraced(function* ({ draft, thread }, at, read) {
    const since = Math.floor(DateTime.toEpochMillis(at) / 1000) - 60;
    const left = yield* onList((p) => Effect.map(read(sent, { q: `after:${since}`, ...p }), (r) => ({ items: r.messages, next: r.nextPageToken })), (m) => m.threadId === thread);
    if (left === "too-long") return "cannot-tell";
    if (left) return { there: { mail: left.hit.id, thread } };
    const waits = yield* onList((p) => Effect.map(read(drafts, p), (r) => ({ items: r.drafts, next: r.nextPageToken })), (d) => d.id === draft);
    return waits === null || waits === "too-long" ? "cannot-tell" : "not-there";
  }),
};

const grant = (j: { readonly id: string }) => ({ what: j.id, scope: "https://mail.google.com/" });
/** Gmail as a business connects it: the words its connection record starts with. */
export const GMAIL: Service = {
  id: service,
  whose: Effect.gen(function* () {
    const read = yield* ReaderOf, { sendAsAliases } = yield* read(senders, null), own = sendAsAliases.find((a) => a.isPrimary)?.sendAsEmail;
    return own ?? (yield* new Refused({ rule: "no-account", message: "Gmail did not say whose mailbox this is" }));
  }),
  terms: {
    title: "A person's own Gmail", cluster: "messaging-delivery", system: "Gmail", authoritative_for: [], sync: { direction: "tool-to-repo", references_only: true }, events: [],
    access: { reads: [senders, drafts, sent, readDraft].map(grant), writes: [makeDraft, sendDraft].map(grant) },
    external_id: { field: "message id", provenance: true, last_synced: null },
    actions: [
      { id: makeDraft.id, kind: "create", approval: null, note: "A draft in the person's own mailbox, which nobody else sees" },
      { id: sendDraft.id, kind: "send", approval: "public-commitment", note: "The person says yes to each mail, to exactly its address and its words" },
    ],
    idempotency: { key: "one name for each mail, kept with the record of the call", retries: { max: 0 }, reconciliation: { cadence: "daily", compares: "a mail that may have been sent against the mailbox's drafts and sent mail" } },
    exit: { deletion: "Nothing of the mailbox is copied, so nothing is left to delete.", export: "The mail is in the person's own mailbox.", disconnect: "The person ends the connection, and the sign-in is deleted at Nango." },
    failure: { stale: [], blocks: ["mail from this person's mailbox"], degrades: [] },
  },
};

/** One mail to one person. */
export type Mail = { readonly to: string; readonly subject: string; readonly words: string };
/** A draft as it stands in the mailbox, for the person to see, and `covers`, the hash of all of it that they say yes to. */
export type Seen = { readonly from: string | null; readonly to: string; readonly copies: string | null; readonly subject: string; readonly words: string; readonly files: number; readonly covers: string };

const ADDRESS = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/;
const b64 = (s: string): string => Base64.encode(new TextEncoder().encode(s));
const sha = (s: string): string => createHash("sha256").update(s).digest("hex");
/** The mail as Gmail takes it. Every header is made here from checked parts, so no word of a mail can add one. Pure. */
export const mimeOf = (m: Mail, mark: string): string => [
  `To: ${m.to}`, `Subject: ${chunks(m.subject, 40).map((c) => `=?UTF-8?B?${b64(c)}?=`).join("\r\n ")}`, `Message-ID: <${mark}>`, "MIME-Version: 1.0",
  "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", ...(b64(m.words).match(/.{1,76}/g) ?? [""]),
].join("\r\n");
/** Cut by bytes, because one encoded piece of a header holds 45 of them at most, and never through a character. Pure. */
const chunks = (s: string, bytes: number): readonly string[] => {
  const out = [""];
  for (const c of s) { if (new TextEncoder().encode(out.at(-1)! + c).length > bytes) out.push(""); out[out.length - 1] += c; }
  return out;
};

const partsOf = (p: Part): readonly Part[] => [p, ...(p.parts ?? []).flatMap(partsOf)];
/** What a person sees of a draft. A field Gmail has and this does not show still changes `covers`. Pure. */
const seenOf = (payload: Part): Seen => {
  const header = (name: string) => payload.headers?.filter((h) => h.name.toLowerCase() === name).map((h) => h.value).join(", ") || null;
  const parts = partsOf(payload), text = parts.find((p) => p.mimeType === "text/plain" && !p.filename)?.body?.data;
  const copies = [header("cc"), header("bcc")].filter((x) => x !== null).join(", ") || null;
  const all = [["from", "to", "cc", "bcc", "reply-to", "subject"].map(header), parts.map((p) => [p.mimeType ?? "", p.filename ?? "", p.body?.data ?? "", p.body?.size ?? 0])];
  const words = text === undefined ? "" : Result.match(Base64Url.decodeString(text), { onSuccess: (w) => w, onFailure: () => "" });
  return { from: header("from"), to: header("to") ?? "", copies, subject: header("subject") ?? "", words, files: parts.filter((p) => p.filename).length, covers: sha(JSON.stringify(all)) };
};

const draftKey = (name: string) => `${name}/draft`, sendKey = (name: string) => `${name}/send`;

/** Writes the mail as a draft in the person's own mailbox, once for one name, and reads it back as they would see it. */
export const draftMail = Effect.fn("draftMail")(function* (who: Session, connection: string, name: string, mail: Mail) {
  if (!ADDRESS.test(mail.to)) return yield* new Refused({ rule: "one-address", message: "a mail from a person's own mailbox goes to one address" });
  if (/[\r\n]/.test(mail.subject)) return yield* new Refused({ rule: "one-line", message: "a subject is one line" });
  const port = yield* Connections, mark = `${sha(`${who.business}/${who.person}/${name}`).slice(0, 32)}@mail.naive`;
  yield* port.change(who, connection, makeDraft, { key: draftKey(name), input: { raw: Base64Url.encode(new TextEncoder().encode(mimeOf(mail, mark))), mark } });
  return yield* seeMail(who, connection, name);
});
/** The draft of one name as it stands in the mailbox now. */
export const seeMail = Effect.fn("seeMail")(function* (who: Session, connection: string, name: string) {
  const port = yield* Connections, { draft } = yield* port.made(who, connection, makeDraft, draftKey(name));
  return seenOf((yield* port.read(who, connection, readDraft, draft)).message.payload);
});
/** The person's yes to the draft, as they saw it. */
export const permitMail = Effect.fn("permitMail")(function* (who: Session, connection: string, name: string, covers: string) {
  yield* (yield* Connections).permit(who, connection, sendDraft, { key: sendKey(name), covers });
});
/** Sends the draft of one name, once, when it still is what the person said yes to. */
export const sendMail = Effect.fn("sendMail")(function* (who: Session, connection: string, name: string) {
  const port = yield* Connections, input = yield* port.made(who, connection, makeDraft, draftKey(name));
  return yield* port.change(who, connection, sendDraft, { key: sendKey(name), input, covers: Effect.map(seeMail(who, connection, name).pipe(Effect.provideService(Connections, port)), (s) => s.covers) });
});
