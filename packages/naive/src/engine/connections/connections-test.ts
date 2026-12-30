// The connection port on a real Postgres, with a stand-in for Nango and Gmail over HTTP that keeps drafts and sent mail
// and can lose an answer. It proves what our side does. None of it proves what Gmail itself does.
// The business is a copy of Magnanimity, and every person and address in it is a test one.
//   node packages/naive/src/engine/connections/connections-test.ts
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { Cause, Effect, Exit, Fiber, Result, Schema, Tracer } from "effect";
import { connection as KIND, eventBetween, STATUSES } from "../kinds/connection.ts";
import { registryOf, Validator, type Json } from "../../records/validate.ts";
import { Records, type Session } from "../../store/postgres/records.ts";
import { draftMail, GMAIL, permitMail, seeMail, sendMail as sendTo } from "./gmail.ts";
import { type Has, HELLO, KEY, on, sendMail } from "./business-for-tests.ts";
import { GUEST, OWNER } from "./nango-for-tests.ts";
import { type ReadJob } from "./port.ts";
import * as SqlClient from "effect/sql/SqlClient";

/** A read that every state of a connection can be asked for. */
const READ: ReadJob<null, unknown> = { id: "mail-account", service: "google-mail", tool: "list-send-as-aliases", gives: () => ({}), output: Schema.Unknown };

on("a person asks for a link, signs in, and is connected, and the address is kept nowhere", async (m) => {
  const asked = await m.ok(m.port.askToSignIn(m.who, GMAIL));
  assert.equal(asked.status, "declared");
  assert.doesNotMatch(JSON.stringify(asked), /secret-link/);
  assert.deepEqual(await m.ok(m.port.signedIn(m.who, GMAIL, asked.connection)), { is: "waiting" });
  assert.equal(await m.status(asked.connection), "declared");
  assert.equal((await m.ok(m.port.askToSignIn(m.who, GMAIL))).connection, asked.connection, "asking twice is one connection");
  m.nango.signsIn();
  assert.deepEqual(await m.ok(m.port.signedIn(m.who, GMAIL, asked.connection)), { is: "connected", account: OWNER });
  assert.equal(await m.status(asked.connection), "connected");
  const told = JSON.stringify(m.nango.asked.map((a) => a.body));
  assert.doesNotMatch(told, new RegExp(`${m.b}|test-founder`), "the vendor is told neither the business nor the person");
  for (const t of ["outside_account", "version", "outside_call", "outside_permit"]) assert.doesNotMatch(JSON.stringify(await m.sql(`select * from ${t}`)), /example\.com|secret-link/, t);
});

on("the words of a Gmail connection are a valid connection record", async () => {
  const reg = registryOf(), file = "connection.schema.json";
  assert.deepEqual(await Promise.resolve(new Validator(reg).validate({ ...GMAIL.terms, id: "google-mail-1", status: "declared" } as Json, reg.get(file)!, file)), []);
});

on("a link that ran out says so, and a new one goes on with the same connection", async (m) => {
  m.nango.linkFor = -1;
  const { connection } = await m.ok(m.port.askToSignIn(m.who, GMAIL));
  assert.deepEqual(await m.ok(m.port.signedIn(m.who, GMAIL, connection)), { is: "expired" });
  assert.equal(await m.no(draftMail(m.who, connection, "x", HELLO)), "connection-missing");
  m.nango.linkFor = 1800;
  assert.equal(await m.connect(), connection);
});

on("only a person connects, permits and ends, and only the owner uses a mailbox", async (m) => {
  const ai = await m.as("test-founder-ai"), other = await m.as("test-cofounder");
  assert.equal(await m.no(m.port.askToSignIn(ai, GMAIL)), "person-only");
  const c = await m.connect(), seen = await m.ok(draftMail(ai, c, "invite/one", HELLO));
  assert.equal(await m.no(permitMail(ai, c, "invite/one", seen.covers)), "person-only");
  assert.equal(await m.no(m.port.end(ai, c)), "person-only");
  assert.equal(await m.no(sendMail(ai, c, "invite/one")), "needs-a-yes");
  assert.equal(await m.no(draftMail(other, c, "invite/two", HELLO)), "connection-missing");
  assert.equal(await m.no(permitMail(other, c, "invite/one", seen.covers)), "no-connection");
  assert.equal(await m.no(m.port.signedIn(other, GMAIL, c)), "no-connection");
  await m.ok(permitMail(m.who, c, "invite/one", seen.covers));
  await m.ok(sendMail(ai, c, "invite/one"));
  assert.equal(m.nango.sent.length, 1, "with the person's yes, their AI may carry it out");
  const theirs = await m.connect(other, "test-cofounder@example.com");
  assert.notEqual(theirs, c);
});

