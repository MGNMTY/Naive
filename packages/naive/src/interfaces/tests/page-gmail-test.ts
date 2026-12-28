// A person connects their own Gmail on Naive's page (../page/accounts.ts): the real page, its real server, a local Postgres,
// Chromium with a virtual passkey, and a stand-in for Nango and Google (../../engine/connections/nango-for-tests.ts).
//   node packages/naive/src/interfaces/tests/page-gmail-test.ts [--pictures <folder>]
// The business is Magnanimity, and every person and address is a test one. No real account signs in here.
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
import { OWNER, standIn } from "../../engine/connections/nango-for-tests.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { RecordsLive } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { firstLink } from "../page/first-passkey.ts";
import { ServerLive } from "../page/server.ts";
import { makePageTables } from "../page/tables.ts";

const wants = process.argv.indexOf("--pictures"), pictures = wants > 0 ? process.argv[wants + 1]! : null, OTHER = "test-other@example.com";
if (pictures) mkdirSync(pictures, { recursive: true });
const pg = await startPostgres(), here = "/opt/pw-browsers/chromium", browser = await chromium.launch(existsSync(here) ? { executablePath: here } : { channel: "chrome" }), stops: (() => Promise<void>)[] = [];
after(async () => { await browser.close(); for (const s of stops) await s(); pg.stop(); });
const freePort = (): Promise<number> => new Promise((done) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address() as { port: number }; s.close(() => { done(port); }); }); });

const db = await pg.database(), port = await freePort(), origin = `http://localhost:${port}`, url = (role: string) => Redacted.make(pg.url(role, db));
await pg.sql(db, makeTables.pipe(Effect.andThen(found({
  business: { id: "magnanimity", name: "Magnanimity" }, gated: [], rights: { founder: { "*": ["read", "write", "approve"] }, guest: { icp: ["read"] } },
  people: [["test-founder", "founder"], ["test-cofounder", "founder"], ["test-guest", "guest"], ["test-third", "founder"]].map(([id, role]) => ({ id: id!, name: `Test person ${id}`, role: role!, key: `key-${id}` })),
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

/** A person's own browser, signed in at the page for their Gmail. */
const person = async (id: string) => {
  const context = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1280, height: 860 } }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  await page.goto(await Effect.runPromise(firstLink(Redacted.make(`key-${id}`), origin).pipe(Effect.provide(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: url("naive_app"), maxConnections: 1 })))))));
  await page.getByRole("button", { name: "Add my passkey" }).click(); await page.getByRole("heading", { name: "Your passkey is added" }).waitFor();
  await page.goto(`${origin}/accounts/gmail`); await page.getByRole("button", { name: "Use my passkey" }).click();
  await page.getByRole("heading", { name: "Your Gmail" }).waitFor();
  return { page, context };
};
const picture = async (page: Page, name: string): Promise<void> => {
  if (!pictures) return;
  const size = page.viewportSize()!;
  for (const [kind, viewport, colorScheme] of [["wide", size, "light"], ["phone", { width: 390, height: 844 }, "dark"]] as const) { await page.setViewportSize(viewport); await page.emulateMedia({ colorScheme }); await page.screenshot({ path: join(pictures, `${name}-${kind}.png`), fullPage: true }); }
  await page.setViewportSize(size); await page.emulateMedia({ colorScheme: "light" });
};
const press = (page: Page, name: string) => page.getByRole("button", { name }).click();
const links = (): number => nango.asked.filter((a) => a.path.startsWith("/connect/sessions")).length;

