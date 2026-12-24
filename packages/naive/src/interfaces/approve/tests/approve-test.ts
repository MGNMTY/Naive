// Attacks on approving, against a real Postgres, the real server and real signatures.
//   NAIVE_OWNER_URL=<a Postgres on this machine that may make databases> node packages/naive/src/interfaces/approve/tests/approve-test.ts
// Magnanimity is the organization, and every person and record here is a test (../local/world.ts).
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { type RecordsShape, Records, RecordsLive, type Read, type Value } from "../../../store/postgres/records.ts";
import type { View, Waiting } from "../change.ts";
import { listText, viewText } from "../cli.ts";
import { aiKeyOf, BUSINESS, keyOf, makeWorld, WorldServer } from "../local/world.ts";
import { softPasskey, type Twist } from "./soft-passkey.ts";
import { challengeOf, type Options, type Statement } from "../question.ts";

const admin = process.env["NAIVE_OWNER_URL"];
if (!admin) { console.error("set NAIVE_OWNER_URL: this test needs a Postgres on this machine that may make databases"); process.exit(2); }
const w = await Effect.runPromise(makeWorld(admin, "naive_approve_test", 4341));
const server = ManagedRuntime.make(WorldServer(w));
await server.runPromise(Effect.void);
const database = (url: Redacted.Redacted<string>) => { const rt = ManagedRuntime.make(PgClient.layer({ url })); return { rt, run: <A>(f: (_s: SqlClient.SqlClient) => Effect.Effect<A, unknown, SqlClient.SqlClient>) => rt.runPromise(Effect.flatMap(SqlClient.SqlClient, f)) }; };
const owner = database(w.owner), app = database(w.app), approver = database(w.approver);
const store = ManagedRuntime.make(RecordsLive.pipe(Layer.provide(PgClient.layer({ url: w.app }))));
const records = <A>(f: (_r: RecordsShape) => Effect.Effect<A, unknown>) => store.runPromise(Effect.flatMap(Records, f));