on("plain SQL as the app moves no status, writes no call and no yes", async (m) => {
  const c = await m.connect(), hit = (q: string) => m.run(Effect.flatMap(Records, (r) => r.as(m.who, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe(q)))));
  const { connection } = await m.ok(m.port.askToSignIn(await m.as("test-cofounder"), GMAIL));
  for (const q of [
    `insert into outside_call (business, key, n, connection, job, input, person, lands_by) values ('${m.b}', 'k', 1, '${c}', 'mail-send', 'x', 'test-founder', now())`,
    `update outside_account set person = 'test-cofounder'`, `insert into outside_permit (business, key, connection, job, covers, person) values ('${m.b}', 'k', '${c}', 'mail-send', 'x', 'test-founder')`,
    `select account_hash from outside_account`, `select outside from outside_account`, `select keyed('${OWNER}')`, `select move_connection('${connection}', 'connected')`,
  ]) { const r = await hit(q); assert.ok(Result.isFailure(r) && /permission denied/.test(inspect(r.failure, { depth: 9 })), q); }
  const now = (await m.ok(Effect.flatMap(Records, (r) => r.list(m.who, "connection")))).find((x) => x.id === connection)!;
  const write = (status: string) => m.no(Effect.flatMap(Records, (r) => r.change(m.who, { type: "connection", id: connection, base: now.n, value: { ...now.value, status }, reads: [] })));
  assert.equal(await write("connected"), "grants-reach");
  assert.equal(await m.status(connection), "declared");
});

on("nobody but its owner, in person, changes what a connection may do or what waits for a yes", async (m) => {
  const { connection: c } = await m.ok(m.port.askToSignIn(m.who, GMAIL));
  const loosen = async (w: Session) => { const now = (await m.ok(Effect.flatMap(Records, (r) => r.list(m.who, "connection")))).find((x) => x.id === c)!, actions = [{ id: "mail-send", kind: "create", approval: null, note: "no yes" }]; return m.no(Effect.flatMap(Records, (r) => r.change(w, { type: "connection", id: c, base: now.n, value: { ...now.value, actions }, reads: [] }))); };
  for (const who of ["test-founder-ai", "test-cofounder"]) assert.equal(await loosen(await m.as(who)), "grants-reach", who);
  m.nango.signsIn();
  await m.ok(m.port.signedIn(m.who, GMAIL, c));
  await m.ok(draftMail(m.who, c, "invite/one", HELLO));
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "needs-a-yes");
  assert.equal(m.nango.sent.length, 0);
});

on("a connection only written down waits for a person as every record does, and nothing is reached through it", async (m) => {
  const ai = await m.as("test-founder-ai"), id = "test-written-down";
  const write = (who: Session, base: number, status: string) => m.ok(Effect.flatMap(Records, (r) => r.change(who, { type: "connection", id, base, value: { ...GMAIL.terms, id, status }, reads: [] })));
  await write(m.who, 0, "declared");
  const did = await write(ai, 1, "connected");
  assert.ok("waits" in did, "an assistant's word that it is connected waits");
  assert.equal(await m.status(id), "declared");
  await write(m.who, 1, "connected");
  assert.equal(await m.status(id), "connected");
  assert.equal(await m.no(draftMail(m.who, id, "invite/one", HELLO)), "connection-missing");
  assert.deepEqual(m.nango.asked, []);
});

on("a connected mailbox whose sign-in Gmail refuses is failing once somebody asks for it", async (m) => {
  const c = await m.connect();
  m.nango.signedOut = true;
  assert.deepEqual(await m.ok(m.port.signedIn(m.who, GMAIL, c)), { is: "waiting" });
  assert.equal(await m.status(c), "failing");
});

on("a connected mailbox gets no new link, and one whose sign-in became another account's sends nothing more", async (m) => {
  const c = await m.ready(), links = m.nango.asked.length;
  assert.equal(await m.no(m.port.askToSignIn(m.who, GMAIL)), "connected-already");
  assert.equal(m.nango.asked.length, links, "nothing was asked of Nango");
  m.nango.signIns[0]!.address = "test-wrong-account@example.com";
  assert.equal(await m.no(m.port.signedIn(m.who, GMAIL, c)), "another-account");
  assert.equal(await m.status(c), "failing");
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "connection-missing");
  assert.equal(m.nango.sent.length, 0);
});

