// A person reads a mail that waits in their own Gmail as its reader will get it, and says yes or no to exactly that
// (docs/master/C5-channels-activities-conversations-identity-and-con/email-for-a-founder.md, EE-555).
//
//   Naive writes a draft -> it is read back from Gmail and shown here -> a button is pressed in a live sign-in
//     yes -> written down for exactly this mail. Whoever wrote the draft sends it, and one that changed waits here again
//     no  -> the draft is deleted from the mailbox
//
// Nothing of a mail is kept: it is read from Gmail each time, and what is kept of an answer holds a hash of it.
import { createHash } from "node:crypto";
import { Context, Effect, Layer, Schema } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { isNaiveError, type NaiveError, Refused } from "../../core/effect/errors.ts";
import { cannotLeave, dropMail, GMAIL, permitMail, seeMail, type Seen, type Waits, waitingMails, yesStands } from "../../engine/connections/gmail.ts";
import { type ConnectionError, Connections, TurnedDown, Unclear } from "../../engine/connections/port.ts";
import { Records, type Session } from "../../store/postgres/records.ts";
import { nowMs } from "../../platform/clock.ts";
import { type Came, Came as CameKept, type Look, type MailStatement, type Pressed, type Shown, type Told, type Waiting } from "./statement.ts";
import { seenOf } from "./view.ts";
import { keep, type Key, keysOf, type Who } from "./who.ts";

type Failure = NaiveError | SqlError;
export type MailsShape = {
  /** Every mail that waits for this person's yes, in all their businesses. */
  readonly waiting: (_who: Who) => Effect.Effect<readonly Waiting[], Failure>;
  readonly look: (_who: Who, _mail: string) => Effect.Effect<Look, Failure>;
  /** Takes one press of a button. The same press sent twice counts once. */
  readonly answer: (_who: Who, _mail: string, _pressed: Pressed) => Effect.Effect<{ readonly id: string; readonly told: Told }, Failure>;
};
export const Mails = Context.Service<"naive/PageMails", MailsShape>("naive/PageMails");

const ASKS = "Send this mail from your Gmail?", PROCESS = "A mail in your name", UNREAD = "A mail waits for you, and Gmail could not be asked just now what it says.";
/** How long the list waits for Gmail before it says that it could not be asked. */
const PATIENCE = "8 seconds";
const refuse = (rule: string, message: string) => new Refused({ rule, message });
const CHANGED = refuse("changed", "This mail changed while you were reading it, or was settled already, so your answer was not used. Read it again before you answer.");
const AWAY = refuse("outside", "Gmail could not be asked just now, so your answer was not used. Try again in a minute.");
const SIGNED_OUT = refuse("signed-out", "You are not signed in any more, so your answer was not used. Sign in and answer again.");
const BUSY = refuse("changed", "This answer was sent twice, and the first time is not finished. Look at the mail again in a minute.");
const codeOf = (mail: string): string => `mail:${mail}`;

/** One mail that waits, and as whom it is read. */
type Found = { readonly mail: Waits; readonly key: Key; readonly session: Session };
/** What Gmail says of it. `over` means that nothing is left to ask: it is gone, or this person's yes to exactly it stands. */
type Stands = { readonly is: "open"; readonly from: string; readonly seen: Seen; readonly changed: boolean } | { readonly is: "over" } | { readonly is: "away" };

