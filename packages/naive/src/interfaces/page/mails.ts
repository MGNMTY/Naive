// A person reads a mail that waits in their own Gmail as its reader will get it, and says yes or no to exactly that
// (docs/master/C5-channels-activities-conversations-identity-and-con/email-for-a-founder.md, EE-555).
//
//   Naive writes a draft -> it is read back from Gmail and shown here -> the passkey signs the answer to all of it
//     yes -> written down for exactly this mail. Whoever wrote the draft sends it, and one that changed waits here again
//     no  -> the draft is deleted from the mailbox
//
// Nothing of a mail is kept: it is read from Gmail each time, and what was signed holds a hash of it.
import { Context, Effect, Layer } from "effect";
import type * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { type NaiveError, Refused } from "../../core/effect/errors.ts";
import type { Connections } from "../../engine/connections/port.ts";
import type { Who } from "./signing.ts";
import type { Look, Pressed, Site, Told, Touched, ToTouch, Waiting } from "./statement.ts";

type Failure = NaiveError | SqlError;
export type MailsShape = {
  /** Every mail that waits for this person's yes, in all their businesses. */
  readonly waiting: (_who: Who) => Effect.Effect<readonly Waiting[], Failure>;
  readonly look: (_who: Who, _mail: string) => Effect.Effect<Look, Failure>;
  readonly ask: (_who: Who, _mail: string, _pressed: Pressed) => Effect.Effect<ToTouch, Failure>;
  readonly answer: (_who: Who, _mail: string, _touched: Touched) => Effect.Effect<{ readonly id: string; readonly told: Told }, Failure>;
};
export const Mails = Context.Service<"naive/PageMails", MailsShape>("naive/PageMails");

const NOT_BUILT = Effect.fail(new Refused({ rule: "not-built", message: "Naive cannot show a mail yet." }));
export const MailsLive = (_site: Site): Layer.Layer<"naive/PageMails", never, SqlClient.SqlClient | Connections | "naive/BusinessRecords"> =>
  Layer.succeed(Mails, { waiting: () => NOT_BUILT, look: () => NOT_BUILT, ask: () => NOT_BUILT, answer: () => NOT_BUILT });