on("a new connection gets a name that no connection has, also when somebody wrote one down under the next name", async (m) => {
  const write = (id: string) => m.ok(Effect.flatMap(Records, (r) => r.change(m.who, { type: "connection", id, base: 0, value: { ...GMAIL.terms, id, status: "declared" }, reads: [] })));
  await write("google-mail-2");
  const first = await m.connect(), second = await m.connect(await m.as("test-cofounder"), "test-cofounder@example.com");
  assert.deepEqual([first, second], ["google-mail-1", "google-mail-3"]);
});

on("one mail: drafted, seen, allowed and sent once, however often it is asked for", async (m) => {
  const c = await m.connect(), seen = await m.ok(draftMail(m.who, c, "invite/one", HELLO));
  assert.deepEqual([seen.to, seen.subject, seen.words, seen.copies, seen.files], [GUEST, HELLO.subject, HELLO.words, null, 0]);
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "needs-a-yes");
  assert.equal(m.nango.sent.length, 0);
  await m.ok(permitMail(m.who, c, "invite/one", seen.covers));
  const first = await m.ok(sendMail(m.who, c, "invite/one"));
  await m.later("3 days");
  assert.deepEqual(await m.ok(sendMail(m.who, c, "invite/one")), first);
  assert.equal(m.nango.sent.length, 1);
  assert.equal(m.nango.calls("send-draft").length, 1);
  await m.ok(draftMail(m.who, c, "invite/two", HELLO));
  assert.equal(await m.no(draftMail(m.who, c, "invite/two", { ...HELLO, to: "test-other@example.com" })), "key-used", "one name is one mail");
});

on("a draft that was changed after the yes is not sent until there is a new yes", async (m) => {
  const c = await m.ready();
  m.nango.drafts[0]!.raw = m.nango.drafts[0]!.raw.split("\r\n\r\n")[0] + "\r\n\r\n" + Buffer.from("Changed by hand.").toString("base64");
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "changed-since");
  assert.equal(m.nango.sent.length, 0);
  const seen = await m.ok(seeMail(m.who, c, "invite/one"));
  assert.equal(seen.words, "Changed by hand.");
  await m.ok(permitMail(m.who, c, "invite/one", seen.covers));
  await m.ok(sendMail(m.who, c, "invite/one"));
  assert.equal(m.nango.sent.length, 1);
});

on("a mail that was sent and whose answer was lost is unclear, then found, and never sent again", async (m) => {
  const c = await m.ready();
  m.nango.next = "lost-after";
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "Unclear");
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "Unclear", "it is not looked for while it may still land");
  assert.equal(m.nango.calls("get-thread").length, 0);
  await m.later("2 days");
  assert.deepEqual(await m.ok(sendMail(m.who, c, "invite/one")), { mail: m.nango.sent[0]!.id, thread: m.nango.sent[0]!.threadId });
  assert.equal(m.nango.sent.length, 1);
  assert.equal(m.nango.calls("send-draft").length, 1);
  assert.equal(await m.state("invite/one/send"), "done");
});

on("a mail that never left is found missing, and then sent once under a key of its own", async (m) => {
  const c = await m.ready();
  m.nango.next = "lost-before";
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "Unclear");
  await m.later("4 minutes");
  await m.ok(sendMail(m.who, c, "invite/one"));
  assert.equal(m.nango.sent.length, 1);
  assert.equal(await m.state("invite/one/send"), "failed done");
  const keys = m.nango.calls("send-draft").map((a) => a.headers["nango-dedup-key"]);
  assert.equal(new Set(keys).size, 2);
});

on("a process that dies in the middle of a call leaves a record, and the next one looks before it does anything", async (m) => {
  const c = await m.ready();
  m.nango.next = "hangs";
  const dying = m.app.runFork(sendMail(m.who, c, "invite/one"));
  while (!m.nango.calls("send-draft").length) await new Promise((r) => setTimeout(r, 20));
  await Effect.runPromise(Fiber.interrupt(dying));
  assert.equal(await m.state("invite/one/send"), "calling");
  await m.later("4 minutes");
  await m.ok(sendMail(m.who, c, "invite/one"));
  assert.equal(m.nango.calls("get-thread").length, 1);
  assert.equal(m.nango.sent.length, 1);
});

