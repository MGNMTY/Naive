// The Gmail connection on two real test accounts, on a Postgres of its own that is removed at the end. A person runs it and
// signs in to both, each at the link it writes for it. Mail goes from the first account to the second, one answer comes
// back, and nothing goes anywhere else.
//   node packages/naive/src/engine/connections/on-real-gmail.ts <a private folder for the two links>
// It needs NANGO_API_KEY. The folder is private: a link signs in whoever opens it.
import assert from "node:assert/strict";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { PgClient } from "@effect/sql-pg";
import { Console, DateTime, Effect, Layer, Redacted, Schema } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs, VentureFs } from "../../core/effect/fs.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { startPostgres, type TestServer } from "../../store/postgres/test-server.ts";
import { draftMail, dropMail, GMAIL, permitMail, repliesTo, seeMail, sendMail } from "./gmail.ts";
import { nangoOver } from "./nango.ts";
import { headerOf, Part } from "./reading-mail.ts";
import { Connections, ConnectionsLive, Outside } from "./port.ts";

let cut = false;
/** The real line to Nango. When `cut` is set, the next mail is sent and its answer is thrown away. */
const line = Layer.effect(HttpClient.HttpClient, Effect.map(HttpClient.HttpClient, (real) => HttpClient.make((request, url) => {
  const drop = cut && url.pathname.endsWith("/tools/send-draft/calls");
  if (drop) cut = false;
  return Effect.flatMap(real.execute(request), (r) => drop ? Effect.never : Effect.succeed(r));
}))).pipe(Layer.provide(FetchHttpClient.layer));
const Listed = Schema.Struct({ messages: Schema.Array(Schema.Struct({ id: Schema.String })) });
const rule = (e: unknown) => (e as { rule?: string; _tag: string }).rule ?? (e as { _tag: string })._tag;

const people = ["test-sender", "test-guest"] as const;

