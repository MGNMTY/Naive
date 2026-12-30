// The Gmail connection on two real accounts, one step at a time, because a person does something between them. Mail goes
// from the first account to the second and its answers come back, and nothing goes anywhere else.
//   NAIVE_OWNER_URL=<a Postgres of ours> node packages/naive/src/engine/connections/on-real-gmail-for-tests.ts <step> <a private folder>
//     links    writes one sign-in link for each account into the folder, good until Nango says it ends
//     mails    once both are signed in, several minutes: a draft, a yes, one mail, an answer, a draft deleted, two answers
//              that are lost, and a program killed when the answer to its mail comes
//     by-hand  once the person changed the draft "change me" in the first account and answered "answer me" with a no
//     ended    once they took the access away at Google. It ends both connections
// The accounts may be a person's everyday ones. It opens only the conversations it started, changes and deletes only drafts
// it made, and prints no address. To find a draft again it searches for that test's own subject. `mails` may be run again until `ended`. `ended` works once, and `links` only while neither account is connected.
// It needs NANGO_API_KEY. The folder is private: treat each link as a secret.
import assert from "node:assert/strict";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PgClient } from "@effect/sql-pg";
import { Console, DateTime, Effect, Layer, Redacted, Schema } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs, VentureFs } from "../../core/effect/fs.ts";
import { NodeProcessLive, runProcess } from "../../core/effect/process.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { startPostgres, type TestServer } from "../../store/postgres/postgres-for-tests.ts";
import { draftMail, dropMail, GMAIL, permitMail, repliesTo, seeMail, sendMail } from "./gmail.ts";
import { nangoOver } from "./nango.ts";
import { headerOf, Part } from "./reading-mail.ts";
import { Connections, ConnectionsLive, Outside } from "./port.ts";

const DATABASE = "naive_real_gmail", people = ["test-sender", "test-guest"] as const, SELF = import.meta.url;
/** What happens to the answer of the next call of one tool. */
let next: { readonly tool: "send-draft" | "create-draft"; readonly ends: "lost" | "killed" } | null = null;
/** The real line to Nango. An answer is thrown away, or the whole program is killed when one comes that is not an error. */
const line = Layer.effect(HttpClient.HttpClient, Effect.map(HttpClient.HttpClient, (real) => HttpClient.make((request, url) => {
  const ends = next && url.pathname.endsWith(`/tools/${next.tool}/calls`) ? next.ends : null;
  if (ends) next = null;
  return Effect.flatMap(real.execute(request), (r) => {
    if (ends === "killed" && r.status < 300) process.kill(process.pid, "SIGKILL");
    return ends ? Effect.never : Effect.succeed(r);
  });
}))).pipe(Layer.provide(FetchHttpClient.layer));

const Some = Schema.Struct({ messages: Schema.Array(Schema.Struct({ id: Schema.String })) });
const Mail = Schema.Struct({ threadId: Schema.String, payload: Part });
const WORDS = "This is a test of Naive, between two accounts of the same person.";
/** An answer may quote the mail before it, and an address with it, so what looks like an address is taken out before printing. */
const noAddress = (s: string) => s.replace(/[^\s<>"]+@[^\s<>"]+/g, "(address)");
const rule = (e: unknown) => (e as { rule?: string; _tag: string }).rule ?? (e as { _tag: string })._tag;
const say = (line: string) => Console.log(line);
type Row = { readonly person: string; readonly connection: string; readonly outside: string | null; readonly ref: string };

const links = Effect.fn("links")(function* (folder: string) {
  const files = yield* VentureFs, port = yield* Connections, records = yield* Records;
  yield* Effect.forEach(people, Effect.fnUntraced(function* (person) {
    const { link } = yield* port.askToSignIn(yield* records.connect(person), GMAIL);
    yield* files.writePrivate(join(folder, `${person}-link.txt`), Redacted.value(link.url));
    yield* say(`${person}: a link works until ${DateTime.formatIso(link.until)}`);
  }));
});

