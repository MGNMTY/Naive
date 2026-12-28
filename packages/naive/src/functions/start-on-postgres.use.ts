// The records of a business are on Postgres. A founder starts wherever their own records let them, as in a folder
// (./start-anywhere.use.ts). A strategy document is drafted at any time and goes live only once there is a test plan, also
// when the write is sent past Naive.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
// Signing up on Postgres is not built, so the business, its own record and its founder's two keys are put there first. No
// naive command writes a single record on Postgres either, so the founder sends those as SQL, signed in with their key.
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { CannotRun } from "../core/effect/errors.ts";
import { NodeFs } from "../core/effect/fs.ts";
import { makeJobTables } from "../store/postgres/jobs.ts";
import { found, makeTables } from "../store/postgres/tables.ts";

const NAIVE = ["node", new URL("../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const FOUNDER = "test-key-founder", AI = "test-key-founders-ai";
const process = (id: string): readonly string[] => ["env", `NAIVE_KEY=${FOUNDER}`, ...NAIVE, "process", id];
/** One question to the database, signed in with this key. */
function asked(key: string, sql: string): readonly string[] {
  return ["sh", "-c", 'psql "$NAIVE_DATABASE_URL" -v ON_ERROR_STOP=1 --single-transaction -c "$1" -c "$2"', "sh", `select person from sign_in('${key}', null)`, sql];
}
/** One record sent as SQL by whoever holds the key, and what the database says to it. */
const send = (key: string, type: string, id: string, value: Readonly<Record<string, unknown>>, why?: string): readonly string[] => {
  const change = `select change('${type}', '${id}', 0, '${JSON.stringify({ id, ...value })}', null, null, null, ${why === undefined ? "null" : `'${why}'`}) ->> 'saved' as saved`;
  return asked(key, change);
};
/** The founder's yes to the vision that waits. */
const yes = asked(FOUNDER, "select decide((select draft from draft where type = 'vision' and verdict is null), true, null) ->> 'saved' as saved");
const VISION = { statement: "TEST vision: every test team keeps one clear plan" }, HELD = "the test plan is missing: no record is live at strategy/pre-registration";
const BUSINESS = { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "test-founder", status: "active", layers: { purpose: false, knowledge: false, operations: false, evidence: false }, departments: ["strategy", "supply-chain", "customer-service"] };

const signedUp = Effect.fnUntraced(function* (owner: string) {
  const all = Effect.flatMap(SqlClient.SqlClient, (sql) => Effect.gen(function* () {
    yield* sql`create role naive_app login`;
    yield* sql`create role naive_jobs login`;
    yield* makeTables;
    yield* found({
      business: { id: "magnanimity", name: "Magnanimity" },
      people: [{ id: "test-founder", name: "Test Founder", role: "founder", key: FOUNDER, aiKey: AI }],
      rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
    });
    yield* sql.withTransaction(Effect.andThen(sql`select * from sign_in(${FOUNDER}, null)`, sql`select change('venture', 'magnanimity', 0, ${JSON.stringify(BUSINESS)}::text::json, null, null, null, null)`));
  }));
  yield* all.pipe(Effect.provide(PgClient.layer({ url: Redacted.make(owner), maxConnections: 1 })), Effect.provide(NodeFs));
  yield* makeJobTables(Redacted.make(owner));
});

// The product imports nothing of the build kit (EE-420), so the runner checks this shape when it loads the file.
export const use = {
  id: "start-on-postgres",
  who: "a test founder whose business is kept on Postgres",
  wants: "On Postgres too, any process starts as soon as its own records are there, and a strategy document goes live only once there is a test plan",
  world: (given: { readonly folder: string; readonly database?: string }) => {
    const owner = given.database ?? "", signedInAs = (role: string): string => { const u = new URL(owner); u.username = role; return u.href; };
    return signedUp(owner).pipe(
      Effect.mapError((e) => new CannotRun({ message: `the business could not be put on Postgres: ${String(e)}`, cause: e })),
      Effect.as({ ...given, env: { NAIVE_DATABASE_URL: signedInAs("naive_app"), NAIVE_JOBS_URL: signedInAs("naive_jobs") } }));
  },
  steps: [
    {
      _tag: "Type", says: "I start with a customer's problem, and it asks me about it", at: ["harness", "work-catalogue", "order"],
      command: process("6.2.2"), sees: { exit: 5, words: ["Manage customer service problems, requests, and inquiries", "The support case is not written down yet"], not: ["is blocked"] },
    },
    { _tag: "Type", says: "I start on demand for my product, and no other process stands before it", at: ["harness", "work-catalogue", "order"], command: process("4.1.2"), sees: { words: ["Manage demand for products"], not: ["is blocked"] } },
    { _tag: "Type", says: "I start on my vision before I have a test plan, and it begins", at: ["harness", "work-catalogue", "order"], command: process("1.1.4"), sees: { words: ["vision"], not: ["is blocked"] } },
    { _tag: "Type", says: "I write the vision straight into the database, and it says that my test plan is missing", at: ["records", "rules"], command: send(FOUNDER, "vision", "test-vision", VISION), sees: { words: [HELD, "Say why to make it live anyway"] } },
    { _tag: "Type", says: "My AI writes one and gives a reason, and it waits for me", at: ["identity", "rules"], command: send(AI, "vision", "test-vision", VISION, "TEST reason of an AI"), sees: { exit: 0, not: ["ERROR"] } },
    { _tag: "Row", says: "Its vision is a draft, and none is live", at: ["records"], sql: "select concat_ws(' and ', (select count(*) from version where type = 'vision') || ' live', (select count(*) from draft where type = 'vision' and verdict is null) || ' waiting') as visions", sees: { exit: 0, words: ["0 live and 1 waiting"] } },
    { _tag: "Type", says: "I say yes to it, and the yes is refused until there is a test plan", at: ["records", "rules"], command: yes, sees: { words: [HELD] } },
    { _tag: "Type", says: "I write down what would change my mind", at: ["records", "rules"], command: send(FOUNDER, "pre-registration", "test-plan", { status: "draft", thesis: { statement: "TEST thesis: test teams pay for one clear plan" } }), sees: { exit: 0, words: ["saved"] } },
    { _tag: "Type", says: "I say yes again, and it is live", at: ["records", "rules"], command: yes, sees: { exit: 0, not: ["ERROR"] } },
    { _tag: "Row", says: "Postgres holds it once, on my yes, with nothing passed", at: ["records"], sql: "select id, person, approved, despite is null as nothing_passed, value->>'statement' as statement from version where type = 'vision'", sees: { exit: 0, words: ["test-vision", "test-founder", "every test team keeps one clear plan"] } },
  ],
};