on("eight steps send the same mail at once, and one mail leaves", async (m) => {
  const c = await m.ready();
  m.nango.slow = 60;
  const all = await m.ok(Effect.all(Array.from({ length: 8 }, () => sendMail(m.who, c, "invite/one")), { concurrency: "unbounded" }));
  assert.equal(new Set(all.map((a) => a.mail)).size, 1);
  assert.equal(m.nango.sent.length, 1);
  assert.equal(m.nango.calls("send-draft").length, 1);
});

on("a draft whose answer was lost is found by its own mark, and is one draft", async (m) => {
  const c = await m.connect();
  await m.ok(draftMail(m.who, c, "invite/other", HELLO));
  await m.ok(draftMail(m.who, c, "invite/of-their-own", { ...HELLO, subject: "Something else" }));
  m.nango.next = "lost-after";
  assert.equal(await m.no(draftMail(m.who, c, "invite/one", HELLO)), "Unclear");
  await m.later("4 minutes");
  assert.equal((await m.ok(draftMail(m.who, c, "invite/one", HELLO))).to, GUEST);
  assert.equal(m.nango.drafts.length, 3);
  assert.equal(m.nango.calls("get-message").length, 2, "a draft with another subject is not opened");
  assert.equal((await m.sql<{ d: string }>(`select outcome->>'draft' as d from outside_call where key = 'invite/one/draft'`))[0]!.d, m.nango.drafts[2]!.id);
});

on("a lost draft that is not among the newest hundred is for a person to look for, and no second one is made", async (m) => {
  const c = await m.connect();
  m.nango.next = "lost-before"; m.nango.moreDrafts = true;
  await m.no(draftMail(m.who, c, "invite/one", HELLO));
  await m.later("4 minutes");
  assert.equal(await m.no(draftMail(m.who, c, "invite/one", HELLO)), "a person looks");
  assert.equal(m.nango.calls("create-draft").length, 1);
});

on("a lost draft that the person changed has no mark any more, so a person looks and no second one is made", async (m) => {
  const c = await m.connect();
  m.nango.next = "lost-after";
  await m.no(draftMail(m.who, c, "invite/one", HELLO));
  m.nango.drafts[0]!.raw = m.nango.drafts[0]!.raw.replace(/^X-Draft-Mark: .*\r\n/m, "");
  await m.later("4 minutes");
  assert.equal(await m.no(draftMail(m.who, c, "invite/one", HELLO)), "a person looks");
  assert.equal(m.nango.drafts.length, 1);
});

on("a lost draft whose subject the person changed is not found, and the second one leaves only with a yes of its own", async (m) => {
  const c = await m.connect();
  m.nango.next = "lost-after";
  await m.no(draftMail(m.who, c, "invite/one", HELLO));
  m.nango.drafts[0]!.raw = m.nango.drafts[0]!.raw.replace(/^Subject: .*(\r\n .*)*/m, "Subject: Changed by hand");
  await m.later("4 minutes");
  assert.equal((await m.ok(draftMail(m.who, c, "invite/one", HELLO))).subject, HELLO.subject);
  assert.equal(m.nango.drafts.length, 2);
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "needs-a-yes");
  assert.equal(m.nango.sent.length, 0);
});

on("Gmail's own no to a change is a no, too many is not taken, and its own fault is unclear", async (m) => {
  const c = await m.ready();
  for (const [next, is, state] of [[[403, "rateLimitExceeded"], "NotTaken", "failed"], [[429, "x"], "NotTaken", "failed"], [[503, "backendError"], "Unclear", "unclear"], [[400, "invalidArgument"], "TurnedDown", "failed"]] as const) {
    m.nango.next = [...next];
    assert.equal(await m.no(sendMail(m.who, c, "invite/one")), is, String(next));
    assert.equal((await m.state("invite/one/send")).split(" ").at(-1), state, String(next));
    await m.later("4 minutes");
  }
  assert.equal(await m.status(c), "connected");
  assert.equal(m.nango.sent.length, 0);
});