/** Both accounts, signed in, and what the steps after that share. */
const both = Effect.fn("both")(function* (pg: TestServer) {
  const port = yield* Connections, records = yield* Records, outside = yield* Outside;
  const rows = Effect.promise(() => pg.sql(DATABASE, Effect.flatMap(SqlClient.SqlClient, (s) => s<Row>`select person, connection, outside, ref::text from outside_account order by link_until`)));
  const mine = (all: readonly Row[], person: string) => { const r = all.findLast((x) => x.person === person); assert.ok(r, `${person} never asked for a link`); return r; };
  const accounts = yield* Effect.forEach(people, Effect.fnUntraced(function* (person) {
    const who = yield* records.connect(person), { connection } = mine(yield* rows, person), now = yield* port.signedIn(who, GMAIL, connection);
    assert.equal(now.is, "connected", `${person} is not signed in`);
    return { who, connection, account: now.is === "connected" ? now.account : "" };
  }));
  const [from, to] = accounts as [typeof accounts[number], typeof accounts[number]], all = yield* rows, stamp = mine(all, people[0]).ref.slice(0, 6);
  assert.ok(from.account !== to.account, "both links were opened with the same account");
  /** A tool of one account, past the port: what a person or a guest does in Gmail themselves, and a look at what is there. */
  const tool = (person: typeof people[number], name: string, input: unknown) => outside.call({ service: GMAIL.id, outside: mine(all, person).outside!, tool: name, input });
  const subject = (name: string) => `Naive test ${stamp} ${name}`;
  const inbox = Effect.fnUntraced(function* (name: string) {
    return (yield* tool("test-guest", "list-messages", { q: `subject:"${subject(name)}" to:${to.account}`, includeSpamTrash: true }).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Some)))).messages;
  });
  /** The mails of one name in the second account, once one is there or a minute has passed, and a few seconds more, in case a second one comes. */
  const arrived = Effect.fnUntraced(function* (name: string) {
    for (let n = 0; n < 20 && !(yield* inbox(name)).length; n++) yield* Effect.sleep("3 seconds");
    yield* Effect.sleep("5 seconds");
    return yield* inbox(name);
  });
  const { who, connection } = from, planned = Effect.succeed(to.account);
  const kept = Effect.fnUntraced(function* (key: string) {
    return (yield* Effect.promise(() => pg.sql(DATABASE, Effect.flatMap(SqlClient.SqlClient, (s) => s<{ state: string; outcome: Readonly<Record<string, string>> | null; waits: boolean }>`select state, outcome, lands_by > clock_timestamp() as waits from outside_call where key = ${key} order by n desc limit 1`))))[0];
  });
  /** How many yeses the mail of one name has. A step that stopped after its yes must not say again that there is none. */
  const yeses = Effect.fnUntraced(function* (name: string) {
    return (yield* Effect.promise(() => pg.sql(DATABASE, Effect.flatMap(SqlClient.SqlClient, (s) => s`select 1 from outside_permit where key = ${`${name}/send`}`)))).length;
  });
  /** The draft of one name, made once, also when a later version of this file words it differently. */
  const draft = Effect.fnUntraced(function* (name: string, words = WORDS) {
    if ((yield* kept(`${name}/draft`))?.state === "done") return yield* seeMail(who, connection, name);
    return yield* draftMail(who, connection, name, { to: to.account, subject: subject(name), words });
  });
  const permit = Effect.fnUntraced(function* (name: string) { yield* permitMail(who, connection, name, (yield* seeMail(who, connection, name)).covers); });
  const send = (name: string) => sendMail(who, connection, name, planned);
  const drop = (name: string) => dropMail(who, connection, name, Effect.succeed(subject(name)));
  /** What came back to one mail, once something did or a minute has passed. */
  const answers = Effect.fnUntraced(function* (name: string) {
    for (let n = 0; ; n++) {
      const back = yield* repliesTo(who, connection, name);
      if (back.replies.length || n === 20) return back;
      yield* Effect.sleep("3 seconds");
    }
  });
  return { accounts, from, to, tool, subject, arrived, draft, permit, send, drop, answers, kept, yeses };
});