/** A mail as its reader will get it, in the form every question on the page has. Pure. */
const shownOf = ({ mail, key }: Found, { seen, from, changed }: Extract<Stands, { is: "open" }>): Shown => {
  const stops = cannotLeave(seen);
  return {
    code: mail.mail, business: key.called, process: PROCESS, about: null, since: mail.at, waits: [], later: null, text: ASKS, name: seen.subject || "It has no subject",
    lines: [
      `From: ${seen.from ?? from}`, `To: ${seen.to || "nobody"}`, ...(seen.copies === null ? [] : [`Copies to: ${seen.copies}`]), seen.words,
    ],
    letter: true, notes: [
      ...(seen.files ? [`${seen.files === 1 ? "One file goes" : `${seen.files} files go`} with it, which this page does not show. Look at it in Gmail.`] : []),
      ...(seen.formatted ? ["It is formatted in Gmail. This page shows its words, so look there to see its links and pictures."] : []),
      stops === null ? "To change it, edit the draft in Gmail and read it here again." : `Naive cannot send it, because ${stops}. Change the draft in Gmail and read it here again, or delete it.`,
    ],
    back: changed ? "it changed in Gmail after your yes" : null, fields: [], why: "none",
    buttons: [...(stops === null ? [{ answer: "yes", label: "Yes, send exactly this" } as const] : []), { answer: "no", label: "No, delete this draft" }],
  };
};
/** The sight of a mail that a person had: what was shown, and all of the mail behind it. */
const sightOf = (shown: Shown, seen: Seen): string => createHash("sha256").update(seenOf(shown) + seen.covers).digest("hex");
const DROPPED: Readonly<Record<"deleted" | "gone" | "never-made" | "sent", Came>> = {
  deleted: { is: "taken", says: "The draft is deleted from your Gmail, and nothing was sent." },
  gone: { is: "taken", says: "The draft was gone from your Gmail already, and nothing was sent." },
  "never-made": { is: "taken", says: "There was no such draft in your Gmail, and nothing was sent." },
  sent: { is: "not-taken", says: "This mail had left already, so there was no draft to delete." },
};

