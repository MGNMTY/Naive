// A guest says, on the page their invitation leads to, what may be kept of a talk (../page/guest.ts): the real page, its real
// server, a local Postgres and Chromium.
//   node packages/naive/src/interfaces/tests/page-agree-test.ts [--pictures <folder>]
// The business is Magnanimity, and every person and talk is a test one. No mail is sent.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { ConfigProvider, Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { chromium, type Page } from "playwright-core";
import pg from "pg";
import { NodeFs } from "../../core/effect/fs.ts";
import { VentureLayer } from "../../core/effect/runtime.ts";
import { makeInterviewTables } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.2-survey-market-and-determine-customer-needs-and-wants/consent.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { startPostgres } from "../../store/postgres/test-server.ts";
import { ServerLive } from "../page/server.ts";
import { makePageTables } from "../page/tables.ts";

const wants = process.argv.indexOf("--pictures"), pictures = wants > 0 ? process.argv[wants + 1]! : null;
if (pictures) mkdirSync(pictures, { recursive: true });
const server = await startPostgres(), here = "/opt/pw-browsers/chromium", browser = await chromium.launch(existsSync(here) ? { executablePath: here } : {}), stops: (() => Promise<unknown>)[] = [];
after(async () => { await browser.close(); for (const s of stops) await s(); server.stop(); });
const port = await new Promise<number>((done) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port: p } = s.address() as { port: number }; s.close(() => { done(p); }); }); });
const db = await server.database(), origin = `http://localhost:${port}`, url = (role: string) => Redacted.make(server.url(role, db));
await server.sql(db, makeTables.pipe(Effect.andThen(makeInterviewTables), Effect.andThen(makePageTables), Effect.andThen(found({
  business: { id: "magnanimity", name: "Magnanimity" }, gated: [], rights: { founder: { "*": ["read", "write", "approve"] } }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "founder", aiKey: "their-ai" }],
})), Effect.provide(NodeFs)));
const heard: string[] = [], log = console.error;
console.error = (...a: unknown[]) => { heard.push(a.join(" ")); log(...a); };
const serve = () => ManagedRuntime.make(ServerLive({ origin, port, database: url("naive_page"), records: url("naive_app"), secret: Redacted.make("for-this-test-only-and-nowhere-else") }).pipe(
  Layer.provideMerge(VentureLayer(".")), Layer.provideMerge(ConfigProvider.layer(ConfigProvider.fromUnknown({ NANGO_API_KEY: "test-only-nango-key" })))));
let running = serve(); await running.runPromise(Effect.void); stops.push(() => running.dispose());
const app = new pg.Client({ connectionString: Redacted.value(url("naive_app")) }), owner = new pg.Client({ connectionString: Redacted.value(url("owner")) });
for (const c of [app, owner]) { await c.connect(); stops.unshift(() => c.end()); }