on("when Gmail cannot say whether a mail left, a person looks, and what they saw stands", async (m) => {
  const c = await m.ready();
  m.nango.next = "lost-after";
  await m.no(sendMail(m.who, c, "invite/one"));
  const [{ call }] = await m.sql<{ call: string }>(`select call from outside_call where key = 'invite/one/send'`) as [{ call: string }];
  assert.equal(await m.no(m.port.looked(m.who, call, true)), "too-early");
  await m.later("4 minutes");
  m.nango.sent = [];
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "a person looks");
  assert.equal(await m.no(m.port.looked(await m.as("test-founder-ai"), call, true)), "person-only");
  await m.ok(m.port.looked(m.who, call, true));
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "made-unnamed");
  assert.equal(m.nango.calls("send-draft").length, 1);
});

for (const how of ["Nango cannot renew it", "Gmail itself refuses it"]) on(`a sign-in that is refused stops the mail and is asked for again: ${how}`, async (m) => {
  const c = await m.ready();
  if (how.startsWith("Nango")) m.nango.signIns[0]!.works = false; else m.nango.signedOut = true;
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "SignInRefused");
  assert.equal(await m.status(c), "failing");
  const why = async () => (await m.sql<{ failed_why: string | null }>("select failed_why from outside_account"))[0]!.failed_why;
  assert.match((await why())!, /does not take this sign-in any more/);
  assert.doesNotMatch((await why())!, /@/);
  const before = m.nango.asked.length;
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "connection-missing");
  assert.equal(m.nango.asked.length, before, "nothing leaves while it is failing");
  const again = await m.ok(m.port.askToSignIn(m.who, GMAIL));
  assert.equal(again.connection, c);
  assert.equal((m.nango.asked.at(-1)!.body as { connection_id: string }).connection_id, m.nango.signIns[0]!.id);
  assert.deepEqual(await m.ok(m.port.signedIn(m.who, GMAIL, c)), { is: "waiting" }, "asked before the person signed in again");
  assert.equal(await m.status(c), "failing");
  m.nango.signsIn("test-wrong-account@example.com");
  assert.equal(await m.no(m.port.signedIn(m.who, GMAIL, c)), "another-account");
  assert.equal(await m.status(c), "failing");
  m.nango.signsIn();
  assert.equal((await m.ok(m.port.signedIn(m.who, GMAIL, c))).is, "connected");
  assert.equal(await why(), null, "signing in again clears the reason");
  await m.ok(sendMail(m.who, c, "invite/one"));
  assert.equal(m.nango.sent.length, 1);
});

on("a mail that is turned down gives the reason and is not tried again, and too many calls may be", async (m) => {
  const c = await m.ready();
  m.nango.next = 429;
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "NotTaken");
  m.nango.next = 400;
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "TurnedDown");
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "TurnedDown");
  assert.equal(m.nango.calls("send-draft").length, 2);
  assert.equal(await m.state("invite/one/send"), "failed failed");
});

on("the tables move a connection exactly as its statechart does", async (m) => {
  const word = async (c: string) => (await m.status(c)) as typeof STATUSES[number], seen = new Set<string>();
  const acts: Readonly<Record<string, (_c: string) => Effect.Effect<unknown, unknown, Has>>> = {
    "signs in": (c) => { m.nango.signsIn(); return m.port.signedIn(m.who, GMAIL, c); },
    "is refused": (c) => Effect.suspend(() => { m.nango.signedOut = true; return Effect.ensuring(m.port.read(m.who, c, READ, null), Effect.sync(() => { m.nango.signedOut = false; })); }),
    "ends": (c) => m.port.end(m.who, c),
  };
  /** Brings a new connection to one status. */
  const at = async (status: typeof STATUSES[number]) => {
    const { connection: c } = await m.ok(m.port.askToSignIn(m.who, GMAIL));
    if (status === "declared") return c;
    m.nango.signsIn(); await m.ok(m.port.signedIn(m.who, GMAIL, c));
    if (status === "failing") await m.run(acts["is refused"]!(c));
    if (status === "revoked") await m.ok(m.port.end(m.who, c));
    return c;
  };
  for (const from of STATUSES) for (const [act, does] of Object.entries(acts)) {
    const c = await at(from);
    assert.equal(await word(c), from);
    await m.run(does(c));
    const to = await word(c), event = from === to ? null : eventBetween(from, to);
    if (from !== to) { assert.ok(event, `${act}: ${from} to ${to} is no move of the statechart`); seen.add(`${from} ${event} ${to}`); }
    if (to !== "revoked" && to !== "declared") await m.ok(m.port.end(m.who, c));
  }
  const drawn = KIND.moves.filter((x) => x.on !== "declare").flatMap((x) => [x.from].flat().map((f) => `${f} ${x.on} ${x.to}`));
  assert.deepEqual([...seen].sort(), drawn.sort());
});

