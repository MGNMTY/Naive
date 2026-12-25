// The connection port on a real Postgres, with a stand-in for Nango and Gmail over HTTP that keeps drafts and sent mail
// and can lose an answer. It proves what our side does. What Gmail itself does is proved by a run on real test accounts.
// The business is a copy of Magnanimity, and every person and address in it is a test one.
//   node packages/naive/src/engine/connections/connections-test.ts
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { PgClient } from "@effect/sql-pg";
import { Cause, ConfigProvider, Effect, Exit, Fiber, Layer, ManagedRuntime, Redacted, Result, Tracer } from "effect";
import * as Base64Url from "effect/encoding/Base64Url";
import { HttpClient, HttpClientResponse } from "effect/http";
import { NodeFs } from "../../core/effect/fs.ts";
import { registryOf, Validator, type Json } from "../../records/validate.ts";
import { Records, RecordsLive, type Session } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { startPostgres } from "../../store/postgres/test-server.ts";
import { draftMail, GMAIL, type Mail, permitMail, seeMail, sendMail } from "./gmail.ts";
import { nangoOver } from "./nango.ts";
import { Connections, ConnectionsLive } from "./port.ts";
import * as SqlClient from "effect/sql/SqlClient";

const KEY = "test-only-nango-key", OWNER = "test-founder@example.com", GUEST = "test-guest@example.com";
const HELLO: Mail = { to: GUEST, subject: "A test – invitation", words: "Hello test guest,\nmay I ask you three questions?" };