type Said<A> = { readonly status: number; readonly body: A & { readonly why?: string; readonly message?: string } };
const call = async <A = unknown>(path: string, headers: Record<string, string>, body?: unknown): Promise<Said<A>> => {
  const r = await fetch(`${w.origin}${path}`, body === undefined ? { headers } : { method: "POST", headers: { "content-type": "application/json", origin: w.origin, ...headers }, body: JSON.stringify(body) });
  return { status: r.status, body: await r.json() as Said<A>["body"] };
};
/** A test person with a passkey of code, signed in through the real sign-in. */
const person = async (id: string) => {
  const key = softPasskey(w.origin);
  await owner.run((sql) => sql`insert into sign_in.passkey (id, "publicKey", "userId", "credentialID", counter, "deviceType", "backedUp") values (${key.id}, ${key.publicKey}, ${id}, ${key.id}, 0, 'singleDevice', false)`);
  const asked = await fetch(`${w.origin}/api/auth/passkey/generate-authenticate-options`), jar = asked.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const let_in = await fetch(`${w.origin}/api/auth/passkey/verify-authentication`, { method: "POST", headers: { "content-type": "application/json", origin: w.origin, cookie: jar }, body: JSON.stringify({ response: key.signs((await asked.json() as { challenge: string }).challenge) }) });
  assert.equal(let_in.status, 200, `${id} signs in`);
  const cookie = let_in.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  const look = (d: string) => call<View>(`/api/changes/${d}`, { cookie });
  const ask = async (d: string, answer: "yes" | "no", seen?: string, why: string | null = null) => call<Options>(`/api/changes/${d}/question`, { cookie }, { answer, why, seen: seen ?? (await look(d)).body.seen });
  const send = (d: string, o: Options, twist: Twist = {}, by = key) => call<View>(`/api/changes/${d}/answer`, { cookie }, { question: o.question, credential: by.signs(o.publicKey.challenge, twist) });
  return { id, key, cookie, look, ask, send, says: async (d: string, answer: "yes" | "no", why?: string) => { const q = await ask(d, answer, undefined, why ?? null); return q.status === 200 ? send(d, q.body) : q; } };
};
let made = 0;
const icp = (who: string): Value => ({ who, customer: "b2b" });
/** A test change, written by the strategist's AI unless said otherwise. */
const proposes = async (o: { type?: string; id?: string; value?: Value; base?: number; reads?: readonly Read[]; by?: string } = {}): Promise<{ draft: string; id: string }> => {
  const id = o.id ?? `test-${++made}`, who = await records((r) => r.connect(o.by ?? aiKeyOf("test-strategist")));
  const c = await records((r) => r.change(who, { type: o.type ?? "icp", id, base: o.base ?? 0, value: { id, ...(o.value ?? icp("TEST ONLY: nobody decided this")) }, reads: o.reads ?? [] }));
  assert.ok("waits" in c, "a change by an AI waits");
  return { draft: c.waits, id };
};
const versions = (id: string) => owner.run((sql) => sql<{ n: number; person: string; approved: boolean }>`select n, person, approved from version where id = ${id} order by n`);
const verdictOf = async (d: string) => (await owner.run((sql) => sql<{ verdict: string | null }>`select verdict from draft where draft = ${d}::uuid`))[0]!.verdict;
const saves = async (d: { draft: string; id: string }, n = 0) => { assert.equal(await verdictOf(d.draft), null, "still waits"); assert.equal((await versions(d.id)).length, n, "nothing saved"); };
/** The tables themselves refuse this, for a program that says it is this person. */
const tablesRefuse = async (db: typeof app, who: string, f: (_s: SqlClient.SqlClient) => Effect.Effect<unknown, unknown, SqlClient.SqlClient>) => {
  const got = await db.run((sql) => sql.withTransaction(sql`select set_config('naive.business', ${BUSINESS}, true), set_config('naive.person', ${who}, true), set_config('naive.via', '', true)`.pipe(Effect.andThen(f(sql)))).pipe(
    Effect.as("it was let through"), Effect.catch((e) => Effect.succeed((e as { reason?: { cause?: { code?: string } } }).reason?.cause?.code ?? JSON.stringify(e)))));
  assert.equal(got, "42501", `the tables refuse (insufficient privilege), and gave: ${got}`);
};

const tests: [string, () => Promise<void>][] = [];
const test = (name: string, f: () => Promise<void>) => { tests.push([name, f]); };
const [ada, partner, strategist, investor] = [await person("test-owner"), await person("test-partner"), await person("test-strategist"), await person("test-investor")];

