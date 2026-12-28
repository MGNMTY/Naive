// A founder reads a mail as its reader will get it, before their yes (../page/mails.ts): the real page, its real server, a local
// Postgres, Chromium with a virtual passkey, and a stand-in for Nango and Google (../../engine/connections/nango-for-tests.ts).
// The test plays the run that writes the draft and sends it. It proves what our side does, and never what Gmail does.
//   node packages/naive/src/interfaces/tests/page-mail-test.ts [--pictures <folder>]
// Every person, address and word is a test one. No real mailbox is read and no mail leaves.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { ConfigProvider, Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { HttpClient } from "effect/http";
import * as SqlClient from "effect/sql/SqlClient";
import { chromium, type Page } from "playwright-core";
import { NodeFs } from "../../core/effect/fs.ts";
import { VentureLayer } from "../../core/effect/runtime.ts";
import { nangoOver } from "../../engine/connections/nango.ts";
import { draftMail, GMAIL, type Mail, sendMail } from "../../engine/connections/gmail.ts";
import { Connections, ConnectionsLive } from "../../engine/connections/port.ts";
import { GUEST, OWNER, standIn } from "../../engine/connections/nango-for-tests.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { firstLink } from "../page/first-passkey.ts";
import { ServerLive } from "../page/server.ts";
import { makePageTables } from "../page/tables.ts";

const wants = process.argv.indexOf("--pictures"), pictures = wants > 0 ? process.argv[wants + 1]! : null;
if (pictures) mkdirSync(pictures, { recursive: true });
const pg = await startPostgres(), here = "/opt/pw-browsers/chromium", browser = await chromium.launch(existsSync(here) ? { executablePath: here } : { channel: "chrome" }), stops: (() => Promise<void>)[] = [];
after(async () => { await browser.close(); for (const s of stops) await s(); pg.stop(); });
const freePort = (): Promise<number> => new Promise((done) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address() as { port: number }; s.close(() => { done(port); }); }); });

const db = await pg.database(), port = await freePort(), origin = `http://localhost:${port}`, url = (role: string) => Redacted.make(pg.url(role, db));
await pg.sql(db, makeTables.pipe(Effect.andThen(found({
  business: { id: "magnanimity", name: "Magnanimity" }, gated: [], rights: { founder: { "*": ["read", "write", "approve"] } },
  people: [["test-founder", "founder"], ["test-cofounder", "founder"]].map(([id, role]) => ({ id: id!, name: `Test person ${id}`, role: role!, key: `key-${id}` })),
})), Effect.andThen(makePageTables), Effect.provide(NodeFs)));
await Effect.runPromise(makeJobTables(url("owner")));
process.env["NAIVE_DATABASE_URL"] = Redacted.value(url("naive_app")); process.env["NAIVE_JOBS_URL"] = Redacted.value(url("naive_jobs"));
const nango = standIn(), vendor = nangoOver.pipe(Layer.provide(Layer.succeed(HttpClient.HttpClient, nango.client)));
const heard: string[] = [], log = console.error;
console.error = (...a: unknown[]) => { heard.push(a.join(" ")); log(...a); };
const server = ManagedRuntime.make(ServerLive({ origin, port, database: url("naive_page"), records: url("naive_app"), secret: Redacted.make("for-this-test-only-and-nowhere-else") }, vendor).pipe(
  Layer.provideMerge(VentureLayer(".")), Layer.provideMerge(ConfigProvider.layer(ConfigProvider.fromUnknown({ NANGO_API_KEY: "test-only-nango-key", NAIVE_DATABASE_URL: Redacted.value(url("naive_app")), NAIVE_JOBS_URL: Redacted.value(url("naive_jobs")) })))));
await server.runPromise(Effect.void);
stops.push(() => server.dispose());
const rows = <A extends object>(q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A>(q)));

const picture = async (page: Page, name: string): Promise<void> => {
  if (!pictures) return;
  const size = page.viewportSize()!;
  for (const [kind, viewport, colorScheme] of [["wide", size, "light"], ["phone", { width: 390, height: 844 }, "dark"]] as const) { await page.setViewportSize(viewport); await page.emulateMedia({ colorScheme }); await page.screenshot({ path: join(pictures, `${name}-${kind}.png`), fullPage: true }); }
  await page.setViewportSize(size); await page.emulateMedia({ colorScheme: "light" });
};

