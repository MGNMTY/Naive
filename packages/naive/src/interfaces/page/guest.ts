// A guest says, before a talk, whether it may be recorded and the recording and transcript kept.
//
// A guest has no account and no passkey. The secret in their own invitation is what lets them answer, so whoever can read that
// mail, the founder's sent mail included, can answer too. The tables take an answer from nowhere else (consent.sql, 1.1.2).
//
// Not built: a mail of Naive's own to the guest that says what was answered, which would show them an answer they never gave.
import { Context, Effect, Layer, Redacted, Schema } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { Refused } from "../../core/effect/errors.ts";
import { Agreement } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/consent.ts";
import { asRefused } from "../../store/postgres/records.ts";

export type GuestsShape = {
  readonly look: (_secret: Redacted.Redacted) => Effect.Effect<Agreement, Refused | SqlError>;
  readonly answer: (_secret: Redacted.Redacted, _agreed: boolean) => Effect.Effect<Agreement, Refused | SqlError>;
};
export const Guests = Context.Service<"naive/PageGuests", GuestsShape>("naive/PageGuests");

const NOTHING = new Refused({ rule: "nothing", message: "This link does not lead to an invitation. Open it again from the mail you were sent." });
/** The agreement with the business's name in its words. */
const shown = (kept: unknown): Effect.Effect<Agreement> => Schema.decodeUnknownEffect(Agreement)(kept).pipe(Effect.orDie, Effect.map((a) => {
  const named = (s: string): string => s.replaceAll("{business}", a.business), w = a.says;
  return { ...a, says: { title: named(w.title), opens: named(w.opens), agree: named(w.agree), free: named(w.free), policy: { title: named(w.policy.title), parts: w.policy.parts.map((p) => ({ title: named(p.title), text: named(p.text) })) } } };
}));

export const GuestsLive = Layer.effect(Guests, Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  return {
    look: Effect.fn("page.guest.look")(function* (secret) {
      const [row] = yield* sql<{ kept: unknown }>`select consent_look(${Redacted.value(secret)}) as kept`;
      return row?.kept ? yield* shown(row.kept) : yield* NOTHING;
    }),
    answer: Effect.fn("page.guest.answer")(function* (secret, agreed) {
      const [row] = yield* sql<{ kept: unknown }>`select consent_answer(${Redacted.value(secret)}, ${agreed}) as kept`.pipe(Effect.mapError(asRefused));
      return yield* shown(row!.kept);
    }),
  };
}));