const mails = Effect.fn("mails")(function* (pg: TestServer) {
  const { from, to, tool, subject, arrived, draft, permit, send, drop, answers, kept, yeses } = yield* both(pg), { who, connection } = from;
  yield* say("both accounts are signed in, and they are two different ones");

  if (!(yield* yeses("one"))) {
    const seen = yield* draft("one");
    assert.deepEqual([seen.to === to.account, seen.subject === subject("one"), seen.words.trim() === WORDS], [true, true, true]);
    yield* say("a draft reads back from Gmail as it was written");
    assert.equal(rule(yield* Effect.flip(send("one"))), "needs-a-yes");
    yield* say("without a yes it was not sent");
    yield* permit("one");
  }
  const first = yield* send("one");
  assert.deepEqual(yield* send("one"), first);
  const got = yield* arrived("one");
  yield* say(`with a yes it was sent, asked for twice: ${got.length} arrived`);
  assert.equal(got.length, 1);
  yield* say(`the sent mail is in the draft's own conversation: ${first.thread === (yield* kept("one/draft"))!.outcome!["thread"]}`);

  const words = "Yes, gladly. This is a test answer.";
  if (!(yield* repliesTo(who, connection, "one")).replies.length) {
    const m = yield* tool("test-guest", "get-message", { id: got[0]!.id }).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Mail))), mark = headerOf(m.payload, "message-id") ?? "";
    yield* tool("test-guest", "send-message", { threadId: m.threadId, raw: Buffer.from(`To: ${from.account}\r\nSubject: Re: ${subject("one")}\r\nIn-Reply-To: ${mark}\r\nReferences: ${mark}\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${words}`).toString("base64url") });
  }
  const back = yield* answers("one");
  assert.deepEqual(back.replies.map((r) => [r.kind, r.sameAddress, r.words.startsWith(words), r.whole]), [["person", true, true, true]]);
  yield* say("the second account answered, and the answer was read once, as a person's");

  if (!(yield* kept("never sent/delete-draft"))) yield* draft("never sent");
  const dropped = [yield* drop("never sent"), yield* drop("one")];
  assert.deepEqual(dropped, ["deleted", "sent"]);
  yield* say("a draft that never left was deleted, and the sent one was left alone");

  for (const name of ["answer lost", "killed"]) if (!(yield* kept(`${name}/send`))) { yield* draft(name); yield* permit(name); }
  if (!(yield* kept("answer lost/send"))) {
    next = { tool: "send-draft", ends: "lost" };
    yield* say("one mail is sent and its answer thrown away, which takes a minute");
    assert.equal(rule(yield* Effect.flip(send("answer lost"))), "Unclear");
  }
  if (!(yield* kept("killed/send"))) {
    const child = yield* runProcess({ command: process.execPath, args: [fileURLToPath(SELF), "killed", process.argv[3]!], feature: "the run on real accounts" }).pipe(Effect.result);
    const row = yield* kept("killed/send");
    yield* say(`another program sent its mail and was to be killed when the answer came. It finished by itself: ${child._tag === "Success" && child.success.status === 0}. Its record says "${row?.state}"`);
    assert.equal(row?.state, "calling");
  }
  if (!(yield* kept("draft lost/draft"))) {
    next = { tool: "create-draft", ends: "lost" };
    yield* say("one draft is made and its answer thrown away, which takes a minute");
    assert.equal(rule(yield* Effect.flip(draft("draft lost"))), "Unclear");
  }
  // Two more mails that wait for the person, so they can begin while this one waits.
  // One yes only: a second would cover what the person has changed since.
  if (!(yield* yeses("change me"))) { yield* draft("change me"); yield* permit("change me"); }
  if (!(yield* kept("answer me/send"))) {
    yield* draft("answer me", "This is a test of Naive. Please answer this one with a no, in your own words.");
    yield* permit("answer me");
  }
  yield* send("answer me"); yield* arrived("answer me");
  for (const name of ["answer lost", "killed"]) {
    while ((yield* kept(`${name}/send`))!.waits) yield* Effect.sleep("5 seconds");
    yield* send(name);
    const n = (yield* arrived(name)).length;
    yield* say(`${name}: asked again, and ${n} arrived`);
    assert.equal(n, 1);
  }
  if (!(yield* kept("draft lost/delete-draft"))) {
    while ((yield* kept("draft lost/draft"))!.waits) yield* Effect.sleep("5 seconds");
    yield* draft("draft lost");
    const { drafts } = yield* tool("test-sender", "list-drafts", { q: `subject:"${subject("draft lost")}"` }).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Schema.Struct({ drafts: Schema.Array(Schema.Struct({ id: Schema.String })) }))));
    yield* say(`draft lost: asked again, and ${drafts.length} there`);
    assert.deepEqual(drafts.map((d) => d.id), [(yield* kept("draft lost/draft"))!.outcome!["draft"]]);
    assert.equal(yield* drop("draft lost"), "deleted");
  }
  // Last, so no other test draft lies in the mailbox while the person looks for theirs.
  yield* say(`FOR THE PERSON: in the first account change a word in the draft "${subject("change me")}" and leave it unsent. In the second, answer "${subject("answer me")}" with a no.`);
});