/** The run's side: it holds the founder's own sign-in at Gmail, writes the draft and sends it. */
const run = ManagedRuntime.make(ConnectionsLive.pipe(Layer.provide(vendor), Layer.provideMerge(RecordsLive), Layer.provideMerge(PgClient.layer({ url: url("naive_app"), maxConnections: 2 })), Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({ NANGO_API_KEY: "test-only-nango-key" })))));
stops.push(() => run.dispose());
const founder = await run.runPromise(Effect.flatMap(Records, (r) => r.connect("key-test-founder")));
const connection = await run.runPromise(Effect.gen(function* () {
  const port = yield* Connections, { connection } = yield* port.askToSignIn(founder, GMAIL);
  nango.signsIn(); yield* port.signedIn(founder, GMAIL, connection);
  return connection;
}));
const WORDS = "Hello Test Guest,\n\nMay I ask you five questions about how you choose a coach?\nIt takes twenty minutes.\n\nTest Founder", MAIL: Mail = { to: GUEST, subject: "Twenty minutes about coaching?", words: WORDS };
let n = 0;
/** One mail that waits, and where on the page it is. */
const written = async (mail: Partial<Mail> = {}) => {
  const name = `invite-${++n}`; await run.runPromise(draftMail(founder, connection, name, { ...MAIL, ...mail }));
  const [call] = await rows<{ call: string }>(`select call::text as call from call where key = '${name}/draft'`);
  return { name, url: `${origin}/m/${call!.call}`, api: `/api/mails/${call!.call}`, draft: nango.drafts.at(-1)!, send: () => run.runPromise(sendMail(founder, connection, name, Effect.succeed(GUEST)).pipe(Effect.as("sent"), Effect.catch((e) => Effect.succeed("rule" in e ? e.rule : e._tag)))) };
};
/** What a person does to a draft in Gmail itself. */
const edit = (d: { raw: string }, words: string): void => { d.raw = `${d.raw.split("\r\n\r\n")[0]}\r\n\r\n${Buffer.from(words).toString("base64")}`; };

const signIn = async (id: string) => {
  const context = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1280, height: 860 } }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  page.setDefaultTimeout(15_000);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  await page.goto(await Effect.runPromise(firstLink(Redacted.make(`key-${id}`), origin).pipe(Effect.provide(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: url("naive_app"), maxConnections: 1 })))))));
  await page.getByRole("button", { name: "Add my passkey" }).click(); await page.getByRole("heading", { name: "Your passkey is added" }).waitFor();
  await page.getByRole("button", { name: "Use my passkey" }).click(); await page.getByRole("heading", { name: "What waits for you" }).waitFor();
  return { context, page };
};
const YES = "Yes, send exactly this", NO = "No, delete this draft", ASKS = "Send this mail from your Gmail?";
const press = (page: Page, name: string) => page.getByRole("button", { name }).click();
const heading = (page: Page, name: string) => page.getByRole("heading", { name, level: 1 }).waitFor();
const read = (page: Page) => page.locator("#record").innerText();
const { page, context } = await signIn("test-founder");
const opens = async (m: { url: string }) => { await page.goto(m.url); await heading(page, ASKS); };

