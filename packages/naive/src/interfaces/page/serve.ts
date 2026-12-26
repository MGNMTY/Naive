#!/usr/bin/env node
// Serves Naive's page (./server.ts), beside the database.
//
//   NAIVE_PAGE_URL=<the page's address> NAIVE_PAGE_DATABASE_URL=<postgres url of naive_page> NAIVE_SIGN_IN_SECRET=<32 or more characters> \
//   NAIVE_DATABASE_URL=<postgres url of naive_app> NAIVE_JOBS_URL=<postgres url of naive_jobs> node packages/naive/src/interfaces/page/serve.ts [--port 4350]
//
// For people to sign up it also needs NAIVE_BEGIN_DATABASE_URL, the postgres url of naive_begin, and NAIVE_MAIL. The one value
// NAIVE_MAIL takes today is `terminal`, which prints each letter here instead of mailing it: for trying it on your own machine.
// To connect a Gmail account it also needs NANGO_API_KEY. NAIVE_PAGE_DATABASE_URL can act as anybody who is signed in. It stays on this server and is never given to an assistant.
import { Config, Effect, Layer, Option } from "effect";
import { CannotRun, isNaiveError } from "../../core/effect/errors.ts";
import { runMain } from "../../core/effect/run.ts";
import { NangoLive } from "../../engine/connections/nango.ts";
import { NoPost, TerminalPost } from "./post.ts";
import { ServerLive } from "./server.ts";

if (import.meta.url === `file://${process.argv[1]}`) {
  const at = process.argv.indexOf("--port"), port = at > 0 ? Number(process.argv[at + 1]) : 4350;
  await runMain(Config.all({ origin: Config.String("NAIVE_PAGE_URL"), database: Config.Redacted("NAIVE_PAGE_DATABASE_URL"), secret: Config.Redacted("NAIVE_SIGN_IN_SECRET"), records: Config.Redacted("NAIVE_DATABASE_URL"), begins: Config.option(Config.Redacted("NAIVE_BEGIN_DATABASE_URL")), mail: Config.option(Config.Literal("terminal", "NAIVE_MAIL")) }).pipe(
    Effect.flatMap((c) => Layer.launch(ServerLive({ ...c, begins: Option.getOrUndefined(c.begins), port }, NangoLive, Option.isSome(c.mail) ? TerminalPost : NoPost))), Effect.mapError((e) => isNaiveError(e) ? e : new CannotRun({ message: String(e.message), cause: e }))));
}