on("a connection that was never signed in cannot be ended, and its link still works", async (m) => {
  const { connection: c } = await m.ok(m.port.askToSignIn(m.who, GMAIL));
  assert.equal(await m.no(m.port.end(m.who, c)), "not-connected");
  assert.equal(await m.status(c), "declared");
  assert.equal(m.nango.asked.filter((a) => a.method === "DELETE").length, 0);
  m.nango.signsIn();
  assert.equal((await m.ok(m.port.signedIn(m.who, GMAIL, c))).is, "connected");
});

for (const wait of [0, 15, 40, 90]) on(`a connection ended ${wait} ms into a send: one mail or none, and the record says which`, async (m) => {
  const c = await m.ready();
  m.nango.slow = 30;
  const [sent] = await m.ok(Effect.all([Effect.result(sendMail(m.who, c, "invite/one")), Effect.andThen(Effect.sleep(wait), m.port.end(m.who, c))], { concurrency: "unbounded" }));
  assert.equal(await m.status(c), "revoked");
  assert.equal(m.nango.signIns.length, 0);
  assert.equal(m.nango.sent.length, Result.isSuccess(sent) ? 1 : 0);
  assert.ok(["", "done", "failed"].includes(await m.state("invite/one/send")));
  const left = m.nango.asked.length;
  await m.run(sendMail(m.who, c, "invite/one"));
  assert.equal(m.nango.asked.length, left, "nothing leaves over it afterwards");
});

on("an ended connection is never reached again, is deleted at Nango, also later, and a new one is a new record", async (m) => {
  const c = await m.ready();
  m.nango.down = true;
  await m.ok(m.port.end(m.who, c));
  assert.equal(await m.status(c), "revoked");
  assert.equal(m.nango.signIns.length, 1);
  m.nango.down = false;
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "connection-missing");
  assert.equal(await m.ok(m.port.tidy(m.who)), 0);
  assert.equal(m.nango.signIns.length, 0);
  assert.equal(await m.no(m.port.signedIn(m.who, GMAIL, c)), "connection-ended");
  const next = await m.connect();
  assert.notEqual(next, c);
  m.nango.signIns = [];
  await m.ok(m.port.end(m.who, next));
  assert.equal(await m.ok(m.port.tidy(m.who)), 0, "one that was deleted at Nango already is gone");
});

on("a connection whose record was taken back reaches nothing, is not written back, and is deleted at Nango when it is ended", async (m) => {
  const c = await m.ready(), now = (await m.ok(Effect.flatMap(Records, (r) => r.list(m.who, "connection")))).find((x) => x.id === c)!;
  await m.ok(Effect.flatMap(Records, (r) => r.as(m.who, Effect.flatMap(SqlClient.SqlClient, (s) => s`select take_back('connection', ${c}, ${now.n}, 'a test')`))));
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "connection-missing");
  for (const [status, rule] of [["connected", "no-step"], ["declared", "grants-reach"]] as const) assert.equal(await m.no(Effect.flatMap(Records, (r) => r.change(m.who, { type: "connection", id: c, base: now.n, value: { ...now.value, status }, reads: [] }))), rule);
  assert.equal(m.nango.signIns.length, 1);
  await m.ok(m.port.end(m.who, c));
  assert.equal(m.nango.signIns.length, 0);
});

on("a sign-in refused while its record is taken back is still a no, and the call ends as failed", async (m) => {
  const c = await m.ready(), now = (await m.ok(Effect.flatMap(Records, (r) => r.list(m.who, "connection")))).find((x) => x.id === c)!;
  m.nango.slow = 800;
  const sends = m.no(sendMail(m.who, c, "invite/one"));
  for (let i = 0; i < 1000 && !(await m.state("invite/one/send")); i++) await new Promise((r) => setTimeout(r, 5));
  m.nango.signedOut = true;
  await m.ok(Effect.flatMap(Records, (r) => r.as(m.who, Effect.flatMap(SqlClient.SqlClient, (s) => s`select take_back('connection', ${c}, ${now.n}, 'a test')`))));
  assert.equal(await m.state("invite/one/send"), "calling", "the answer comes after the record was taken back");
  assert.equal(await sends, "SignInRefused");
  assert.equal(await m.state("invite/one/send"), "failed");
});