/** One transaction as the founder's AI, or as the founder. Gives the last rows, or the rule that refused it. */
const as = async (key: string, ...statements: readonly (readonly [string, (readonly unknown[])?])[]): Promise<Record<string, unknown>[] | string> => {
  try { await app.query("begin"); await app.query("select sign_in($1)", [key]); let rows: Record<string, unknown>[] = []; for (const [q, v] of statements) ({ rows } = await app.query<Record<string, unknown>>(q, [...v ?? []])); await app.query("commit"); return rows; }
  catch (e) { await app.query("rollback"); return (e as pg.DatabaseError).detail ?? (e as Error).message; }
};
const done = (r: Record<string, unknown>[] | string) => { assert.ok(typeof r !== "string", String(r)); return r; };
const change = (type: string, id: string, from: number, v: object) => ["select change($1, $2, $3, $4::text::json, '[]', null)", [type, id, from, JSON.stringify(v)]] as const;
done(await as("founder", ["select agree_wording(id) from consent_wording"]));
let made = 0;
/** What a test guest finds in their mail, for a talk that begins this many seconds from now. */
const invited = async (seconds = 86_400) => {
  const k = ++made, talk = `i-${k}`, booked = { contact: `p-${k}`, came_from: `o-${k}`, status: "booked", held_by: "video", starts_at: new Date(Date.now() + seconds * 1000).toISOString() };
  const [row] = done(await as("their-ai", change("contact", `p-${k}`, 0, { customer_type: "test", found_through: "introduced" }), change("outreach", `o-${k}`, 0, { contact: `p-${k}`, channel: "email", direction: "out", purpose: "invite", status: "waiting-for-yes" }), change("interview", talk, 0, booked), ["select consent_link($1) as s", [`o-${k}`]]));
  return { talk, link: `${origin}/agree#${String(row!["s"])}`, secret: String(row!["s"]) };
};
const keeps = (talk: string) => as("their-ai", ["insert into said (business, interview, about, words) values ('magnanimity', $1, 'transcript', 'TEST words')", [talk]]);
const answers = async (talk: string) => (await owner.query("select recorded, stored from consent where outreach = replace($1, 'i-', 'o-') order by n", [talk])).rows;
const opened = async (link: string): Promise<Page> => { const page = await (await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1280, height: 860 } })).newPage(); page.setDefaultTimeout(8000); await page.goto(link); await page.getByRole("heading", { name: "Before we talk" }).waitFor(); return page; };
const record = (page: Page) => page.getByRole("checkbox", { name: /You may record our talk/ }), keep = (page: Page) => page.getByRole("checkbox", { name: /You may keep what I say/ });
const save = (page: Page) => page.getByRole("button", { name: "Save my answer" }).click();
const says = (page: Page, words: string) => page.locator("#agree-now").filter({ hasText: words }).waitFor();
const picture = async (page: Page, name: string): Promise<void> => {
  if (!pictures) return;
  for (const [kind, viewport, colorScheme] of [["wide", { width: 1280, height: 860 }, "light"], ["phone", { width: 390, height: 844 }, "dark"]] as const) { await page.setViewportSize(viewport); await page.emulateMedia({ colorScheme }); await page.screenshot({ path: join(pictures, `${name}-${kind}.png`), fullPage: true }); }
};