const work = Effect.fn("on-real-gmail")(function* (folder: string, pg: TestServer, database: string) {
  const files = yield* VentureFs, say = (line: string) => Console.log(line);
  const port = yield* Connections, records = yield* Records, outside = yield* Outside;
  const connected = yield* Effect.forEach(people, (person) => Effect.gen(function* () {
    const who = yield* records.connect(person), asked = yield* port.askToSignIn(who, GMAIL);
    yield* files.writePrivate(join(folder, `${person}-link.txt`), Redacted.value(asked.link.url));
    yield* say(`${person}: a link waits until ${DateTime.formatIso(asked.link.until)}`);
    let now = yield* port.signedIn(who, GMAIL, asked.connection);
    while (now.is === "waiting") { yield* Effect.sleep("3 seconds"); now = yield* port.signedIn(who, GMAIL, asked.connection); }
    if (now.is !== "connected") return yield* Effect.die(new Error(`${person}: the link ran out`));
    yield* say(`${person}: connected`);
    return { who, connection: asked.connection, account: now.account };
  }), { concurrency: 2 });
  const [from, to] = connected as [typeof connected[number], typeof connected[number]];
  assert.notEqual(from.account, to.account, "both links were opened with the same account");
  const at = yield* Effect.promise(() => pg.sql(database, Effect.flatMap(SqlClient.SqlClient, (s) => s<{ person: string; outside: string }>`select person, outside from account`)));
  const tool = (person: string, name: string, input: unknown) => outside.call({ service: GMAIL.id, outside: at.find((a) => a.person === person)!.outside, tool: name, input });
  const stamp = String(Date.now());
  /** How many of one mail are in the second account, once the first has arrived or a minute has passed. */
  const arrived = Effect.fnUntraced(function* (subject: string) {
    for (let n = 0; ; n++) {
      const { messages } = yield* tool("test-guest", "list-messages", { q: `subject:"${subject}"`, includeSpamTrash: true }).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Listed)));
      if (messages.length || n === 20) return messages.length;
      yield* Effect.sleep("3 seconds");
    }
  });
  const { who, connection } = from, mail = (subject: string) => ({ to: to.account, subject, words: "This is a test of Naive, between two test accounts." });

  const first = `Naive test ${stamp} one`, seen = yield* draftMail(who, connection, "one", mail(first));
  assert.deepEqual([seen.to, seen.subject, seen.words.trim()], [to.account, first, mail(first).words]);
  yield* say("the draft reads back as it was written");
  assert.equal(rule(yield* Effect.flip(sendMail(who, connection, "one", Effect.succeed(to.account)))), "needs-a-yes");
  yield* permitMail(who, connection, "one", seen.covers);
  assert.equal((yield* seeMail(who, connection, "one")).covers, seen.covers, "the same draft read twice is the same");
  const sent = yield* sendMail(who, connection, "one", Effect.succeed(to.account));
  assert.deepEqual(yield* sendMail(who, connection, "one", Effect.succeed(to.account)), sent);
  yield* say(`sent once, asked for twice: ${yield* arrived(first)} arrived`);

  const { messages: [got] } = yield* tool("test-guest", "list-messages", { q: `subject:"${first}"`, includeSpamTrash: true }).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Listed)));
  const mail1 = yield* tool("test-guest", "get-message", { id: got!.id }).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Schema.Struct({ threadId: Schema.String, payload: Part }))));
  const mark1 = headerOf(mail1.payload, "message-id") ?? "", words = "Yes, gladly. This is a test answer.";
  yield* tool("test-guest", "send-message", { threadId: mail1.threadId, raw: Buffer.from(`To: ${from.account}\r\nSubject: Re: ${first}\r\nIn-Reply-To: ${mark1}\r\nReferences: ${mark1}\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${words}`).toString("base64url") });
  let back = yield* repliesTo(who, connection, "one");
  for (let n = 0; n < 20 && !back.replies.length; n++) { yield* Effect.sleep("3 seconds"); back = yield* repliesTo(who, connection, "one"); }
  yield* say(`the answer was found in the conversation: ${back.replies.length}, read whole: ${back.whole}, ${back.replies.map((r) => `${r.kind}, from the address written to: ${r.sameAddress}, its words: ${r.words.startsWith(words)}`).join("; ")}`);
  yield* draftMail(who, connection, "three", mail(`Naive test ${stamp} three`));
  yield* say(`a draft that never left: ${yield* dropMail(who, connection, "three")}, and the one that was sent: ${yield* dropMail(who, connection, "one")}`);

  const second = `Naive test ${stamp} two`, before = yield* draftMail(who, connection, "two", mail(second)), third = `${second} changed`;
  yield* permitMail(who, connection, "two", before.covers);
  const id = (yield* Effect.promise(() => pg.sql(database, Effect.flatMap(SqlClient.SqlClient, (s) => s<{ draft: string }>`select outcome ->> 'draft' as draft from call where key = 'two/draft'`))))[0]!.draft;
  const byMark = yield* tool("test-sender", "list-drafts", { q: `subject:"${second}"` });
  yield* say(`the draft is on Gmail's list: ${JSON.stringify(byMark).includes(id)}`);
  const input = yield* tool("test-sender", "get-draft", { id });
  const mark = /"name":"Message-ID","value":"<([^>"]+)>"/i.exec(JSON.stringify(input))?.[1];
  yield* say(`Gmail kept our own mark on the draft: ${mark?.endsWith("@mail.naive") ?? false}`);
  yield* tool("test-sender", "update-draft", { id, raw: Buffer.from(`To: ${to.account}\r\nSubject: ${third}\r\n\r\nChanged by hand.`).toString("base64url") }).pipe(Effect.tapError((e) => say(`changing the draft: ${e.message}`)));
  assert.equal(rule(yield* Effect.flip(sendMail(who, connection, "two", Effect.succeed(to.account)))), "changed-since");
  yield* say("a draft changed after the yes was not sent");
  yield* permitMail(who, connection, "two", (yield* seeMail(who, connection, "two")).covers);
  cut = true;
  yield* say("sending the second one and cutting the line, which takes about four minutes");
  assert.equal(rule(yield* Effect.flip(sendMail(who, connection, "two", Effect.succeed(to.account)))), "Unclear");
  yield* Effect.sleep("3 minutes");
  yield* sendMail(who, connection, "two", Effect.succeed(to.account));
  yield* say(`the answer was lost, Naive looked and found it: ${yield* arrived(third)} arrived`);
  yield* Effect.forEach(connected, (c) => port.end(c.who, c.connection));
  yield* say(`both connections ended, sign-ins left at Nango: ${yield* port.tidy(who)}`);
});

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const folder = process.argv[2];
  if (!folder) { console.error("name a private folder for the two links"); process.exit(2); }
  const pg = await startPostgres(), database = await pg.database();
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.once(signal, () => { pg.stop(); process.exit(1); });
  await pg.sql(database, Effect.andThen(makeTables, found({ business: { id: "test-magnanimity", name: "Magnanimity" }, rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [], people: people.map((id) => ({ id, name: `Test person ${id}`, role: "founder", key: id })) })).pipe(Effect.provide(NodeFs)));
  const live = ConnectionsLive.pipe(Layer.provideMerge(nangoOver.pipe(Layer.provide(line))), Layer.provideMerge(RecordsLive), Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", database)), maxConnections: 4 })), Layer.provideMerge(NodeFs));
  await Effect.runPromise(work(folder, pg, database).pipe(Effect.provide(live), Effect.ensuring(Effect.sync(() => { pg.stop(); }))));
}
