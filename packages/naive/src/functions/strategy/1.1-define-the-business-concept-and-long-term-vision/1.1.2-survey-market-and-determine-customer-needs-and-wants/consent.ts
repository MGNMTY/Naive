// What a guest reads before a talk, and the tables their answer is kept in (./consent.sql).
import { Effect, Schema } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { VentureFs } from "../../../../core/effect/fs.ts";

/** What the business does with what a guest says. It opens under the box, so a business needs no website to have one. */
export const Policy = Schema.Struct({ title: Schema.String, parts: Schema.Array(Schema.Struct({ title: Schema.String, text: Schema.String })) });
/** The words of the agreement page. `{business}` stands for the name of the business that asks. `agree` stands beside the box. */
export const Words = Schema.Struct({ title: Schema.String, opens: Schema.String, agree: Schema.String, free: Schema.String, policy: Policy });
export type Words = typeof Words.Type;
/** What stands behind a guest's link. `began` means the talk has started, so a yes can be taken back and not given. */
export const Agreement = Schema.Struct({
  business: Schema.String, wording: Schema.String, says: Words, starts: Schema.NullOr(Schema.String), began: Schema.Boolean,
  answer: Schema.NullOr(Schema.Struct({ agreed: Schema.Boolean, at: Schema.String })),
});
export type Agreement = typeof Agreement.Type;

/**
 * Torian agreed the sentence beside the box on 2026-12-25. He agreed the policy on 2026-12-26, for Magnanimity's
 * interviews in the United States; no lawyer has read it. No link is made with these words for a business until a person there agrees them (`agree_wording`). Changing one letter makes another wording, which has to be agreed again.
 */
export const WORDS: Words = {
  title: "Before we talk",
  opens: "{business} has invited you to a talk.",
  agree: "{business} will record this talk and keep the recording and transcript. I agree.",
  free: "If you don't tick this, we can still talk, and nothing is recorded.",
  policy: { title: "{business}'s privacy policy for interviews", parts: [
    { title: "What we record", text: "We ask before an interview whether we may record it. If you agree, we keep the recording and a written transcript. If you don't, we can still talk, and nothing is recorded." },
    { title: "How long we keep it", text: "The recording and the transcript are part of {business}'s business records. We keep them with no end date." },
    { title: "Changing your answer", text: "You can change your answer from the link in your invitation until the interview begins. After that you can still take back a yes, and from then on we keep nothing more. What we kept before stays." },
    { title: "Deleting your details", text: "Reply to your invitation to ask us to delete your name, email address and phone number. We keep a scrambled code of your address, only so that we don't write to you again. The transcript stays, and what you said in it may still name you." },
    { title: "Who sees it", text: "The people at {business} who work on our research, the AI tool that helps them, and the services that store our records." },
  ] },
};

/** Makes this process's tables, with the words in them. It runs as the database's owner, once, after makeTables. */
export const makeInterviewTables = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, fs = yield* VentureFs;
  const [tables, consent] = yield* Effect.all(["./tables.sql", "./consent.sql"].map((f) => fs.readText(new URL(f, import.meta.url).pathname)));
  yield* sql.unsafe(`do $tables$ begin\n${tables}\n${consent}\nend $tables$`);
  yield* sql`insert into consent_wording (id, says) select encode(sha256(convert_to(w::text, 'UTF8')), 'hex'), w from (select ${JSON.stringify(WORDS)}::text::jsonb) x(w)`;
});