type Draft = { id: string; threadId: string; raw: string };
/** Nango and one Gmail behind it. `next` is what happens to the next change: it is lost after or before it was made, or answered with a status. */
const standIn = () => {
  const s = {
    signIns: [] as { id: string; ref: string; address: string; works: boolean }[], drafts: [] as Draft[], sent: [] as { id: string; threadId: string; raw: string }[],
    asked: [] as { method: string; path: string; headers: Readonly<Record<string, string | undefined>>; body: unknown }[], linkFor: 1800, down: false, signedOut: false,
    next: null as null | "lost-after" | "lost-before" | "hangs" | number, slow: 0, n: 0,
  };
  const header = (raw: string, name: string) => new RegExp(`^${name}: (.*)$`, "mi").exec(raw)?.[1] ?? "";
  const payload = (raw: string) => {
    const words = Buffer.from(raw.split("\r\n\r\n")[1] ?? "", "base64"), subject = [...raw.matchAll(/=\?UTF-8\?B\?(.*?)\?=/g)].map((m) => Buffer.from(m[1]!, "base64").toString()).join("");
    return { mimeType: "text/plain", filename: "", headers: [{ name: "To", value: header(raw, "To") }, ...(header(raw, "Cc") ? [{ name: "Cc", value: header(raw, "Cc") }] : []), { name: "Subject", value: subject }], body: { size: words.length, data: Base64Url.encode(new Uint8Array(words)) } };
  };
  const tool = (name: string, input: Record<string, unknown>, who: string): [number, unknown] => {
    const id = () => `t${++s.n}`;
    if (name === "list-send-as-aliases") return [200, { sendAsAliases: [{ sendAsEmail: "other-name@example.com", isPrimary: false }, { sendAsEmail: who, isPrimary: true }] }];
    if (name === "create-draft") { const d = { id: id(), threadId: id(), raw: Buffer.from(String(input["raw"]), "base64url").toString() }; s.drafts.push(d); return [200, { id: d.id, messageId: "m", threadId: d.threadId }]; }
    if (name === "list-drafts") { const q = /rfc822msgid:(.*)/.exec(String(input["q"] ?? ""))?.[1]; return [200, { drafts: s.drafts.filter((d) => !q || d.raw.includes(`<${q}>`)).map((d) => ({ id: d.id, message: { id: "m", threadId: d.threadId } })) }]; }
    if (name === "list-messages") return [200, { messages: s.sent.map(({ id: i, threadId }) => ({ id: i, threadId })) }];
    const d = s.drafts.find((x) => x.id === input["id"]);
    if (!d) return [500, { error: { code: "function_runtime_error", payload: { status: 404 } } }];
    if (name === "get-draft") return [200, { id: d.id, message: { id: "m", threadId: d.threadId, payload: payload(d.raw) } }];
    s.drafts = s.drafts.filter((x) => x !== d);
    const m = { ...d, id: id() }; s.sent.push(m);
    return [200, { id: m.id, threadId: m.threadId, labelIds: ["SENT"] }];
  };
  const answer = (method: string, url: URL, body: Record<string, unknown>): [number, unknown] | "lost" | "hangs" => {
    if (s.down) return "lost";
    if (url.pathname.startsWith("/connect/sessions")) return [201, { data: { token: "secret-link", connect_link: "https://connect.nango.dev/?session_token=secret-link", expires_at: new Date(Date.now() + s.linkFor * 1000).toISOString() } }];
    if (method === "GET") { const ref = url.searchParams.get("tags[connection]"); return [200, { connections: s.signIns.filter((c) => c.ref === ref).map((c) => ({ connection_id: c.id, provider_config_key: "google-mail", errors: c.works ? [] : [{ type: "auth", log_id: "l" }] })) }]; }
    const [, , id, , name] = url.pathname.split("/"), c = s.signIns.find((x) => x.id === id);
    if (!c && method === "DELETE") return [400, { error: { code: "unknown_connection" } }];
    if (!c) return [404, { error: { code: "connection_not_found" } }];
    if (method === "DELETE") { s.signIns = s.signIns.filter((x) => x !== c); return [200, { success: true }]; }
    if (!c.works) return [424, { error: { code: "invalid_credentials", message: `no more for ${c.address}` } }];
    if (s.signedOut) return [500, { error: { code: "function_runtime_error", payload: { error: { code: 401, message: "Invalid Credentials" } } } }];
    const change = name === "create-draft" || name === "send-draft", next = change ? s.next : null;
    if (change) s.next = null;
    if (next === "lost-before") return "lost";
    if (next === "hangs") return "hangs";
    if (typeof next === "number") return [next, { error: { code: "no", message: `not to ${GUEST}` } }];
    const did = tool(name!, body["input"] as Record<string, unknown>, c.address);
    return next === "lost-after" ? "lost" : did;
  };
  const client = HttpClient.make((request, url) => Effect.gen(function* () {
    const body = request.body._tag === "Uint8Array" ? JSON.parse(new TextDecoder().decode(request.body.body)) as Record<string, unknown> : {};
    s.asked.push({ method: request.method, path: url.pathname, headers: { ...request.headers }, body });
    if (s.slow) yield* Effect.sleep(s.slow);
    const a = answer(request.method, url, body);
    if (a === "hangs") return yield* Effect.never;
    return a === "lost" ? HttpClientResponse.fromWeb(request, new Response(new ReadableStream({ start: (c) => { c.error(new Error("the line was cut")); } }))) : HttpClientResponse.fromWeb(request, new Response(JSON.stringify(a[1]), { status: a[0], headers: { "x-nango-invocation-id": "inv-1", ...(a[0] === 429 ? { "retry-after": "7" } : {}) } }));
  }));
  /** The person signs in on Nango's page, for the newest link they were given. */
  const signsIn = (address = OWNER) => {
    const last = s.asked.findLast((a) => a.path.startsWith("/connect/sessions"))!.body as { tags: { connection: string }; connection_id?: string };
    if (last.connection_id) { const c = s.signIns.find((x) => x.id === last.connection_id)!; c.works = true; c.address = address; s.signedOut = false; } else s.signIns.push({ id: `sign-in-${++s.n}`, ref: last.tags.connection, address, works: true });
  };
  return Object.assign(s, { client, signsIn, calls: (name: string) => s.asked.filter((a) => a.path.endsWith(`/${name}/calls`)) });
};

