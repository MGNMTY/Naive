// A founder's own Gmail, over the connection port (./port.ts), for one mail to one person
// (docs/master/C5-channels-activities-conversations-identity-and-con/email-for-a-founder.md, EE-555).
//
//   const seen = yield* draftMail(who, connection, "invite/ana", { to, subject, words });   // a draft in their own Gmail
//   yield* permitMail(who, connection, "invite/ana", seen.covers);                          // the founder's yes to exactly that
//   yield* sendMail(who, connection, "invite/ana", to);                                     // sent once, or why not
//   yield* repliesTo(who, connection, "invite/ana");                                        // what came back in its conversation
//   yield* dropMail(who, connection, "invite/ana", subject);                                // deletes the draft, if it never left
//
// The address and the words are in the founder's mailbox, and nothing here keeps them. The record of a call holds the ids
// of the draft and the mail, and a keyed hash of what the founder said yes to. Right before a mail leaves, the draft is read again, and one
// that changed waits for a new yes (EM-3). One whose address was changed is never sent, because it was made for one person.
//
// Naive reads only the conversations it started. A reply that Gmail put in another conversation is not found.
//
// Not built: a look for replies that starts by itself, reminders, and a count of the mails a day.

import { createHash } from "node:crypto";
import { DateTime, Effect, Option, Result, Schema } from "effect";
import * as Base64 from "effect/encoding/Base64";
import * as Base64Url from "effect/encoding/Base64Url";
import { Refused } from "../../core/effect/errors.ts";
import type { Session } from "../../store/postgres/records.ts";
import { type ChangeJob, type ConnectionError, Connections, type ReadJob, type ReadOver, ReaderOf, type Service, TurnedDown } from "./port.ts";
import { addressIn, headerOf, Listed, Part, partsOf, repliesIn } from "./reading-mail.ts";

const service = "google-mail";
/** A header of our own on every draft. It leaves with the mail, so it does not say whose it is. */
const MARK = "X-Draft-Mark", PAGE = 100;
/** Drafts with these words in the subject since a minute before, because Gmail's clock is not ours. Null when it has no word. Pure. */
const draftsLike = (subject: string, at: DateTime.Utc): string | null => {
  const words = subject.match(/[\p{L}\p{N}]+/gu);
  return words && `subject:"${words.join(" ")}" after:${Math.floor(DateTime.toEpochMillis(at) / 1000) - 60}`;
};
const Ids = Schema.Struct({ id: Schema.String, threadId: Schema.String });
const job = <I, O>(id: string, tool: string, gives: (_i: I) => unknown, output: Schema.Codec<O, unknown>): ReadJob<I, O> => ({ id, service, tool, gives, output });

const senders = job("mail-account", "list-send-as-aliases", (_: null) => ({}), Schema.Struct({ sendAsAliases: Schema.Array(Schema.Struct({ sendAsEmail: Schema.optional(Schema.String), isPrimary: Schema.optional(Schema.Boolean) })) }));
const drafts = job("mail-drafts", "list-drafts", (q: string) => ({ maxResults: PAGE, q }), Schema.Struct({ drafts: Schema.Array(Schema.Struct({ id: Schema.String, message: Schema.optional(Ids) })), nextPageToken: Schema.optional(Schema.String) }));
/** Reads one header of a mail, our own, and nothing else of it. */
const markOn = job("mail-mark", "get-message", (id: string) => ({ id, format: "metadata", metadataHeaders: [MARK] }), Schema.Struct({ payload: Schema.optional(Part) }));
const readDraft = job("mail-read-draft", "get-draft", (id: string) => ({ id }), Schema.Struct({ message: Schema.Struct({ payload: Part }) }));
const conversation = job("mail-replies", "get-thread", (id: string) => ({ id, format: "full" }), Schema.Struct({ messages: Schema.optional(Schema.Array(Listed)) }));

/** Nothing, when the tool says that what was asked about is not there. */
const ifThere = <A, E>(work: Effect.Effect<A, E>): Effect.Effect<A | null, E> => Effect.catchIf(work, (e) => e instanceof TurnedDown && e.missing === true, () => Effect.succeed(null));
/** Whether a draft that Naive made still waits. */
const waiting = (read: ReadOver, draft: string) => Effect.map(ifThere(read(readDraft, draft)), (d) => d !== null);
/** The first mail that left in a draft's conversation, by Naive or by hand. Null when none did, or the conversation is gone. */
const leftIn = (read: ReadOver, thread: string) => Effect.map(ifThere(read(conversation, thread)), (t) => t?.messages?.find((m) => m.labelIds?.includes("SENT"))?.id ?? null);