// One after another, because the stand-in signs in whoever asked last.
describe("a person connects their Gmail on Naive's page", { concurrency: 1 }, () => {
  test("H-1, H-11: a press, Google, and the page shows which mailbox it is; the wrong one is ended and changed", async () => {
    const { page } = await person("test-founder");
    await page.getByText("No Gmail is connected.").waitFor(); await picture(page, "gmail-none");
    await press(page, "Connect my Gmail");
    const go = page.getByRole("link", { name: "Go on to Google" }); await go.waitFor();
    assert.match((await go.getAttribute("href"))!, /^https:\/\/connect\.nango\.dev\//); assert.match((await go.getAttribute("rel"))!, /noreferrer/);
    await picture(page, "gmail-sign-in-at-google");
    nango.signsIn(OTHER);
    await page.getByText(`Connected as ${OTHER}.`).waitFor(); await picture(page, "gmail-connected");
    await press(page, "Not this one, disconnect it");
    await page.getByText("No Gmail is connected.").waitFor();
    assert.equal(nango.signIns.length, 0, "it is deleted at the vendor too");
    await press(page, "Connect my Gmail"); await go.waitFor(); nango.signsIn(OWNER);
    await page.getByText(`Connected as ${OWNER}.`).waitFor();
    for (const t of ["account", "version", "sign_in.answer"]) assert.doesNotMatch(JSON.stringify(await rows(`select * from ${t}`)), /example\.com|secret-link/, `${t} keeps neither the address nor the link`);
    assert.doesNotMatch(heard.join("\n"), /secret-link|example\.com/, "nor does the log");
    assert.deepEqual(await rows("select distinct person, via from version where type = 'connection' and via is null"), [{ person: "test-founder", via: null }], "it is written as the person's");
  });

  test("H-9: signed out, from another site or with an assistant's key no link is made, and nobody sees or ends another's connection", async () => {
    const { page, context } = await person("test-cofounder"), before = links();
    await page.getByText("No Gmail is connected.").waitFor(); // the founder's connection is not shown to the co-founder
    const [cookie] = (await context.cookies()).filter((c) => c.name.includes("session_token")), own = { cookie: `${cookie!.name}=${cookie!.value}` };
    const [theirs] = await rows<{ connection: string }>("select connection from account where person = 'test-founder' order by link_until desc limit 1");
    const send = (headers: Record<string, string>, wish: object) => fetch(`${origin}/api/accounts/gmail`, { method: "POST", headers: { "content-type": "application/json", origin, ...headers }, body: JSON.stringify({ business: "magnanimity", connection: null, ...wish }) }).then((r) => r.status);
    assert.equal(await send({ ...own, origin: "https://elsewhere.example" }, { does: "connect" }), 403);
    assert.equal(await send({ authorization: "Bearer key-test-cofounder" }, { does: "connect" }), 401);
    assert.equal(await send(own, { does: "disconnect", connection: theirs!.connection }), 404, "somebody else's connection is not ended");
    assert.equal(await page.evaluate(async (connection) => (await fetch(`/api/accounts/gmail/magnanimity/${connection}`)).status, theirs!.connection), 409, "nor told about");
    assert.equal(nango.signIns.length, 1, "the founder's is still there");
    const other = await context.newPage(); await other.goto(origin); await other.getByRole("button", { name: "Sign out" }).click(); await other.getByRole("heading", { name: "Naive needs you" }).waitFor();
    await press(page, "Connect my Gmail");
    await page.getByRole("alert").filter({ hasText: "You are signed out" }).waitFor(); assert.doesNotMatch(await page.locator("body").innerText(), /Magnanimity|example.com|Sign out/i, "nothing of the business is left on the page");
    assert.equal(links(), before);
  });

  test("H-8: a guest who may not connect accounts gets no button", async () => {
    const { page } = await person("test-guest");
    await page.getByText("None of your businesses lets you connect an account.").waitFor();
    assert.equal(await page.getByRole("button", { name: "Connect my Gmail" }).count(), 0);
  });

  test("H-7: a link that ran out says so and a new one works, and a Google that does not answer is said plainly", async () => {
    const { page } = await person("test-third");
    nango.linkFor = -1; await press(page, "Connect my Gmail");
    await page.getByText("The half hour to sign in is over").waitFor(); await picture(page, "gmail-too-late");
    nango.linkFor = 1800; await press(page, "Go back"); await press(page, "Connect my Gmail");
    await page.getByRole("link", { name: "Go on to Google" }).waitFor(); nango.signsIn("test-third@example.com");
    await page.getByText("Connected as test-third@example.com.").waitFor();
    nango.down = true; await page.reload();
    await page.getByText("Google could not be asked just now").waitFor(); nango.down = false;
    // Google ends the sign-in, and the person signs in to another mailbox under the same connection.
    nango.signIns.at(-1)!.works = false; await page.reload();
    await page.getByText("does not take this sign-in any more").waitFor(); await picture(page, "gmail-broken");
    await press(page, "Connect my Gmail"); await page.getByRole("link", { name: "Go on to Google" }).waitFor(); nango.signsIn(OTHER);
    await page.getByRole("alert").filter({ hasText: "a different mailbox than before" }).waitFor(); await picture(page, "gmail-another-mailbox");
  });
});