const pg = await startPostgres();
after(() => { pg.stop(); });
let made = 0;
type Has = Layer.Success<typeof ConnectionsLive> | Layer.Success<typeof RecordsLive> | SqlClient.SqlClient;
/** A fresh Magnanimity with a founder, a co-founder, and each one's AI. */
const business = async () => {
  const database = await pg.database(), b = `test-magnanimity-${++made}`, nango = standIn(), spans: Tracer.Span[] = [];
  await pg.sql(database, Effect.andThen(makeTables, found({
    business: { id: b, name: "Magnanimity" }, rights: { founder: { "*": ["read", "write", "approve"] }, helper: { "*": ["read", "write"] } }, gated: [],
    people: [["test-founder", "founder"], ["test-cofounder", "founder"], ["test-helper", "helper"]].map(([id, role]) => ({ id: id!, name: `Test person ${id}`, role: role!, key: `${b}-${id}`, aiKey: `${b}-${id}-ai` })),
  })).pipe(Effect.provide(NodeFs)));
  const live = ConnectionsLive.pipe(Layer.provide(nangoOver.pipe(Layer.provide(Layer.succeed(HttpClient.HttpClient, nango.client)))), Layer.provideMerge(RecordsLive), Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", database)), maxConnections: 8 })), Layer.provideMerge(ConfigProvider.layer(ConfigProvider.fromEnv({ env: { NANGO_API_KEY: KEY } }))));
  const app = ManagedRuntime.make(live);
  const tracer = Tracer.make({ span: (o) => { const x = new Tracer.NativeSpan(o); spans.push(x); return x; } });
  const run = <A, E>(work: Effect.Effect<A, E, Has>) => app.runPromise(Effect.result(work).pipe(Effect.withTracer(tracer)));
  const ok = async <A, E>(work: Effect.Effect<A, E, Has>): Promise<A> => { const r = await run(work); if (Result.isFailure(r)) throw new Error(`failed: ${JSON.stringify(r.failure)} ${String((r.failure as Error).message)}`); return r.success; };
  /** The refusal's rule, or the kind of the error. */
  const no = async <A, E>(work: Effect.Effect<A, E, Has>): Promise<string> => { const r = await run(work); assert.ok(Result.isFailure(r), "expected a no"); const e = r.failure as { _tag: string; rule?: string; person?: boolean }; return e.rule ?? (e._tag === "Unclear" && e.person ? "a person looks" : e._tag); };
  const as = (key: string) => ok(Effect.flatMap(Records, (r) => r.connect(`${b}-${key}`)));
  const who = await as("test-founder"), port = await ok(Connections);
  const sql = <A = Record<string, unknown>>(q: string) => pg.sql(database, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A & object>(q)));
  const connect = async (w: Session = who, address = OWNER) => { const { connection } = await ok(port.askToSignIn(w, GMAIL)); nango.signsIn(address); assert.equal((await ok(port.signedIn(w, GMAIL, connection))).is, "connected"); return connection; };
  /** Time passes, so a call that left can no longer land. */
  const later = (by: string) => sql(`update call set at = at - interval '${by}', lands_by = lands_by - interval '${by}'`);
  const status = async (c: string) => (await ok(Effect.flatMap(Records, (r) => r.list(who, "connection")))).find((x) => x.id === c)?.value["status"];
  const state = async (key: string) => (await sql<{ state: string }>(`select state from call where key = '${key}' order by n`)).map((r) => r.state).join(" ");
  const ready = async (name = "invite/one") => { const c = await connect(), seen = await ok(draftMail(who, c, name, HELLO)); await ok(permitMail(who, c, name, seen.covers)); return c; };
  return { b, database, nango, spans, app, run, ok, no, as, who, port, sql, connect, later, status, state, ready };
};
type Business = Awaited<ReturnType<typeof business>>;
const on = (name: string, body: (_b: Business) => Promise<void>) => test(name, async () => { const b = await business(); try { await body(b); } finally { await b.app.dispose(); } });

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
  for (const t of ["account", "version", "call", "permit"]) assert.doesNotMatch(JSON.stringify(await m.sql(`select * from ${t}`)), /example\.com|secret-link/, t);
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
    `insert into call (business, key, n, connection, job, input, person, lands_by) values ('${m.b}', 'k', 1, '${c}', 'mail-send', 'x', 'test-founder', now())`,
    `update account set person = 'test-cofounder'`, `insert into permit (business, key, connection, job, covers, person) values ('${m.b}', 'k', '${c}', 'mail-send', 'x', 'test-founder')`,
    `select account_hash from account`, `select outside from account`, `select keyed('${OWNER}')`, `select move_connection('${connection}', 'connected', null)`,
  ]) assert.ok(Result.isFailure(await hit(q)), q);
  const now = (await m.ok(Effect.flatMap(Records, (r) => r.list(m.who, "connection")))).find((x) => x.id === connection)!;
  const write = (status: string) => m.no(Effect.flatMap(Records, (r) => r.change(m.who, { type: "connection", id: connection, base: now.n, value: { ...now.value, status }, reads: [] })));
  assert.equal(await write("connected"), "grants-reach");
  assert.equal(await m.status(connection), "declared");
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
  m.nango.drafts[0]!.raw = m.nango.drafts[0]!.raw.replace("Subject:", "Cc: test-stranger@example.com\r\nSubject:");
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "changed-since");
  assert.equal(m.nango.sent.length, 0);
  const seen = await m.ok(seeMail(m.who, c, "invite/one"));
  assert.equal(seen.copies, "test-stranger@example.com");
  await m.ok(permitMail(m.who, c, "invite/one", seen.covers));
  await m.ok(sendMail(m.who, c, "invite/one"));
  assert.equal(m.nango.sent.length, 1);
});

