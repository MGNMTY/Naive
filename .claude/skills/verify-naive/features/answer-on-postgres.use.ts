// The records of a business are on Postgres. A founder starts a process, their AI may not answer for them, they answer,
// and an answer cut off halfway is there afterwards and goes on.
//   node packages/daedalus/src/groundwork/run-use.ts .claude/skills/verify-naive/features/answer-on-postgres.use.ts
// Signing up on Postgres is not built, so the business and its founder's two keys are put there before the first step.
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { Use } from "../../../../packages/daedalus/src/groundwork/use.ts";
import { CannotRun } from "../../../../packages/effect-base/src/errors.ts";
import { NodeFs } from "../../../../packages/naive/src/core/effect/fs.ts";
import { makeJobTables } from "../../../../packages/naive/src/store/postgres/jobs.ts";
import { found, makeTables } from "../../../../packages/naive/src/store/postgres/tables.ts";

const NAIVE = ["node", new URL("../../../../packages/naive/src/interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const FOUNDER = "test-key-founder", AI = "test-key-founders-ai";
const as = (key: string, ...words: readonly string[]): readonly string[] => ["env", `NAIVE_KEY=${key}`, ...NAIVE, ...words];
const CUSTOMER = "The customer is not written down yet", PROBLEM = "The problem is not written down yet";
const LIVE = "select type, id, person, coalesce(via, 'nobody') as spoken_for_by, n, value->>'who' as who, value->>'statement' as statement from version where type <> 'request' order by type, n";

const signedUp = (owner: string) => Effect.gen(function* () {
  const signIns = Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe("create role naive_app login").pipe(Effect.andThen(sql.unsafe("create role naive_jobs login"))));
  yield* signIns.pipe(Effect.andThen(makeTables), Effect.andThen(found({
    business: { id: "magnanimity", name: "Magnanimity" },
    people: [{ id: "test-founder", name: "Test Founder", role: "founder", key: FOUNDER, aiKey: AI }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  })), Effect.provide(PgClient.layer({ url: Redacted.make(owner), maxConnections: 1 })), Effect.provide(NodeFs));
  yield* makeJobTables(Redacted.make(owner));
});

export const use: Use = {
  id: "answer-on-postgres",
  who: "a test founder whose business is kept on Postgres",
  wants: "A founder answers what a process asks, and Postgres keeps it",
  world: (given) => {
    const owner = given.database ?? "", signedInAs = (role: string): string => { const u = new URL(owner); u.username = role; return u.href; };
    return signedUp(owner).pipe(
      Effect.mapError((e) => new CannotRun({ message: `the business could not be put on Postgres: ${String(e)}`, cause: e })),
      Effect.as({ ...given, env: { NAIVE_DATABASE_URL: signedInAs("naive_app"), NAIVE_JOBS_URL: signedInAs("naive_jobs") } }));
  },
  steps: [
    {
      _tag: "Type", says: "I start the first process, and Naive asks me for what it lacks", at: ["harness", "work-catalogue", "rules"], command: as(FOUNDER, "process", "1.1.1"),
      sees: { exit: 5, words: [CUSTOMER, PROBLEM] }, keep: { name: "customer", from: `Question (\\w+)\\.[^\\n]*\\n\\s*${CUSTOMER}` },
    },
    { _tag: "Type", says: "My AI tries to answer in my place", at: ["identity"], command: as(AI, "process", "yes", "{customer}", "--by", "test-founder", "--set", "who=TEST words of an AI"), sees: { exit: 2 } },
    { _tag: "Row", says: "Nothing of it was kept", at: ["records"], sql: LIVE, sees: { exit: 0, not: ["TEST words of an AI"] } },
    { _tag: "Type", says: "I give another name than the one my key is for, and I am told which one it is", at: ["identity"], command: as(FOUNDER, "process", "yes", "{customer}", "--by", "Test Stranger", "--set", "who=TEST words of a stranger"), sees: { exit: 2, words: ["This key is test-founder's"] } },
    {
      _tag: "Type", says: "I answer who the customer is", at: ["harness", "decisions"], command: as(FOUNDER, "process", "yes", "{customer}", "--by", "test-founder", "--set", "who=TEST customer: ten test people"),
      sees: { exit: 5, words: ["Your yes is recorded"] },
    },
    { _tag: "Row", says: "Postgres holds my answer in my name, once", at: ["records"], sql: LIVE, sees: { exit: 0, words: ["TEST customer: ten test people", "test-founder"] } },
    {
      _tag: "Type", says: "I look at what is still open", at: ["harness", "records"], command: as(FOUNDER, "process"), sees: { exit: 0, words: [PROBLEM], not: [CUSTOMER] },
      keep: { name: "problem", from: `Question (\\w+)\\.[^\\n]*\\n\\s*${PROBLEM}` },
    },
    {
      _tag: "Kill", says: "I answer what the problem is, and the program dies once my answer is saved", at: ["harness", "records", "runs"],
      command: as(FOUNDER, "process", "yes", "{problem}", "--by", "test-founder", "--set", "statement=TEST problem: test people lose a day a week", "--set", "segment=TEST people with one test task"),
      halfway: { row: "select 1 from version where value->>'statement' like 'TEST problem%'" }, sees: {},
    },
    { _tag: "Type", says: "I carry the process on, and it does not ask me again", at: ["harness", "runs"], command: as(FOUNDER, "process", "1.1.1"), sees: { exit: 5, not: [PROBLEM, CUSTOMER] } },
    { _tag: "Row", says: "Both answers are there, each saved once", at: ["records"], sql: LIVE, sees: { exit: 0, words: ["TEST customer: ten test people", "TEST problem: test people lose a day a week"] } },
  ],
};
