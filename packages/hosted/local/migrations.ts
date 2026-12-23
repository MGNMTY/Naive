// The accounts database's tables, made by Better Auth from the platform's own settings, so the settings and the tables
// cannot differ. A test compares this answer with migrations/0001_better_auth.sql.
//
//   node packages/hosted/local/migrations.ts           print what the settings make
//   node packages/hosted/local/migrations.ts --write   write it to migrations/0001_better_auth.sql
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { getMigrations } from "better-auth/db/migration";
import { Console, Effect } from "effect";
import { CannotRun } from "../../kernel/src/ports/errors.ts";
import { Files } from "../../kernel/src/ports/fs.ts";
import { runMain } from "../../kernel/src/ports/run.ts";
import { settings } from "../src/accounts/settings.ts";
import { localKeys } from "./secrets.ts";

export const MIGRATIONS = fileURLToPath(new URL("../migrations", import.meta.url));

export const fromSettings = Effect.fn("hosted/migrations")(function* () {
  const keys = yield* localKeys;
  const site = { origin: "http://localhost", passkeyDomain: "localhost" };
  const made = yield* Effect.tryPromise({
    try: () => getMigrations(settings(site, keys, new DatabaseSync(":memory:"))).then((m) => m.compileMigrations()),
    catch: (cause) => new CannotRun({ message: "Better Auth did not say which tables its settings need", cause }),
  });
  return `-- Made by packages/hosted/local/migrations.ts from src/accounts/settings.ts. Do not edit.\n${made.trim()}\n`;
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const made = yield* fromSettings();
    if (!process.argv.includes("--write")) return yield* Console.log(made);
    yield* (yield* Files).writeText(`${MIGRATIONS}/0001_better_auth.sql`, made);
  }));
}
