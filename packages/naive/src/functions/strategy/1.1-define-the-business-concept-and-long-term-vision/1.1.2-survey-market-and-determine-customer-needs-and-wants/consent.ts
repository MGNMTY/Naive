// What a guest reads before a talk, and the tables their answer is kept in (./consent.sql).
import { Effect, Schema } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { VentureFs } from "../../../../core/effect/fs.ts";

const Box = Schema.Struct({ label: Schema.String, means: Schema.String });
/** The words of the agreement page. `{business}` stands for the name of the business that asks. */
export const Words = Schema.Struct({ title: Schema.String, opens: Schema.String, recorded: Box, stored: Box, free: Schema.String, later: Schema.String, asks: Schema.String });
export type Words = typeof Words.Type;
const Answer = Schema.Struct({ recorded: Schema.Boolean, stored: Schema.Boolean });
/** The two boxes, as a guest leaves them. */
export type Answer = typeof Answer.Type;
/** What stands behind a guest's link. `began` means the talk has started, so a box can be taken back and not added. */
export const Agreement = Schema.Struct({
  business: Schema.String, wording: Schema.String, says: Words, starts: Schema.NullOr(Schema.String), began: Schema.Boolean,
  answer: Schema.NullOr(Schema.Struct({ ...Answer.fields, at: Schema.String })),
});
export type Agreement = typeof Agreement.Type;

/**
 * DRAFT. Not agreed by Torian and not read by a lawyer. No link is made with these words for a business until a person there
 * agrees them (`agree_wording`). Changing one letter makes another wording, which has to be agreed again.
 */
export const WORDS: Words = {
  title: "Before we talk",
  opens: "{business} has invited you to a talk. Please say what may be kept of it.",
  recorded: { label: "You may record our talk", means: "The sound, and the picture if it is a video call. A recording is kept only if you tick the second box too." },
  stored: { label: "You may keep what I say", means: "{business} keeps what you say in its own business records, with no end date. That includes notes, and a written copy of the talk if you tick both boxes." },
  free: "Both are up to you. If you tick neither, we can still talk, and nothing you say in the talk is kept.",
  later: "You can change your answer here until the talk begins. After that you can still take back a yes, and from then on nothing more is kept. What was kept before stays in {business}'s records, even if you ask for your name, email and phone number to be deleted.",
  asks: "If something is not clear, reply to your invitation and ask before you answer.",
};

/** Makes this process's tables, with the words in them. It runs as the database's owner, once, after makeTables. */
export const makeInterviewTables = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, fs = yield* VentureFs;
  const [tables, consent] = yield* Effect.all(["./tables.sql", "./consent.sql"].map((f) => fs.readText(new URL(f, import.meta.url).pathname)));
  yield* sql.unsafe(`do $tables$ begin\n${tables}\n${consent}\nend $tables$`);
  yield* sql`insert into consent_wording (id, says) select encode(sha256(convert_to(w::text, 'UTF8')), 'hex'), w from (select ${JSON.stringify(WORDS)}::text::jsonb) x(w)`;
});