describe("a guest says what may be kept of a talk", { concurrency: 1 }, () => {
  test("no box is ticked beforehand, not on the first visit and not after an answer", async () => {
    const g = await invited(), page = await opened(g.link);
    const unticked = async (when: string) => { assert.equal(await page.locator("input[type=checkbox]").count(), 2); for (const b of [record(page), keep(page)]) assert.equal(await b.isChecked(), false, `a box is ticked beforehand ${when}`); };
    await unticked("on the first visit"); await picture(page, "1-asked");
    assert.doesNotMatch(`${await page.title()} ${await page.locator("body").innerText()}`, /naive/i, "a guest is not told of Naive");
    assert.match(await page.locator("#agree").innerText(), /Magnanimity has invited you/); assert.doesNotMatch(await page.locator("#agree").innerText(), /\{business\}/);
    assert.equal(await keeps(g.talk), "no-consent", "opening the page is no answer");
    await record(page).check(); await keep(page).check(); await picture(page, "2-ticked"); await save(page);
    await says(page, "The talk may be recorded, and what you say may be kept."); await picture(page, "3-answered");
    done(await keeps(g.talk));
    await page.reload(); await says(page, "The talk may be recorded");
    await page.getByRole("button", { name: "Change my answer" }).click(); await unticked("after an answer");
  });

  test("with neither box ticked the answer is a no, and the database keeps nothing", async () => {
    const g = await invited(), page = await opened(g.link);
    await save(page); await says(page, "Nothing of the talk may be recorded or kept."); await picture(page, "4-neither");
    assert.deepEqual(await answers(g.talk), [{ recorded: false, stored: false }]); assert.equal(await keeps(g.talk), "no-consent");
  });

  test("after the talk began a box can be taken back, and cannot be added", async () => {
    const g = await invited(4), page = await opened(g.link);
    await keep(page).check(); await save(page); await says(page, "What you say may be kept.");
    await page.getByRole("button", { name: "Change my answer" }).click(); await record(page).check();
    await owner.query("select pg_sleep(4)"); await save(page); // the page was open since before the talk
    await page.getByRole("alert").filter({ hasText: "The talk has begun" }).waitFor();
    await page.getByRole("button", { name: "Change my answer" }).click(); await picture(page, "5-too-late");
    assert.equal(await record(page).isDisabled(), true); assert.equal(await keep(page).isDisabled(), false);
    await save(page); await says(page, "Nothing of the talk may be recorded or kept.");
    assert.deepEqual(await answers(g.talk), [{ recorded: false, stored: true }, { recorded: false, stored: false }]);
    assert.equal(await page.getByRole("button", { name: "Change my answer" }).isVisible(), false);
  });

  test("a wrong link shows nothing of anybody, and another site cannot answer for a guest", async () => {
    const page = await (await browser.newContext()).newPage(); page.setDefaultTimeout(8000);
    for (const secret of ["", "0".repeat(64)]) { await page.goto("about:blank"); await page.goto(`${origin}/agree#${secret}`); await page.getByRole("alert").filter({ hasText: "does not lead to an invitation" }).waitFor(); assert.doesNotMatch(await page.locator("main").innerText(), /Magnanimity/); }
    await picture(page, "6-wrong-link");
    const g = await invited(), send = (body: unknown, from: string) => fetch(`${origin}/api/agree`, { method: "POST", headers: { "content-type": "application/json", origin: from }, body: JSON.stringify(body) });
    assert.equal((await send({ secret: g.secret, recorded: true, stored: true }, "https://elsewhere.example")).status, 403);
    assert.equal((await send({ secret: g.secret, recorded: "yes", stored: true }, origin)).status, 400);
    assert.equal((await send({ secret: g.secret, stored: true }, origin)).status, 400, "a box that is not named is never taken for a yes");
    assert.deepEqual(await answers(g.talk), []);
  });

  test("the server stops while a guest answers: they are told, their ticks stay, and the same press works later", async () => {
    const g = await invited(), page = await opened(g.link); await record(page).check(); await keep(page).check();
    await running.dispose(); await save(page);
    await page.getByRole("alert").filter({ hasText: "try again" }).waitFor({ timeout: 15_000 }); await picture(page, "7-not-reached");
    assert.deepEqual([await record(page).isChecked(), await keep(page).isChecked()], [true, true]);
    running = serve(); await running.runPromise(Effect.void); await save(page); await says(page, "The talk may be recorded");
    assert.deepEqual(await answers(g.talk), [{ recorded: true, stored: true }]);
  });

  test("the server takes an answer and never says so: the guest is told, and the same press works", async () => {
    const g = await invited(), page = await opened(g.link); await keep(page).check();
    await page.route("**/api/agree", () => {}, { times: 1 }); await save(page);
    await page.getByRole("alert").filter({ hasText: "No answer came back" }).waitFor({ timeout: 15_000 });
    assert.equal(await keep(page).isChecked(), true); await save(page); await says(page, "What you say may be kept.");
    assert.deepEqual(await answers(g.talk), [{ recorded: false, stored: true }]);
  });

  test("two windows at once: the last answer counts, and the secret is in no log and no table", async () => {
    const g = await invited(), one = await opened(g.link), two = await opened(g.link);
    await keep(one).check(); await record(two).check(); await keep(two).check(); await Promise.all([save(one), save(two)]);
    await says(one, "may be kept"); await says(two, "may be kept");
    const all = await answers(g.talk); assert.equal(all.length, 2);
    await one.reload(); await says(one, (all[1] as { recorded: boolean }).recorded ? "The talk may be recorded" : "The talk may not be recorded");
    assert.doesNotMatch(heard.join("\n"), new RegExp(g.secret));
    assert.equal((await owner.query("select 1 from consent_link where token_sha256 = $1", [g.secret])).rowCount, 0);
  });
});