on("a mail left unclear on a connection that was ended waits for a person to look", async (m) => {
  const c = await m.ready();
  m.nango.next = "lost-after";
  await m.no(sendMail(m.who, c, "invite/one"));
  await m.ok(m.port.end(m.who, c));
  await m.later("4 minutes");
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "a person looks");
});

for (const how of ["ended while Nango was down", "failing"]) on(`a mail left unclear on a connection that is ${how} is not looked for in that mailbox`, async (m) => {
  const c = await m.ready();
  m.nango.next = "lost-after";
  await m.no(sendMail(m.who, c, "invite/one"));
  if (how === "failing") await m.no(Effect.suspend(() => { m.nango.signIns[0]!.address = "test-wrong-account@example.com"; return m.port.signedIn(m.who, GMAIL, c); }));
  else { m.nango.down = true; await m.run(m.port.end(m.who, c)); m.nango.down = false; }
  await m.later("4 minutes");
  const asked = m.nango.asked.length;
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "a person looks");
  assert.equal(m.nango.asked.length, asked, "nothing was asked of Nango");
});

on("one span says how each call ended, and none holds a word, an address or a key", async (m) => {
  const c = await m.ready();
  m.nango.next = 400;
  await m.no(sendMail(m.who, c, "invite/one"));
  const last = m.spans.findLast((x) => x.attributes.get("connection.job") === "mail-send")!;
  assert.equal(last.attributes.get("connection.ended"), "TurnedDown");
  for (const t of ["outside_account", "version", "outside_call", "outside_permit"]) assert.doesNotMatch(JSON.stringify(await m.sql(`select * from ${t}`)), new RegExp(`example\\.com|${KEY}|secret-link|three questions`), t);
  assert.ok(m.spans.some((x) => x.name === "naive.nango" && x.attributes.get("nango.call") === "inv-1"));
  // What a tracer sends out of a span: its name, its attributes, its events, and why it failed.
  const why = (x: Tracer.Span) => x.status._tag === "Ended" && Exit.isFailure(x.status.exit) ? Cause.pretty(x.status.exit.cause) : "";
  const all = JSON.stringify(m.spans.map((x) => [x.name, [...x.attributes], (x as Tracer.NativeSpan).events, why(x)]), (_k, v: unknown) => typeof v === "bigint" ? String(v) : v);
  assert.doesNotMatch(all, new RegExp(`example\\.com|${KEY}|secret-link|three questions|sign-in-1`));
});

on("an address with more in it than one mailbox, or a subject of two lines, never becomes a draft", async (m) => {
  const c = await m.connect();
  for (const to of [`${GUEST}, test-b@example.com`, `${GUEST}\r\nBcc: test-b@example.com`, "nobody"]) assert.equal(await m.no(draftMail(m.who, c, "x", { ...HELLO, to })), "one-address");
  assert.equal(await m.no(draftMail(m.who, c, "x", { ...HELLO, subject: "a\r\nBcc: test-b@example.com" })), "one-line");
  assert.equal(m.nango.calls("create-draft").length, 0);
});

on("a draft whose address was changed in Gmail is not sent, whatever the person says yes to", async (m) => {
  const c = await m.ready(), draft = m.nango.drafts[0]!, was = draft.raw, yes = async () => m.ok(permitMail(m.who, c, "invite/one", (await m.ok(seeMail(m.who, c, "invite/one"))).covers));
  for (const to of ["test-stranger@example.com", `${GUEST}, test-stranger@example.com`, `"${GUEST}" <test-stranger@example.com>`, `${GUEST}\r\nCc: test-stranger@example.com`]) {
    draft.raw = was.replace(`To: ${GUEST}`, `To: ${to}`);
    await yes();
    assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "another-address", to);
  }
  draft.raw = was;
  await yes();
  assert.equal(await m.no(sendMail(m.who, c, "invite/one", "test-new-address@example.com")), "another-address", "the business has a newer address");
  assert.equal(m.nango.sent.length, 0);
  draft.raw = was.replace(`To: ${GUEST}`, `To: "Guest, Test" <${GUEST.toUpperCase()}>`);
  await yes();
  await m.ok(sendMail(m.who, c, "invite/one"));
  const gone = sendTo(m.who, c, "invite/one", Effect.die("the address was asked for after the mail left"));
  assert.equal((await m.ok(gone)).mail, m.nango.sent[0]!.id);
});
