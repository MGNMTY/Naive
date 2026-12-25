// What a guest reads before a talk, and the tables their answer is kept in (./consent.sql).
import { Effect, Schema } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { VentureFs } from "../../../../core/effect/fs.ts";

/** The words of the agreement page. `{business}` stands for the name of the business that asks. `agree` stands beside the box. */
export const Words = Schema.Struct({ title: Schema.String, opens: Schema.String, agree: Schema.String, free: Schema.String, policy: Schema.String });
export type Words = typeof Words.Type;
/** What stands behind a guest's link. `policy` is the address of the business's privacy policy. `began` means the talk has started, so a yes can be taken back and not given. */
export const Agreement = Schema.Struct({
  business: Schema.String, wording: Schema.String, says: Words, policy: Schema.String, starts: Schema.NullOr(Schema.String), began: Schema.Boolean,
  answer: Schema.NullOr(Schema.Struct({ agreed: Schema.Boolean, at: Schema.String })),
});
export type Agreement = typeof Agreement.Type;

/**
 * Torian agreed the sentence beside the box on 2026-12-25. No link is made with these words for a business until a person there
 * agrees them and names its privacy policy (`agree_wording`). Changing one letter makes another wording, which has to be agreed again.
 */
export const WORDS: Words = {
  title: "Before we talk",
  opens: "{business} has invited you to a talk.",
  agree: "{business} will record this talk and keep the recording and transcript. I agree.",
  free: "If you don't tick this, we can still talk, and nothing is recorded.",
  policy: "{business}'s privacy policy",
};

/** Makes this process's tables, with the words in them. It runs as the database's owner, once, after makeTables. */
export const makeInterviewTables = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, fs = yield* VentureFs;
  const [tables, consent] = yield* Effect.all(["./tables.sql", "./consent.sql"].map((f) => fs.readText(new URL(f, import.meta.url).pathname)));
  yield* sql.unsafe(`do $tables$ begin\n${tables}\n${consent}\nend $tables$`);
  yield* sql`insert into consent_wording (id, says) select encode(sha256(convert_to(w::text, 'UTF8')), 'hex'), w from (select ${JSON.stringify(WORDS)}::text::jsonb) x(w)`;
});