const DraftKept = Schema.Struct({ draft: Schema.String, thread: Schema.String });
/**
 * `mark` is a header of our own, by which a draft is found again when Gmail's answer was lost. Gmail keeps it and cannot search
 * for it, and it replaces a Message-ID with its own. So the drafts since then with the same subject are listed, and that header
 * of each is read. A draft of the person's own with another subject is never opened. Gmail drops the header once a person
 * changes the draft, so one with the same subject and no mark may be ours, and a person has to look.
 */
const makeDraft: ChangeJob<{ readonly raw: string; readonly mark: string; readonly subject: Effect.Effect<string, ConnectionError> }, typeof Ids.Type, typeof DraftKept.Type> = {
  ...job("mail-draft", "create-draft", ({ raw }) => ({ raw }), Ids),
  kept: DraftKept, keep: (o) => ({ draft: o.id, thread: o.threadId }),
  look: Effect.fnUntraced(function* ({ mark, subject }, at, read) {
    const like = draftsLike(yield* subject, at);
    if (like === null) return "cannot-tell";
    const { drafts: all, nextPageToken } = yield* read(drafts, like);
    const marks = yield* Effect.forEach(all, (d) => d.message ? Effect.map(ifThere(read(markOn, d.message.id)), (m) => m?.payload ? headerOf(m.payload, MARK.toLowerCase()) : null) : Effect.succeed(null), { concurrency: 4 });
    const hit = all[marks.indexOf(mark)];
    return hit ? { there: { draft: hit.id, thread: hit.message!.threadId } } : nextPageToken === undefined && !marks.includes(null) ? "not-there" : "cannot-tell";
  }),
};
const SentKept = Schema.Struct({ mail: Schema.String, thread: Schema.String });
const sendDraft: ChangeJob<typeof DraftKept.Type, typeof Ids.Type, typeof SentKept.Type> = {
  ...job("mail-send", "send-draft", ({ draft }) => ({ id: draft }), Ids),
  kept: SentKept, keep: (o) => ({ mail: o.id, thread: o.threadId }),
  // The mail is in the draft's own conversation once it left, and the draft waits until then. With neither, the person deleted
  // one of them, and Gmail cannot say which.
  look: Effect.fnUntraced(function* ({ draft, thread }, _at, read) {
    const mail = yield* leftIn(read, thread);
    return mail !== null ? { there: { mail, thread } } : (yield* waiting(read, draft)) ? "not-there" : "cannot-tell";
  }),
};
/** `deleted` now or before by Naive, `gone` before Naive came, or `sent`, by Naive or by the person themselves. */
const Dropped = Schema.Struct({ was: Schema.Literals(["deleted", "gone", "sent"]) });
const deleteDraft: ChangeJob<typeof DraftKept.Type, { readonly success: boolean }, typeof Dropped.Type> = {
  ...job("mail-delete-draft", "delete-draft", ({ draft }) => ({ id: draft }), Schema.Struct({ success: Schema.Literal(true) })),
  kept: Dropped, keep: () => ({ was: "deleted" }),
  look: Effect.fnUntraced(function* ({ draft, thread }, _at, read) {
    if (yield* waiting(read, draft)) return "not-there";
    return { there: { was: (yield* leftIn(read, thread)) === null ? "deleted" : "sent" } };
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
    access: { reads: [senders, drafts, markOn, readDraft, conversation].map(grant), writes: [makeDraft, sendDraft, deleteDraft].map(grant) },
    external_id: { field: "message id", provenance: true, last_synced: null },
    actions: [
      { id: makeDraft.id, kind: "create", approval: null, note: "A draft in the person's own mailbox, which nobody else sees" },
      { id: sendDraft.id, kind: "send", approval: "public-commitment", note: "The person says yes to each mail, to exactly its address and its words" },
      { id: deleteDraft.id, kind: "delete", approval: null, note: "Only a draft that Naive made, and only while it never left" },
    ],
    idempotency: { key: "one name for each mail, kept with the record of the call", retries: { max: 0 }, reconciliation: { cadence: "daily", compares: "a mail that may have been sent against the draft and its own conversation" } },
    exit: { deletion: "Nothing of the mailbox is copied, so nothing is left to delete.", export: "The mail is in the person's own mailbox.", disconnect: "The person ends the connection, and the sign-in is deleted at Nango." },
    failure: { stale: [], blocks: ["mail from this person's mailbox"], degrades: [] },
  },
};

/** One mail to one person. */
export type Mail = { readonly to: string; readonly subject: string; readonly words: string };
/** A draft as it stands in the mailbox, for the person to see, and `covers`, the hash of all of it that they say yes to. */
export type Seen = { readonly from: string | null; readonly to: string; readonly copies: string | null; readonly subject: string; readonly words: string; readonly files: number; /** Gmail holds a page of HTML beside the words, which its reader sees instead. */ readonly formatted: boolean; readonly covers: string };

const ADDRESS = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/;
const b64 = (s: string): string => Base64.encode(new TextEncoder().encode(s));
const sha = (s: string): string => createHash("sha256").update(s).digest("hex");
/** The mail as Gmail takes it. Every header is made here from checked parts, so no word of a mail can add one. Pure. */
export const mimeOf = (m: Mail, mark: string): string => [
  `To: ${m.to}`, `Subject: ${chunks(m.subject, 40).map((c) => `=?UTF-8?B?${b64(c)}?=`).join("\r\n ")}`, `${MARK}: ${mark}`, "MIME-Version: 1.0",
  "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", ...(b64(m.words).match(/.{1,76}/g) ?? [""]),
].join("\r\n");
/** Cut by bytes, because one encoded piece of a header holds 45 of them at most, and never through a character. Pure. */
const chunks = (s: string, bytes: number): readonly string[] => {
  const out = [""];
  for (const c of s) { if (new TextEncoder().encode(out.at(-1)! + c).length > bytes) out.push(""); out[out.length - 1] += c; }
  return out;
};

/** What a person sees of a draft. A field Gmail has and this does not show still changes `covers`. Pure. */
const seenOf = (payload: Part): Seen => {
  const header = (name: string) => headerOf(payload, name);
  const parts = partsOf(payload), text = parts.find((p) => p.mimeType === "text/plain" && !p.filename)?.body?.data;
  const copies = [header("cc"), header("bcc")].filter((x) => x !== null).join(", ") || null;
  const all = [["from", "to", "cc", "bcc", "reply-to", "subject"].map(header), parts.map((p) => [p.mimeType ?? "", p.filename ?? "", p.body?.data ?? "", p.body?.size ?? 0])];
  const words = text === undefined ? "" : Result.match(Base64Url.decodeString(text), { onSuccess: (w) => w, onFailure: () => "" });
  return { from: header("from"), to: header("to") ?? "", copies, subject: header("subject") ?? "", words, files: parts.filter((p) => p.filename).length, formatted: parts.some((p) => p.mimeType === "text/html" && !p.filename), covers: sha(JSON.stringify(all)) };
};

const draftKey = (name: string) => `${name}/draft`, sendKey = (name: string) => `${name}/send`, dropKey = (name: string) => `${name}/delete-draft`;
/** The draft's own mark. It is worked out from the name, so a draft is found when nothing else is known of it. */
const markOf = (who: Session, name: string) => sha(`${who.business}/${who.person}/${name}`).slice(0, 32);

/** Writes the mail as a draft in the person's own mailbox, once for one name, and reads it back as they would see it. */
export const draftMail = Effect.fn("draftMail")(function* (who: Session, connection: string, name: string, mail: Mail) {
  if (!ADDRESS.test(mail.to)) return yield* new Refused({ rule: "one-address", message: "a mail from a person's own mailbox goes to one address" });
  if (/[\r\n]/.test(mail.subject)) return yield* new Refused({ rule: "one-line", message: "a subject is one line" });
  const port = yield* Connections, mark = markOf(who, name);
  yield* port.change(who, connection, makeDraft, { key: draftKey(name), input: { raw: Base64Url.encode(new TextEncoder().encode(mimeOf(mail, mark))), mark, subject: Effect.succeed(mail.subject) } });
  return yield* seeMail(who, connection, name);
});
/** The draft of one name as it stands in the mailbox now. */
export const seeMail = Effect.fn("seeMail")(function* (who: Session, connection: string, name: string) {
  const port = yield* Connections, { draft } = yield* port.made(who, connection, makeDraft, draftKey(name));
  return seenOf((yield* port.read(who, connection, readDraft, draft)).message.payload);
});
/** A draft that Naive wrote and nobody sent or deleted. `mail` names it on Naive's own page, and `name` is what its writer called it. */
export type Waits = { readonly mail: string; readonly name: string; readonly connection: string; readonly at: string };
/** Every draft of this person that has not left, as far as our own record of the calls says. Gmail is not asked. */
export const waitingMails = Effect.fn("waitingMails")(function* (who: Session) {
  const all = yield* (yield* Connections).begun(who, [makeDraft, sendDraft, deleteDraft]), over = new Set(all.filter((c) => c.job !== makeDraft.id).map((c) => c.key));
  return all.filter((c) => c.job === makeDraft.id && c.state === "done").map((c): Waits => ({ mail: c.call, name: c.key.slice(0, -draftKey("").length), connection: c.connection, at: c.at })).filter(({ name }) => !over.has(sendKey(name)) && !over.has(dropKey(name)));
});
/** Whether the person said yes to the draft as it stands, `null` when they said none yet. */
export const yesStands = Effect.fn("yesStands")(function* (who: Session, connection: string, name: string, covers: string) {
  return yield* (yield* Connections).agreed(who, connection, sendDraft, { key: sendKey(name), covers });
});
/** Why `sendMail` would not send this draft, whatever its person says, in words. Null when it would. Pure. */
export const cannotLeave = (seen: Seen): string | null =>
  addressIn(seen.to) === null || seen.copies !== null ? "it does not go to one address and nobody else" : seen.words.trim() === "" ? "there are no words in it that Naive can read" : null;
/** The person's yes to the draft, as they saw it. */
export const permitMail = Effect.fn("permitMail")(function* (who: Session, connection: string, name: string, covers: string) {
  yield* (yield* Connections).permit(who, connection, sendDraft, { key: sendKey(name), covers });
});
/**
 * Sends the draft of one name, once, when it still is what the person said yes to and still goes to one address, `to`. That
 * is asked for only when nothing was sent yet, so a mail that left can be asked about after its person was deleted.
 */
export const sendMail = Effect.fn("sendMail")(function* (who: Session, connection: string, name: string, to: Effect.Effect<string, ConnectionError>) {
  const port = yield* Connections, input = yield* port.made(who, connection, makeDraft, draftKey(name));
  const covers = Effect.gen(function* () {
    const seen = yield* seeMail(who, connection, name), planned = yield* to;
    if (addressIn(seen.to) !== planned.trim().toLowerCase() || seen.copies !== null) return yield* new Refused({ rule: "another-address", message: `the draft of ${name} does not go to the one address it was made for, so it is not sent. Put the address back in Gmail, or delete the draft and make a new one.` });
    return seen.covers;
  }).pipe(Effect.provideService(Connections, port));
  return yield* port.change(who, connection, sendDraft, { key: sendKey(name), input, covers });
});
/** What came back in the conversation of a mail that Naive sent. Reading it again gives the same ids. */
export const repliesTo = Effect.fn("repliesTo")(function* (who: Session, connection: string, name: string) {
  const port = yield* Connections, { mail, thread } = yield* port.made(who, connection, sendDraft, sendKey(name));
  return repliesIn((yield* port.read(who, connection, conversation, thread)).messages ?? [], mail);
});
/**
 * Deletes the draft of one name from the mailbox when it never left, and says what became of it: `deleted`, already `gone`,
 * `sent`, or `never-made`. While a call for this draft may still land, it fails with `Unclear`, and asking again later settles it.
 * `subject` is asked for only when Gmail's answer to making the draft was lost, to find it by.
 */
export const dropMail = Effect.fn("dropMail")(function* (who: Session, connection: string, name: string, subject: Effect.Effect<string, ConnectionError>) {
  const port = yield* Connections;
  const draft = yield* port.became(who, connection, makeDraft, { key: draftKey(name), input: { raw: "", mark: markOf(who, name), subject } });
  if (Option.isNone(draft)) return "never-made" as const;
  const input = draft.value, dropped = yield* port.became(who, connection, deleteDraft, { key: dropKey(name), input });
  if (Option.isSome(dropped)) return dropped.value.was;
  const left = yield* port.became(who, connection, sendDraft, { key: sendKey(name), input }).pipe(
    Effect.map(Option.isSome), Effect.catchIf((e) => e instanceof Refused && e.rule === "made-unnamed", () => Effect.succeed(true)));
  if (left) return "sent" as const;
  const read: ReadOver = (j, i) => port.read(who, connection, j, i);
  if (!(yield* waiting(read, input.draft))) return (yield* leftIn(read, input.thread)) === null ? "gone" as const : "sent" as const;
  return (yield* port.change(who, connection, deleteDraft, { key: dropKey(name), input })).was;
});
