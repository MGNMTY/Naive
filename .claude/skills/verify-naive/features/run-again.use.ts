// A founder ends a process at its question and runs it again from one of its steps, with the business on a real Postgres.
// The program is killed on the way, and the founder goes on.
//   node packages/daedalus/src/groundwork/run-use.ts .claude/skills/verify-naive/features/run-again.use.ts
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import type { Use } from "../../../../packages/daedalus/src/groundwork/use.ts";
import { NodeFs } from "../../../../packages/naive/src/core/effect/fs.ts";
import { makeJobTables } from "../../../../packages/naive/src/store/postgres/jobs.ts";
import { found, makeTables } from "../../../../packages/naive/src/store/postgres/tables.ts";

const PROCESS = new URL("../../../../packages/naive/src/interfaces/cli/process.ts", import.meta.url).pathname;
const typed = (...words: readonly string[]): readonly string[] => ["node", PROCESS, ".", ...words];
const PROBLEM = "The problem is not written down yet", STEP = "1.1.1.2", FOUNDER = "test-key-founder", AI = "test-key-founders-ai";
const again = typed("rerun", "{run}", "--from", STEP, "--by", "test-founder");
const as = (role: string, database: string): string => { const u = new URL(database); u.username = role; return u.href; };

export const use: Use = {
  id: "run-again",
  who: "a founder on the first day",
  wants: "A founder runs a finished process again from one of its steps",
  world: (given) => Effect.gen(function* () {
    const at = given.database!, owner = Redacted.make(at);
    yield* Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      for (const role of ["naive_app", "naive_jobs"]) yield* sql`create role ${sql(role)} login`;
      yield* makeTables;
      yield* found({
        business: { id: "magnanimity", name: "Magnanimity" }, people: [{ id: "test-founder", name: "Test Founder", role: "founder", key: FOUNDER, aiKey: AI }],
        rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
      });
    }).pipe(Effect.provide([PgClient.layer({ url: owner, maxConnections: 1 }), NodeFs]), Effect.orDie);
    yield* Effect.orDie(makeJobTables(owner));
    return { ...given, env: { NAIVE_DATABASE_URL: as("naive_app", at), NAIVE_JOBS_URL: as("naive_jobs", at), NAIVE_KEY: FOUNDER } };
  }),
  steps: [
    {
      _tag: "Type", says: "I start the first process, and it asks me something", at: ["harness", "work-catalogue", "order"], command: typed("1.1.1"),
      sees: { exit: 5, words: [PROBLEM] }, keep: { name: "question", from: `Question (\\w+)\\.[^\\n]*\\n\\s*${PROBLEM}` },
    },
    {
      _tag: "Type", says: "I end it there, and it says how to run it again", at: ["harness", "runtime", "decisions"], command: typed("end", "{question}", "--by", "test-founder"),
      sees: { words: ["Ended:", "naive process rerun"] }, keep: { name: "run", from: "naive process rerun ([\\w-]+)" },
    },
    { _tag: "Type", says: "I ask which steps it has", at: ["harness", "work-catalogue"], command: typed("rerun", "{run}"), sees: { exit: 0, words: ["Name the step to run it again from", STEP] } },
    { _tag: "Type", says: "My assistant tries to run it again in my name", at: ["identity"], command: ["env", `NAIVE_KEY=${AI}`, ...again], sees: { exit: 2, words: ["only a person runs one again"] } },
    { _tag: "Type", says: "I name a step it has not", at: ["harness"], command: typed("rerun", "{run}", "--from", "1.1.1.99", "--by", "test-founder"), sees: { exit: 2, words: ["1.1.1 has no step 1.1.1.99"] } },
    { _tag: "Kill", says: "I run it again from one of its steps, and my computer dies on the way", at: ["runtime", "records"], command: again, halfway: { row: "select 1 from run where rerun is not null" }, sees: {} },
    { _tag: "Row", says: "What is left is an open run that says it is a rerun", at: ["records", "state"], sql: "select name, rerun ->> 'step' as step, rerun ->> 'by' as by, closed is null as open from run where rerun is not null", sees: { words: [`1.1.1#,${STEP},test-founder,t`] } },
    { _tag: "Type", says: "I start the process as I always do, and it goes on and asks me again", at: ["harness", "runtime"], command: typed("1.1.1"), sees: { exit: 5, words: [PROBLEM] } },
    { _tag: "Type", says: "I ask for the same once more while that one is open", at: ["runtime"], command: again, sees: { exit: 2, words: ["under way already"] } },
    { _tag: "Row", says: "There are two runs: the first is over as it was, and the second is the rerun", at: ["records"], sql: "select closed is null as open, ended ->> 'outcome' as ended, rerun ->> 'from' = '{run}' as runs_the_first_again from run order by opened", sees: { words: ["f,failed,", "t,,t"] } },
  ],
};