// One after another, because they share one mailbox.
describe("a founder reads a mail before their yes, on Naive's page", { concurrency: 1 }, () => {
  test("they read from whom, to whom, the subject and every word, and what leaves after the yes is exactly that", async () => {
    const m = await written();
    await page.goto(origin); await page.getByRole("link", { name: ASKS }).click(); await heading(page, ASKS);
    const seen = await read(page); await picture(page, "mail");
    for (const part of [OWNER, GUEST, MAIL.subject, ...WORDS.split("\n").filter(Boolean)]) assert.ok(seen.includes(part), `the page shows "${part}"`);
    assert.doesNotMatch(seen, /edit the draft in Gmail/, "what Naive says about the mail stands outside it"); await page.getByText("edit the draft in Gmail").waitFor();
    assert.equal(await m.send(), "needs-a-yes", "nothing leaves before the yes");
    await press(page, YES); await heading(page, "Your answer is in"); await picture(page, "mail-yes");
    assert.equal(nango.sent.length, 0, "the yes alone sends nothing");
    assert.equal(await m.send(), "sent"); assert.equal(await m.send(), "sent");
    assert.equal(nango.sent.length, 1); assert.equal(nango.sent[0]!.raw, m.draft.raw);
    await page.goto(m.url); await heading(page, "Your answer is in");
    await page.goto(origin); await page.getByText("Nothing waits for you now.").waitFor();
    for (const t of ["sign_in.answer", "call", "permit", "version"]) assert.doesNotMatch(JSON.stringify(await rows(`select * from ${t}`)), /example\.com|five questions|Twenty minutes/, `${t} keeps neither the address nor the words`);
    assert.doesNotMatch(heard.join("\n"), /example\.com|five questions/, "nor does the log");
  });

  test("a mail that changed while they read it is not said yes to, and they read the new one", async () => {
    const m = await written(); await opens(m); edit(m.draft, "Other words that nobody has read.");
    await press(page, YES);
    await page.getByRole("alert").filter({ hasText: "changed while you were reading" }).waitFor();
    assert.match(await read(page), /Other words that nobody has read/);
    assert.equal(await m.send(), "needs-a-yes");
    await press(page, NO); await heading(page, "Your answer is in");
  });

  test("a mail that changed after their yes does not leave, and asks them again", async () => {
    const m = await written(); await opens(m); await press(page, YES); await heading(page, "Your answer is in");
    edit(m.draft, "Changed in Gmail after the yes."); assert.equal(await m.send(), "changed-since");
    await opens(m); await page.getByText("it changed in Gmail after your yes").waitFor();
    assert.match(await read(page), /Changed in Gmail after the yes/); await picture(page, "mail-changed");
    await press(page, YES); await heading(page, "Your answer is in"); assert.equal(await m.send(), "sent");
    assert.equal(nango.sent.at(-1)!.raw, m.draft.raw);
  });

  test("a no deletes the draft, and it cannot leave", async () => {
    const m = await written(), before = nango.sent.length; await opens(m); await press(page, NO);
    await page.getByText("The draft is deleted from your Gmail, and nothing was sent.").waitFor();
    assert.ok(!nango.drafts.includes(m.draft)); assert.notEqual(await m.send(), "sent"); assert.equal(nango.sent.length, before);
  });

  test("a mail that Naive would not send has no yes: copies to others, or words it cannot read", async () => {
    const copies = await written(); copies.draft.raw = copies.draft.raw.replace("\r\n", "\r\nCc: test-other@example.com\r\n");
    await opens(copies); await page.getByText("test-other@example.com").waitFor(); await picture(page, "mail-copies");
    assert.equal(await page.getByRole("button", { name: YES }).count(), 0); await press(page, NO); await heading(page, "Your answer is in");
    const empty = await written(); edit(empty.draft, ""); await opens(empty);
    assert.equal(await page.getByRole("button", { name: YES }).count(), 0); await press(page, NO); await heading(page, "Your answer is in");
  });

  test("words that hold code are shown as words, and a formatted mail says that it is", async () => {
    const hostile = `<img src=x onerror="document.title='taken over'"> ${"W".repeat(200)}`, m = await written({ words: hostile });
    m.draft.formatted = "<p>the same, in bold</p>"; await opens(m);
    assert.ok((await read(page)).includes(hostile)); assert.match(await page.title(), /^Send this mail/);
    await page.getByText("It is formatted in Gmail").waitFor();
    await page.setViewportSize({ width: 320, height: 640 }); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "nothing runs off a small screen"); await page.setViewportSize({ width: 1280, height: 860 });
    await press(page, NO); await heading(page, "Your answer is in");
  });

  test("one that left already, or that they deleted in Gmail, asks nothing any more", async () => {
    const m = await written(); nango.drafts.splice(nango.drafts.indexOf(m.draft), 1);
    await page.goto(m.url); await heading(page, "Nothing here for you");
    await page.goto(origin); await page.getByText("Nothing waits for you now.").waitFor();
  });

  test("while Gmail does not answer nothing is asked or lost, and the other questions still show", async () => {
    const m = await written(); await opens(m); nango.down = true; await press(page, YES);
    await page.getByRole("alert").filter({ hasText: "Gmail could not be asked just now" }).waitFor();
    assert.equal((await rows(`select 1 from permit where key = '${m.name}/send'`)).length, 0);
    await page.goto(origin); await page.getByText("A mail waits for you, and Gmail could not be asked").first().waitFor(); await picture(page, "mail-gmail-away");
    nango.down = false; await opens(m); await press(page, YES); await heading(page, "Your answer is in"); assert.equal(await m.send(), "sent");
  });

  test("a yes counts once, from this page, in the founder's own live sign-in, and nobody else in the business sees the mail", async () => {
    const m = await written(), [cookie] = (await context.cookies()).filter((c) => c.name.includes("session_token")), own = { cookie: `${cookie!.name}=${cookie!.value}` };
    const { seen } = await (await fetch(origin + m.api, { headers: own })).json() as { seen: string }, yes = { id: crypto.randomUUID(), answer: "yes", changes: [], why: null, seen };
    const send = (headers: Record<string, string>, body: object = yes) => fetch(`${origin}${m.api}/answer`, { method: "POST", headers: { "content-type": "application/json", origin, ...headers }, body: JSON.stringify(body) }).then((r) => r.status);
    const kept = () => rows<{ session: string; person: string }>(`select session, person from sign_in.answer where id = '${yes.id}'`);
    assert.equal(await send({ ...own, origin: "https://elsewhere.example" }), 403, "another site");
    assert.equal(await send({ authorization: "Bearer key-test-founder" }), 401, "a key instead of a sign-in");
    assert.equal(await send(own, { ...yes, seen: "0".repeat(64) }), 409, "a sight of the mail they never had");
    const other = await signIn("test-cofounder"); await other.page.getByText("Nothing waits for you now.").waitFor();
    await other.page.goto(m.url); await heading(other.page, "Nothing here for you");
    assert.doesNotMatch(await other.page.evaluate(async (api) => (await fetch(api)).text(), m.api), /example\.com|coach/);
    await other.context.close();
    assert.equal((await kept()).length, 0); assert.equal(await m.send(), "needs-a-yes");
    assert.equal(await send(own), 200); assert.equal(await send(own), 200, "the same press twice");
    const [one, ...more] = await kept(); assert.equal(more.length, 0); assert.equal(one!.person, "test-founder");
    assert.equal((await rows(`select 1 from sign_in."session" where id = '${one!.session}'`)).length, 1, "it names the sign-in it came from");
    assert.equal((await rows(`select 1 from permit where key = '${m.name}/send'`)).length, 1); assert.equal(await m.send(), "sent");
  });

  test("the same mail open twice: a no in one window ends the yes in the other", async () => {
    const m = await written(), before = nango.sent.length, two = await context.newPage(); await opens(m); await two.goto(m.url); await heading(two, ASKS);
    await press(page, NO); await heading(page, "Your answer is in"); await press(two, YES);
    await two.getByRole("alert").filter({ hasText: "was settled already" }).waitFor(); assert.notEqual(await m.send(), "sent"); assert.equal(nango.sent.length, before); await two.close();
  });

  test("signed out while the mail was open: the yes is not used, and the mail leaves the screen", async () => {
    const m = await written(); await opens(m);
    const two = await context.newPage(); await two.goto(origin); await two.getByRole("button", { name: "Sign out" }).click(); await heading(two, "Naive needs you");
    await press(page, YES); await page.getByRole("alert").filter({ hasText: "You are signed out" }).waitFor(); await heading(page, "Naive needs you");
    assert.doesNotMatch(await page.locator("body").innerText(), /example\.com|coach|Magnanimity|Sign out/); await picture(page, "mail-signed-out");
    assert.doesNotMatch(await page.locator("body").evaluate((b) => b.textContent ?? ""), /example\.com|coach/, "nor is it hidden there");
    assert.equal(await m.send(), "needs-a-yes");
  });
});