const byHand = Effect.fn("by-hand")(function* (pg: TestServer) {
  const { from, arrived, permit, send, answers, yeses } = yield* both(pg);
  if ((yield* yeses("change me")) < 2) {
    assert.notEqual((yield* seeMail(from.who, from.connection, "change me")).words.trim(), WORDS, "the draft was not changed by hand yet, so nothing is sent");
    const no = yield* Effect.result(send("change me"));
    assert.ok(no._tag === "Failure", "the draft that was changed by hand was sent on the old yes");
    yield* say(`the draft that was changed by hand was not sent: ${rule(no.failure)}`);
    assert.equal(rule(no.failure), "changed-since");
    yield* permit("change me");
  }
  yield* send("change me");
  const n = (yield* arrived("change me")).length;
  yield* say(`after a new yes it was sent: ${n} arrived`);
  assert.equal(n, 1);
  const { replies, whole } = yield* answers("answer me");
  yield* say(`the answer written by hand: ${replies.length} found, all of it read: ${whole}`);
  yield* Effect.forEach(replies, (r) => say(`  ${r.kind}, from the address written to: ${r.sameAddress}, its words: ${JSON.stringify(noAddress(r.words))}`));
  assert.deepEqual(replies.map((r) => r.kind), ["person"]);
});

const ended = Effect.fn("ended")(function* (pg: TestServer) {
  const port = yield* Connections, records = yield* Records;
  const rows = yield* Effect.promise(() => pg.sql(DATABASE, Effect.flatMap(SqlClient.SqlClient, (s) => s<Row>`select person, connection, outside, ref::text from outside_account order by link_until`)));
  const from = rows.findLast((r) => r.person === people[0])!, who = yield* records.connect(people[0]);
  const status = Effect.map(records.list(who, "connection"), (all) => all.find((c) => c.id === from.connection)?.value["status"]);
  const tried = yield* Effect.result(repliesTo(who, from.connection, "one"));
  yield* say(`a call after the access was taken away at Google: ${tried._tag === "Success" ? "it still worked" : `${rule(tried.failure)}: ${tried.failure.message}`}`);
  yield* say(`the connection is now ${yield* status}`);
  assert.equal(yield* status, "failing", "The connection is not failing yet. If the access was only just taken away, wait a little and run this step again.");
  assert.equal(rule(yield* Effect.flip(draftMail(who, from.connection, "after", { to: "nobody@example.com", subject: "Never", words: "Never" }))), "connection-missing");
  yield* say("nothing more leaves over it");
  yield* Effect.forEach(rows.filter((r) => r.outside !== null), (r) => Effect.flatMap(records.connect(r.person), (w) => port.end(w, r.connection)));
  yield* say(`both connections are ended, sign-ins left at Nango: ${yield* port.tidy(who)}`);
});

/** Run by `mails` in a program of its own, which is killed when Gmail's answer comes. */
const killed = Effect.fn("killed")(function* (pg: TestServer) {
  const { send } = yield* both(pg);
  next = { tool: "send-draft", ends: "killed" };
  yield* send("killed");
});

if (SELF === pathToFileURL(process.argv[1] ?? "").href) {
  const [, , step, folder] = process.argv, names = ["links", "mails", "by-hand", "ended", "killed"];
  if (!folder || !step || !names.includes(step) || process.env["NAIVE_OWNER_URL"] === undefined) { console.error(`say NAIVE_OWNER_URL, a step (${names.slice(0, 4).join(", ")}) and a private folder`); process.exit(2); }
  const pg = await startPostgres();
  const there = await pg.sql("postgres", Effect.flatMap(SqlClient.SqlClient, (s) => s`select from pg_database where datname = ${DATABASE}`));
  if (!there.length) {
    await pg.sql("postgres", Effect.flatMap(SqlClient.SqlClient, (s) => s`create database ${s(DATABASE)}`));
    await pg.sql(DATABASE, Effect.andThen(makeTables, found({ business: { id: "test-magnanimity", name: "Magnanimity" }, rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [], people: people.map((id) => ({ id, name: `Test person ${id}`, role: "founder", key: id })) })).pipe(Effect.provide(NodeFs)));
  }
  const live = ConnectionsLive.pipe(Layer.provideMerge(nangoOver.pipe(Layer.provide(line))), Layer.provideMerge(RecordsLive), Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", DATABASE)), maxConnections: 4 })), Layer.provideMerge(NodeFs), Layer.provideMerge(NodeProcessLive));
  const steps: Readonly<Record<string, Effect.Effect<void, unknown, Layer.Success<typeof live>>>> = { links: links(folder), mails: mails(pg), "by-hand": byHand(pg), ended: ended(pg), killed: killed(pg) };
  await Effect.runPromise(steps[step]!.pipe(Effect.provide(live)));
}