on("a mail that was sent and whose answer was lost is unclear, then found, and never sent again", async (m) => {
  const c = await m.ready();
  m.nango.next = "lost-after";
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "Unclear");
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "Unclear", "it is not looked for while it may still land");
  assert.equal(m.nango.calls("list-messages").length, 0);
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
  assert.equal(m.nango.calls("list-messages").length, 1);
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
  m.nango.next = "lost-after";
  assert.equal(await m.no(draftMail(m.who, c, "invite/one", HELLO)), "Unclear");
  await m.later("4 minutes");
  assert.equal((await m.ok(draftMail(m.who, c, "invite/one", HELLO))).to, GUEST);
  assert.equal(m.nango.drafts.length, 1);
});

on("when Gmail cannot say whether a mail left, a person looks, and what they saw stands", async (m) => {
  const c = await m.ready();
  m.nango.next = "lost-after";
  await m.no(sendMail(m.who, c, "invite/one"));
  const [{ call }] = await m.sql<{ call: string }>(`select call from call where key = 'invite/one/send'`) as [{ call: string }];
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
  const before = m.nango.asked.length;
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "connection-missing");
  assert.equal(m.nango.asked.length, before, "nothing leaves while it is failing");
  const again = await m.ok(m.port.askToSignIn(m.who, GMAIL));
  assert.equal(again.connection, c);
  assert.equal((m.nango.asked.at(-1)!.body as { connection_id: string }).connection_id, m.nango.signIns[0]!.id);
  m.nango.signsIn("test-wrong-account@example.com");
  assert.equal(await m.no(m.port.signedIn(m.who, GMAIL, c)), "another-account");
  assert.equal(await m.status(c), "failing");
  m.nango.signsIn();
  assert.equal((await m.ok(m.port.signedIn(m.who, GMAIL, c))).is, "connected");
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

on("a mail left unclear on a connection that was ended waits for a person to look", async (m) => {
  const c = await m.ready();
  m.nango.next = "lost-after";
  await m.no(sendMail(m.who, c, "invite/one"));
  await m.ok(m.port.end(m.who, c));
  await m.later("4 minutes");
  assert.equal(await m.no(sendMail(m.who, c, "invite/one")), "a person looks");
});

on("one span says how each call ended, and none holds a word, an address or a key", async (m) => {
  const c = await m.ready();
  m.nango.next = 400;
  await m.no(sendMail(m.who, c, "invite/one"));
  const last = m.spans.findLast((x) => x.attributes.get("connection.job") === "mail-send")!;
  assert.equal(last.attributes.get("connection.ended"), "TurnedDown");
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