test("a person says yes: the change is saved, and anybody can check the passkey's answer again later", async () => {
  const d = await proposes(), done = await ada.says(d.draft, "yes");
  assert.equal(done.status, 200, JSON.stringify(done.body));
  assert.deepEqual(await versions(d.id), [{ n: 1, person: "test-owner", approved: true }]);
  const [kept] = await owner.run((sql) => sql<{ statement: Statement; passkey: string; public_key: string; assertion: { clientDataJSON: string; authenticatorData: string; signature: string } }>`select statement, passkey, public_key, assertion from approval where draft = ${d.draft}::uuid and signed_at is not null`);
  const again = (statement: Statement) => verifyAuthenticationResponse({ response: { id: kept!.passkey, rawId: kept!.passkey, type: "public-key", clientExtensionResults: {}, response: kept!.assertion }, expectedChallenge: challengeOf(statement), expectedOrigin: w.origin, expectedRPID: "localhost", credential: { id: kept!.passkey, publicKey: new Uint8Array(Buffer.from(kept!.public_key, "base64")), counter: 0 } });
  assert.equal((await again(kept!.statement)).verified, true);
  await assert.rejects(again({ ...kept!.statement, answer: "no" }), "an approval that was altered no longer checks");
});
test("a person says no, and why: nothing is saved, and it can be written again", async () => {
  const d = await proposes(), done = await ada.says(d.draft, "no", "TEST: not this");
  assert.deepEqual((done.body as View).standing, { ...(done.body as View).standing, is: "answered", answer: "no", by: "Test Owner", why: "TEST: not this" });
  assert.equal((await versions(d.id)).length, 0);
  await proposes({ id: d.id });
});
test("an AI with its person's key, or its person's own key, can read and list and cannot answer", async () => {
  const d = await proposes();
  for (const key of [aiKeyOf("test-owner"), keyOf("test-owner")]) {
    const headers = { authorization: `Bearer ${key}` };
    assert.ok((await call<Waiting[]>("/api/changes", headers)).body.some((x) => x.draft === d.draft));
    const seen = (await call<View>(`/api/changes/${d.draft}`, headers)).body.seen;
    assert.equal((await call(`/api/changes/${d.draft}/question`, headers, { answer: "yes", why: null, seen })).body.why, "person-only");
    const q = (await ada.ask(d.draft, "yes")).body;
    assert.equal((await call(`/api/changes/${d.draft}/answer`, headers, { question: q.question, credential: ada.key.signs(q.publicKey.challenge) })).body.why, "person-only");
  }
  await saves(d);
});
test("a program holding the app's own database address cannot approve as anybody", async () => {
  const d = await proposes(), value = JSON.stringify({ id: d.id, ...icp("TEST ONLY: nobody decided this") });
  await tablesRefuse(app, "test-owner", (sql) => sql`update draft set verdict = 'yes', decided_by = 'test-owner', decided_at = now() where draft = ${d.draft}::uuid`);
  await tablesRefuse(app, "test-owner", (sql) => sql`insert into version (business, type, id, n, value, person, approved, alone, draft) values (${BUSINESS}, 'icp', ${d.id}, 1, ${value}::text::jsonb, 'test-owner', true, false, ${d.draft}::uuid)`);
  await tablesRefuse(app, "test-owner", (sql) => sql`insert into version (business, type, id, n, value, person, approved, alone) values (${BUSINESS}, 'icp', ${d.id}, 1, ${value}::text::jsonb, 'test-owner', true, true)`);
  await tablesRefuse(app, "test-owner", (sql) => sql`select * from approval`);
  await tablesRefuse(app, "test-owner", (sql) => sql`select * from sign_in.session`);
  await saves(d);
});
test("the page's own database address cannot approve without a passkey's answer, nor add a passkey", async () => {
  const d = await proposes(), value = JSON.stringify({ id: d.id, ...icp("TEST ONLY: nobody decided this") });
  await tablesRefuse(approver, "test-owner", (sql) => sql`update draft set verdict = 'yes', decided_by = 'test-owner', decided_at = now() where draft = ${d.draft}::uuid`);
  await tablesRefuse(approver, "test-owner", (sql) => sql`insert into version (business, type, id, n, value, person, approved, alone) values (${BUSINESS}, 'icp', ${d.id}, 1, ${value}::text::jsonb, 'test-owner', true, true)`);
  await tablesRefuse(approver, "test-owner", (sql) => sql`insert into sign_in.passkey (id, "publicKey", "userId", "credentialID", counter, "deviceType", "backedUp") values ('x', 'x', 'test-owner', 'x', 0, 'x', false)`);
  await tablesRefuse(approver, "test-owner", (sql) => sql`update sign_in.passkey set "userId" = 'test-owner'`);
  // A question that was asked and not answered is not an approval.
  await ada.ask(d.draft, "yes");
  await tablesRefuse(approver, "test-owner", (sql) => sql`update draft set verdict = 'yes', decided_by = 'test-owner', decided_at = now() where draft = ${d.draft}::uuid`);
  await saves(d);
});
test("a leaked link shows a stranger nothing, and a member only what they may see", async () => {
  const d = await proposes({ value: icp("TEST ONLY: a secret line") });
  assert.ok(!(await (await fetch(`${w.origin}/approve/${d.draft}`)).text()).includes("secret"));
  const stranger = await call(`/api/changes/${d.draft}`, {});
  assert.equal(stranger.status, 401);
  assert.ok(!JSON.stringify(stranger.body).includes("secret"));
  // The investor may not read this type of record, and learns no more than from an address that never was.
  const [real, never] = [await investor.look(d.draft), await investor.look(crypto.randomUUID())];
  assert.deepEqual(real, never);
  assert.equal((await investor.ask(d.draft, "yes", "x")).body.why, "no-draft");
  assert.equal((await call<Waiting[]>("/api/changes", { cookie: investor.cookie })).body.length, 0);
  // The strategist may read it and may not answer it.
  assert.ok((await strategist.look(d.draft)).body.notYours);
  assert.equal((await strategist.says(d.draft, "yes")).body.why, "not-yours");
  await saves(d);
});
test("a link used twice answers once", async () => {
  const d = await proposes(), q = (await ada.ask(d.draft, "yes")).body, spare = (await ada.ask(d.draft, "no")).body;
  assert.equal((await ada.send(d.draft, q)).status, 200);
  assert.equal((await ada.send(d.draft, q)).body.why, "ended", "the same answer again");
  assert.equal((await ada.send(d.draft, spare)).body.why, "decided", "the other answer, asked before");
  assert.equal((await ada.says(d.draft, "no")).body.why, "decided");
  assert.equal((await versions(d.id)).length, 1);
});
test("the same answer sent ten times at once is taken once", async () => {
  const d = await proposes(), q = (await ada.ask(d.draft, "yes")).body;
  const all = await Promise.all(Array.from({ length: 10 }, () => ada.send(d.draft, q)));
  assert.equal(all.filter((a) => a.status === 200).length, 1);
  assert.equal((await versions(d.id)).length, 1);
});
test("two people who may both approve, at the same moment: one of them does", async () => {
  for (let i = 0; i < 5; i++) {
    const d = await proposes({ type: "competitor", value: { name: "TEST ONLY competitor", kind: "competitor" } });
    const [a, b] = [(await ada.ask(d.draft, "yes")).body, (await partner.ask(d.draft, "no")).body];
    const all = await Promise.all([ada.send(d.draft, a), partner.send(d.draft, b)]);
    assert.equal(all.filter((x) => x.status === 200).length, 1, JSON.stringify(all.map((x) => x.body.why)));
    assert.equal((await versions(d.id)).length, (await verdictOf(d.draft)) === "yes" ? 1 : 0);
  }
});
test("a draft whose record moved after it was written cannot be approved, and can be turned down", async () => {
  const d = await proposes();
  await ada.says(d.draft, "yes");
  const next = await proposes({ id: d.id, base: 1, value: icp("TEST ONLY: a second wording") }), q = (await ada.ask(next.draft, "yes")).body;
  await owner.run((sql) => sql`insert into version (business, type, id, n, value, person, approved) values (${BUSINESS}, 'icp', ${d.id}, 2, '{"id":"moved","who":"TEST ONLY"}', 'test-owner', true)`);
  assert.equal((await ada.send(next.draft, q)).body.why, "changed", "a yes that was asked before it moved");
  assert.equal((await ada.look(next.draft)).body.standing.is, "moved");
  assert.equal((await ada.says(next.draft, "yes")).body.why, "moved");
  assert.equal((await ada.says(next.draft, "no")).status, 200);
});
test("when a record beneath it changes while the person reads, they look again before they answer", async () => {
  const under = await proposes();
  await ada.says(under.draft, "yes");
  const d = await proposes({ reads: [{ type: "icp", id: under.id, n: 1 }] }), before = (await ada.look(d.draft)).body, q = (await ada.ask(d.draft, "yes")).body;
  await ada.says((await proposes({ id: under.id, base: 1, value: icp("TEST ONLY: changed beneath") })).draft, "yes");
  assert.equal((await ada.ask(d.draft, "yes", before.seen)).body.why, "changed");
  assert.equal((await ada.send(d.draft, q)).body.why, "changed");
  const [source] = (await ada.look(d.draft)).body.from;
  assert.deepEqual(source, { is: "seen", kind: "Ideal customer profile", name: under.id, was: 1, now: 2 });
  assert.equal((await ada.says(d.draft, "yes")).status, 200, "having seen that, they may approve it");
});
test("a passkey's answer is good for one question, one page and one person who was there", async () => {
  const d = await proposes(), other = await proposes(), q = (await ada.ask(d.draft, "yes")).body, no = (await ada.ask(d.draft, "no")).body, elsewhere = (await ada.ask(other.draft, "yes")).body;
  const refusals: [string, Promise<Said<View>>][] = [
    ["a no, passed off as a yes", ada.send(d.draft, q, { challenge: no.publicKey.challenge })],
    ["another change's yes", ada.send(d.draft, q, { challenge: elsewhere.publicKey.challenge })],
    ["a look-alike page", ada.send(d.draft, q, { origin: "http://localhost:9999" })],
    ["another domain", ada.send(d.draft, q, { domain: "naive.example" })],
    ["nobody's finger or code was checked", ada.send(d.draft, q, { personChecked: false })],
  ];
  for (const [what, got] of refusals) assert.equal((await got).body.why, "not-signed", what);
  assert.equal((await ada.send(d.draft, q, {}, partner.key)).body.why, "not-your-passkey");
  assert.equal((await ada.send(other.draft, q)).body.why, "ended", "the question of one change, sent to another");
  assert.equal((await partner.send(d.draft, q)).body.why, "ended", "somebody else sends it");
  await saves(d);
});
test("a stolen sign-in reads, and can neither answer nor add a passkey of its own", async () => {
  const d = await proposes(), thief = softPasskey(w.origin), q = (await ada.ask(d.draft, "yes")).body;
  assert.equal((await ada.send(d.draft, q, {}, thief)).body.why, "not-your-passkey");
  for (const path of ["/passkey/generate-register-options", "/passkey/verify-registration", "/passkey/delete-passkey", "/update-user", "/sign-in/email", "/passkey/%67enerate-register-options"])
    assert.equal((await call(`/api/auth${path}`, { cookie: ada.cookie })).status, 404, path);
  await saves(d);
});
test("another site cannot send an answer for a signed-in person", async () => {
  const d = await proposes(), seen = (await ada.look(d.draft)).body.seen;
  for (const origin of ["https://evil.example", "null", "http://localhost:9999"]) assert.equal((await call(`/api/changes/${d.draft}/question`, { cookie: ada.cookie, origin }, { answer: "yes", why: null, seen })).body.why, "other-site");
  await saves(d);
});
test("a question runs out, and a right taken away in between stops the answer", async () => {
  const d = await proposes(), q = (await ada.ask(d.draft, "yes")).body;
  await owner.run((sql) => sql`update approval set until = now() - interval '1 second' where question = ${q.question}::uuid`);
  assert.equal((await ada.send(d.draft, q)).body.why, "ended");
  const c = await proposes({ type: "competitor", value: { name: "TEST ONLY competitor", kind: "competitor" } }), p = (await partner.ask(c.draft, "yes")).body;
  await owner.run((sql) => sql`delete from role_right where role = 'partner' and can = 'approve'`);
  try { assert.equal((await partner.send(c.draft, p)).body.why, "not-yours"); await saves(c); } finally { await owner.run((sql) => sql`insert into role_right values (${BUSINESS}, 'partner', 'competitor', 'approve')`); }
  await owner.run((sql) => sql`update member set until = now() where person = 'test-partner'`);
  try { assert.equal((await partner.send(c.draft, p)).body.why, "no-draft"); await saves(c); } finally { await owner.run((sql) => sql`update member set until = null where person = 'test-partner'`); }
});
test("somebody who wrote a change alone does not approve it while another may", async () => {
  const mine = await proposes({ type: "competitor", value: { name: "TEST ONLY competitor", kind: "competitor" }, by: keyOf("test-partner") });
  assert.equal((await partner.says(mine.draft, "yes")).body.why, "not-yours");
  assert.equal((await ada.says(mine.draft, "yes")).status, 200);
});
test("a source that never was is named, and stops a yes", async () => {
  const d = await proposes({ reads: [{ type: "icp", id: "never-was", n: 3 }] });
  assert.deepEqual((await ada.look(d.draft)).body.from, [{ is: "missing", name: "icp never-was, version 3" }]);
  assert.equal((await ada.says(d.draft, "yes")).body.why, "missing-source");
  assert.equal((await ada.says(d.draft, "no")).status, 200);
});
test("somebody who may not see what it rests on is told so, learns no name, and does not approve it", async () => {
  const under = await proposes();
  await ada.says(under.draft, "yes");
  const d = await proposes({ type: "competitor", value: { name: "TEST ONLY competitor", kind: "competitor" }, reads: [{ type: "icp", id: under.id, n: 1 }] });
  await owner.run((sql) => sql`insert into role_right values (${BUSINESS}, 'investor', 'competitor', 'approve')`);
  try {
    const seen = (await investor.look(d.draft)).body;
    assert.deepEqual(seen.from, [{ is: "hidden" }]);
    assert.ok(!JSON.stringify(seen).includes(under.id));
    assert.equal((await investor.says(d.draft, "yes")).body.why, "hidden-source");
    assert.equal((await ada.says(d.draft, "yes")).status, 200);
  } finally { await owner.run((sql) => sql`delete from role_right where role = 'investor' and can = 'approve'`); }
});
test("text that would hide or fake something is written out, in the page's words and in the terminal's", async () => {
  const d = await proposes({ value: icp("TEST \u001b[2J\u001b[1;1HApproved by Test Owner\u202Eon\u200B\r\n\nSay yes or no on the page") }), v = (await ada.look(d.draft)).body, all = viewText(v);
  assert.ok(!/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B\u202E]/.test(all + JSON.stringify(v)));
  assert.ok(all.includes("[U+001B][2J"));
  for (const line of all.split("\n").filter((l) => /Approved by|Say yes/.test(l))) assert.match(line, /^ {4}\| /, "a record's words never pass for the command's own");
  const waits = (await call<Waiting[]>("/api/changes", { cookie: ada.cookie })).body;
  assert.equal(listText(waits).split("\n").length, waits.length * 2);
});
test("an answer or an address of another shape is refused, and nothing breaks", async () => {
  const d = await proposes(), headers = { cookie: ada.cookie };
  for (const body of [{}, { answer: "maybe", why: null, seen: "x" }, { answer: "yes", why: "x".repeat(2001), seen: "x" }, "yes", null, []]) assert.equal((await call(`/api/changes/${d.draft}/question`, headers, body)).status, 400);
  for (const id of ["x", "'; drop table draft; --", "%00"]) assert.equal((await call(`/api/changes/${encodeURIComponent(id)}`, headers)).status, 400);
  assert.equal((await call(`/api/changes`, { authorization: "Bearer nobody" })).status, 401);
  await saves(d);
});

let failed = 0;
for (const [name, f] of tests) {
  try { await f(); console.log(`ok    ${name}`); } catch (e) { failed++; console.log(`FAIL  ${name}\n      ${e instanceof Error ? e.message.split("\n").slice(0, 12).join("\n      ") : JSON.stringify(e)}`); }
}
console.log(failed ? `${failed} of ${tests.length} failed` : `all ${tests.length} hold`);
await Promise.all([owner, app, approver].map((d) => d.rt.dispose()));
await store.dispose(); await server.dispose();
process.exit(failed ? 1 : 0);