export const MailsLive: Layer.Layer<"naive/PageMails", never, SqlClient.SqlClient | Connections | "naive/BusinessRecords"> = Layer.effect(Mails, Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, records = yield* Records, port = yield* Connections;
  /** What went wrong on the way to Gmail, as the person can act on it. */
  const inWords = <A>(work: Effect.Effect<A, ConnectionError, Connections>): Effect.Effect<A, NaiveError> => work.pipe(Effect.provideService(Connections, port), Effect.catch((e) => isNaiveError(e) ? Effect.fail(e) : Effect.logWarning(`Gmail could not be asked about a mail: ${e._tag}`).pipe(Effect.andThen(Effect.fail(AWAY)))));

  const found = Effect.fnUntraced(function* (who: Who) {
    return (yield* Effect.forEach(yield* keysOf(who, "5 minutes").pipe(Effect.provideService(SqlClient.SqlClient, sql)), (key) => Effect.gen(function* () {
      const session = yield* records.connect(key.key);
      return (yield* inWords(waitingMails(session))).map((mail): Found => ({ mail, key, session }));
    }), { concurrency: 4 })).flat();
  });
  const stands = ({ mail: { connection, name }, session }: Found): Effect.Effect<Stands, NaiveError> => Effect.gen(function* () {
    const { mailbox, seen } = yield* Effect.all({ mailbox: port.signedIn(session, GMAIL, connection), seen: seeMail(session, connection, name) }, { concurrency: 2 });
    if (mailbox.is !== "connected") return { is: "away" } as const;
    const agreed = yield* yesStands(session, connection, name, seen.covers);
    return agreed ? { is: "over" } as const : { is: "open", from: mailbox.account, seen, changed: agreed === false } as const;
  }).pipe(Effect.provideService(Connections, port), Effect.catch((e): Effect.Effect<Stands, NaiveError> =>
    // A draft that is not there was sent or deleted by its person, and nothing is asked over a connection they ended.
    e instanceof TurnedDown && e.missing === true || e instanceof Refused ? Effect.succeed({ is: "over" }) : isNaiveError(e) ? Effect.fail(e) : Effect.succeed({ is: "away" })));

  const listed = Effect.fnUntraced(function* (all: readonly Found[]) {
    return (yield* Effect.forEach(all, (f) => stands(f).pipe(Effect.timeoutOrElse({ duration: PATIENCE, orElse: () => Effect.succeed<Stands>({ is: "away" }) }), Effect.map((s): readonly Waiting[] => s.is === "over" ? [] : [{
      at: `/m/${f.mail.mail}`, code: f.mail.mail, business: f.key.called, process: PROCESS, about: s.is === "open" ? s.seen.to || null : null, asks: s.is === "open" ? ASKS : UNREAD,
    }])), { concurrency: 4 })).flat();
  });
  /** The mail a button was pressed on, if it stands as this person saw it. */
  const pressedOn = Effect.fnUntraced(function* (who: Who, mail: string, { answer, seen: sight }: Pick<Pressed, "answer" | "seen">) {
    const f = (yield* found(who)).find((x) => x.mail.mail === mail);
    if (!f) return yield* CHANGED;
    const s = yield* stands(f);
    if (s.is === "away") return yield* AWAY;
    if (s.is === "over") return yield* CHANGED;
    const shown = shownOf(f, s);
    if (sightOf(shown, s.seen) !== sight) return yield* CHANGED;
    if (!shown.buttons.some((b) => b.answer === answer)) return yield* refuse("no-such-answer", "This mail does not take that answer.");
    return { ...f, seen: s.seen };
  });
  const does = Effect.fnUntraced(function* ({ session, mail: { connection, name }, seen }: Found & { readonly seen: Seen }, answer: Pressed["answer"]) {
    if (answer === "yes") {
      yield* inWords(permitMail(session, connection, name, seen.covers));
      return { is: "taken", says: "Your yes is recorded, to exactly this mail. If anything in it changes before it leaves, you are asked again." } satisfies Came;
    }
    return yield* inWords(dropMail(session, connection, name, Effect.succeed(seen.subject)).pipe(Effect.map((was): Came => DROPPED[was]),
      Effect.catch((e) => e instanceof Unclear ? Effect.succeed<Came>({ is: "not-taken", says: "Gmail has not said whether the draft is deleted. Nothing was sent. Look at it again in a few minutes." }) : Effect.fail(e))));
  });

  const look: MailsShape["look"] = Effect.fn("page.mail.look")(function* (who, mail) {
    const all = yield* found(who), f = all.find((x) => x.mail.mail === mail), s = f ? yield* stands(f) : null;
    if (s?.is === "away") return yield* refuse("outside", UNREAD);
    const more = yield* listed(all.filter((x) => x !== f));
    if (f && s?.is === "open") { const question = shownOf(f, s); return { is: "open", question, seen: sightOf(question, s.seen), more }; }
    const [last] = yield* sql<{ id: string; came: unknown }>`select id::text as id, came from sign_in.answer where person = ${who.person} and code = ${codeOf(mail)} and came is not null order by at desc limit 1`;
    return last ? { is: "answered", id: last.id, told: yield* Schema.decodeUnknownEffect(CameKept)(last.came).pipe(Effect.orDie), more } : { is: "nothing", more };
  });
  return {
    look, waiting: Effect.fn("page.mails")(function* (who) { return yield* listed(yield* found(who)); }),
    answer: Effect.fn("page.mail.answer")(function* (who, mail, pressed) {
      const { id } = pressed, before = sql<{ came: unknown }>`select came from sign_in.answer where id = ${id}::uuid and person = ${who.person} and code = ${codeOf(mail)}`;
      const again = Effect.flatMap(before, ([row]) => row?.came ? Schema.decodeUnknownEffect(CameKept)(row.came).pipe(Effect.orDie, Effect.map((told) => ({ id, told }))) : Effect.fail(row ? BUSY : SIGNED_OUT));
      if ((yield* before).length) return yield* again;
      const f = yield* pressedOn(who, mail, pressed);
      const statement: MailStatement = { v: 2, business: f.key.business, code: codeOf(mail), person: who.person, ...pressed, covers: f.seen.covers, at: new Date(nowMs()).toISOString() };
      if (!(yield* keep(who, statement).pipe(Effect.provideService(SqlClient.SqlClient, sql)))) return yield* again;
      const told = yield* does(f, pressed.answer);
      yield* sql`update sign_in.answer set came = ${JSON.stringify(told)}::text::jsonb where id = ${id}::uuid and came is null`;
      return { id, told };
    }),
  };
}));
