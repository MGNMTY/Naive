// A founder with nothing signs up on Naive's page (../page/), run for real: the page is served from local Postgres and opened
// in Chromium with a virtual passkey that stands in for a finger. The process 1.1.1 that asks the first question is the real one.
//   node packages/naive/src/interfaces/tests/page-sign-up-test.ts [--pictures <folder>]
// The mail is a stand-in: the server prints each letter, and the test reads the code from there. Every person and business is a test one.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, Layer, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { chromium, type Page } from "playwright-core";
import { NodeFs } from "../../core/effect/fs.ts";
import { makeBegin } from "../../store/postgres/begin.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { Records, RecordsLive, type Session } from "../../store/postgres/records.ts";
import { makeTables } from "../../store/postgres/tables.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { makePageTables } from "../page/tables.ts";

const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const wants = process.argv.indexOf("--pictures"), pictures = wants > 0 ? process.argv[wants + 1]! : null;
if (pictures) mkdirSync(pictures, { recursive: true });
const ENV = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|EXA_)/.test(k))), NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9", NAIVE_MODEL: "a-model" };
const freePort = (): Promise<number> => new Promise((done) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address() as { port: number }; s.close(() => { done(port); }); }); });
const pg = await startPostgres(), here = "/opt/pw-browsers/chromium", running: ChildProcess[] = [];
const browser = await chromium.launch(existsSync(here) ? { executablePath: here } : {});
after(async () => { await browser.close(); for (const c of running) c.kill(); await new Promise((r) => setTimeout(r, 300)); pg.stop(); });

type Letter = { readonly to: string; readonly text: string };
/** An empty Naive, with the page served from it. Nobody is in it, and `letters` are the mails it sent. */
const world = async (mail: "terminal" | "none" = "terminal") => {
  const db = await pg.database(), port = await freePort(), origin = `http://localhost:${port}`, letters: Letter[] = [];
  await pg.sql(db, makeTables.pipe(Effect.andThen(makeBegin), Effect.andThen(makePageTables), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const env = { ...ENV, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db), NAIVE_PAGE_URL: origin, NAIVE_PAGE_DATABASE_URL: pg.url("naive_page", db), NAIVE_BEGIN_DATABASE_URL: pg.url("naive_begin", db), NAIVE_SIGN_IN_SECRET: "for-this-test-only-and-nowhere-else", ...(mail === "terminal" ? { NAIVE_MAIL: "terminal" } : {}) };
  let heard = "";
  const serve = async (): Promise<ChildProcess> => {
    const child = spawn(process.execPath, [at("../page/serve.ts"), "--port", String(port)], { env, stdio: ["ignore", "pipe", "inherit"] });
    running.push(child);
  child.stdout.setEncoding("utf8").on("data", (x: string) => {
    heard += x;
    for (let m = /--- a letter to (\S+) ---\n([^]*?)\n--- end ---\n/.exec(heard); m; m = /--- a letter to (\S+) ---\n([^]*?)\n--- end ---\n/.exec(heard)) { letters.push({ to: m[1]!, text: m[2]! }); heard = heard.slice(m.index + m[0].length); }
  });
  for (let i = 0; !(await fetch(origin).then((r) => r.ok, () => false)); i++) { if (i > 200) throw new Error("the page was not served in time"); await new Promise((r) => setTimeout(r, 100)); }
    return child;
  };
  let child = await serve();
  const letter = async (n: number): Promise<Letter> => { for (let i = 0; i < 100; i++) { const l = letters[n]; if (l) return l; await new Promise((r) => setTimeout(r, 50)); } throw new Error(`there is no letter ${n + 1}`); };
  return {
    origin, letters, letter,
    dies: async () => { const gone = new Promise((r) => child.once("exit", r)); child.kill("SIGKILL"); await gone; }, back: async () => { child = await serve(); },
    code: async (n: number): Promise<string> => { const c = /\b(\d{6})\b/.exec((await letter(n)).text)?.[1]; assert.ok(c, "the letter holds six digits"); return c; },
    owner: <A extends object>(q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A>(q))),
    url: (role: string) => pg.url(role, db),
    as: (role: string, q: string) => Effect.runPromise(sqlAs(role, db, q)),
    post: (path: string, body: unknown, from = origin) => fetch(`${origin}${path}`, { method: "POST", headers: { "content-type": "application/json", origin: from }, body: JSON.stringify(body) }).then(async (r) => ({ status: r.status, said: await r.json() as Record<string, unknown> })),
  };
};
const { PgClient } = await import("@effect/sql-pg");
/** What a role is told when it tries this. */
const sqlAs = (role: string, db: string, q: string) => Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe(q)).pipe(Effect.as("it worked"), Effect.catch((e) => Effect.succeed(String((e.reason.cause as { message?: string } | undefined)?.message))), Effect.provide(PgClient.layer({ url: Redacted.make(pg.url(role, db)), maxConnections: 1 }))) as Effect.Effect<string>;
type World = Awaited<ReturnType<typeof world>>;

const person = async (timezoneId = "America/Chicago") => {
  const context = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1000, height: 800 }, timezoneId }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  return { page, proves: (isUserVerified: boolean) => cdp.send("WebAuthn.setUserVerified", { authenticatorId, isUserVerified }) };
};
const heading = (page: Page, name: string | RegExp) => page.getByRole("heading", { name, level: 1 }).waitFor();
const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
const trouble = (page: Page, says: RegExp) => page.getByRole("alert").filter({ hasText: says }).waitFor();
let shot = 0;
const picture = async (page: Page, name: string): Promise<void> => {
  if (!pictures) return;
  const n = String(++shot).padStart(2, "0"), size = page.viewportSize()!;
  await page.screenshot({ path: join(pictures, `${n}-${name}-wide.png`) });
  await page.setViewportSize({ width: 390, height: 844 }); await page.screenshot({ path: join(pictures, `${n}-${name}-phone.png`), fullPage: true }); await page.setViewportSize(size);
};
const ADDRESS = "test-founder@example.com";
const askCode = async (w: World, page: Page, address = ADDRESS): Promise<void> => { await page.goto(`${w.origin}/sign-up`); await page.getByLabel("Your email address").fill(address); await press(page, "Mail me a code"); await heading(page, "Type the code from your mail"); };
const typeCode = async (page: Page, code: string): Promise<void> => { await page.getByLabel("The six digits").fill(code); await press(page, "Go on"); };
const about = async (page: Page, business = "Test Business"): Promise<void> => { await heading(page, "You and your business"); await page.getByLabel("First name").fill("Test"); await page.getByLabel("Last name").fill("Founder"); await page.getByLabel("What your business is called").fill(business); await press(page, "Go on"); };
/** A server that takes over from a dead one waits until that one's lock on the jobs has run out. */
const firstQuestion = (page: Page, timeout = 20_000) => page.getByRole("link", { name: /Test Business/ }).first().waitFor({ timeout });
/** Every question that was written twice with the same words. One that a further step asks gets a new version, with that step in its basis. */
const askedTwice = (w: World) => w.owner("select id, value::jsonb as asks from version where type = 'request' group by 1, 2 having count(*) > 1");
const businesses = (w: World) => w.owner<{ id: string; name: string }>("select id, name from business");

describe("a founder with nothing signs up", () => {
  test("from the page's address to the first question, answered", async () => {
    const w = await world(), { page } = await person();
    await page.goto(w.origin); await page.getByRole("link", { name: "Sign up" }).waitFor(); await picture(page, "the-page");
    await page.getByRole("link", { name: "Sign up" }).click();
    await heading(page, "What is your email address?"); await page.getByLabel("Your email address").fill(" Test-Founder@Example.com "); await picture(page, "address");
    await press(page, "Mail me a code"); await heading(page, "Type the code from your mail"); await picture(page, "code");
    assert.equal((await w.letter(0)).to, ADDRESS);
    assert.deepEqual(await businesses(w), [], "nothing of a business is written yet");
    await typeCode(page, await w.code(0));
    await heading(page, "You and your business");
    await page.getByLabel("First name").fill("Test"); await page.getByLabel("Last name").fill("Founder"); await page.getByLabel("What your business is called").fill("Test Business");
    const region = page.getByLabel("Where its records are kept"); assert.equal(await region.inputValue(), "us", "filled in from Chicago's time zone"); await picture(page, "you-and-your-business");
    await press(page, "Go on"); await heading(page, "Add your passkey"); await picture(page, "passkey");
    assert.deepEqual(await businesses(w), [], "nor before the passkey");
    await press(page, "Add my passkey"); await heading(page, "Your passkey is added"); await press(page, "Use my passkey");
    await heading(page, "What waits for you");
    const first = page.getByRole("link", { name: /Test Business/ }).first();
    await first.waitFor({ timeout: 60_000 }); await picture(page, "what-waits"); await first.click();
    await page.getByRole("button", { name: "Save this and go on" }).waitFor(); await picture(page, "first-question");

    const [v] = await w.owner<{ id: string; business: string; person: string; via: string | null; approved: boolean; value: Record<string, unknown> }>("select id, business, person, via, approved, value from version where type = 'venture'"), [b] = await businesses(w);
    assert.deepEqual([v!.id, v!.business, v!.via, v!.approved], [b!.id, b!.id, null, true]);
    assert.deepEqual([v!.value["name"], v!.value["phase"], v!.value["departments"], v!.value["timeZone"]], ["Test Business", "discovery", ["strategy", "products", "marketing-and-sales"], "America/Chicago"]);
    assert.deepEqual(await w.owner(`select name, email from sign_in."user" where id = '${v!.person}'`), [{ name: "Test Founder", email: ADDRESS }]);
    for (const x of await page.locator("#fields [required]").all()) await x.fill("TEST ONLY: a made-up answer");
    await press(page, "Save this and go on"); await heading(page, "Your answer is in");
    assert.equal((await w.owner("select 1 from version where via is null and type not in ('request', 'venture')")).length, 1, "the answer is kept as the founder's own");
    const left = await w.owner<{ n: number }>("select count(*)::int as n from access where until > clock_timestamp() + interval '13 hours'");
    assert.equal(left[0]!.n, 0, "no lasting key was made");
  });

  test("where the records are kept: filled in from the time zone, changed by the founder, and kept as they chose", async () => {
    const w = await world(), { page } = await person("Europe/Paris"), region = page.getByLabel("Where its records are kept");
    await askCode(w, page); await typeCode(page, await w.code(0)); await heading(page, "You and your business");
    assert.equal(await region.inputValue(), "eu");
    await region.selectOption("us"); await about(page); await press(page, "Add my passkey"); await heading(page, "Your passkey is added");
    assert.deepEqual(await w.owner("select region from sign_in.begun"), [{ region: "us" }]);
    const other = (await person("Europe/Paris")).page, address = "test-paris@example.com";
    await askCode(w, other, address); await typeCode(other, await w.code(1)); await about(other); await press(other, "Add my passkey"); await heading(other, "Your passkey is added");
    assert.deepEqual(await w.owner("select region from sign_in.begun order by region"), [{ region: "eu" }, { region: "us" }]);
  });

  test("right after signing up, a contract the founder's AI writes waits for the founder", async () => {
    const w = await world(), { page } = await person();
    await askCode(w, page); await typeCode(page, await w.code(0)); await about(page); await press(page, "Add my passkey"); await heading(page, "Your passkey is added");
    // Signing up gives no key that lasts, so the test gives the founder and their AI one, as the terminal's command would.
    for (const [key, via] of [["test-key", "null"], ["test-ai-key", "'their AI'"]]) await w.owner(`insert into access (token_sha256, business, person, via, until) select encode(sha256('${key}'), 'hex'), business, person, ${via}, now() + interval '1 hour' from member`);
    const as = <A, E>(key: string, work: (_r: typeof Records.Service, _who: Session) => Effect.Effect<A, E>) => Effect.runPromise(Effect.gen(function* () { const r = yield* Records; return yield* work(r, yield* r.connect(key)); }).pipe(Effect.provide(RecordsLive.pipe(Layer.provide(PgClient.layer({ url: Redacted.make(w.url("naive_app")), maxConnections: 1 }))))));
    const made = await as("test-ai-key", (r, who) => r.change(who, { type: "contract", id: "test-contract", base: 0, value: { id: "test-contract", title: "Test contract", counterparty: "test-party", contract_type: "supply" }, reads: [] }));
    assert.ok("waits" in made && made.asks, "it asks the founder"); assert.deepEqual(await as("test-key", (r, who) => r.list(who, "contract")), []);
    await as("test-key", (r, who) => r.decide(who, made.waits, true));
    assert.deepEqual((await as("test-key", (r, who) => r.list(who, "contract"))).map((c) => [c.id, c.approved]), [["test-contract", true]]);
  });

  test("a code: a wrong one is said, three end it, a new one ends the old, and one works once", async () => {
    const w = await world(), { page } = await person();
    await askCode(w, page); const right = await w.code(0), wrong = right === "000000" ? "000001" : "000000";
    await typeCode(page, wrong); await trouble(page, /not the code/); await picture(page, "a-wrong-code");
    await typeCode(page, wrong); await trouble(page, /not the code/);
    await typeCode(page, wrong); await trouble(page, /new code/);
    await typeCode(page, right); await trouble(page, /new code/);
    await press(page, "Mail me a new code"); const second = await w.code(1);
    await press(page, "Mail me a new code"); const third = await w.code(2);
    if (second !== third) { await typeCode(page, second); await trouble(page, /not the code/); }
    await typeCode(page, `${third.slice(0, 3)} ${third.slice(3)}`); await heading(page, "You and your business");
    const kept = JSON.stringify(await w.owner("select * from sign_in.coming"));
    for (const c of [right, second, third]) assert.ok(!kept.includes(c), "no code is kept in words");
  });

  test("an address that has an account gets a letter that says so, and the page tells a stranger nothing", async () => {
    const w = await world(), one = await person(), two = await person();
    await askCode(w, one.page); await typeCode(one.page, await w.code(0)); await about(one.page); await press(one.page, "Add my passkey"); await heading(one.page, "Your passkey is added");
    await askCode(w, two.page);
    assert.match((await w.letter(1)).text, /have an account/); assert.doesNotMatch((await w.letter(1)).text, /\d{6}/);
    for (const c of ["000000", "111111"]) { await typeCode(two.page, c); await trouble(two.page, /not the code/); }
    await typeCode(two.page, "222222"); await trouble(two.page, /new code/);
    assert.equal((await businesses(w)).length, 1);
  });

  test("a passkey that is turned down leaves nothing of a business, and the same person goes on", async () => {
    const w = await world(), { page, proves } = await person();
    await askCode(w, page); await typeCode(page, await w.code(0)); await about(page); await heading(page, "Add your passkey");
    await proves(false); await press(page, "Add my passkey"); await trouble(page, /No passkey was made/);
    assert.deepEqual([await businesses(w), await w.owner("select 1 from person")], [[], []]);
    await proves(true); await press(page, "Add my passkey"); await heading(page, "Your passkey is added");
    assert.equal((await businesses(w)).length, 1);
  });

  test("stopped after the business began and before the passkey was kept: the same address goes on, with one business", async () => {
    const w = await world(), { page } = await person();
    await askCode(w, page); await typeCode(page, await w.code(0)); await about(page); await press(page, "Add my passkey"); await heading(page, "Your passkey is added");
    await w.owner("delete from sign_in.passkey"); // As a server that died between the two would leave it.
    const again = (await person()).page;
    await askCode(w, again); await typeCode(again, await w.code(1)); await heading(again, "Add your passkey");
    await press(again, "Add my passkey"); await heading(again, "Your passkey is added"); await press(again, "Use my passkey");
    await again.getByRole("link", { name: /Test Business/ }).first().waitFor({ timeout: 60_000 });
    assert.equal((await businesses(w)).length, 1);
  });

  test("two windows with one address, both at the passkey: one account and one business", async () => {
    const w = await world(), two = [await person(), await person()];
    for (const [i, { page }] of two.entries()) { await askCode(w, page); await typeCode(page, await w.code(i)); await about(page, `Test Business ${i + 1}`); await heading(page, "Add your passkey"); }
    await Promise.all(two.map(({ page }) => press(page, "Add my passkey")));
    const came = await Promise.all(two.map(({ page }) => Promise.race([heading(page, "Your passkey is added").then(() => "in"), page.locator("#trouble:not([hidden])").waitFor().then(() => "told")])));
    assert.deepEqual(came.toSorted(), ["in", "told"]);
    assert.deepEqual([(await businesses(w)).length, (await w.owner('select 1 from sign_in."user"')).length, (await w.owner("select 1 from sign_in.passkey")).length], [1, 1, 1]);
  });

  test("no step can be left out, and no other site can take one", async () => {
    const w = await world(), { page } = await person();
    const NO = "a".repeat(64), id = "00000000-0000-4000-8000-000000000000";
    assert.equal((await w.post("/api/sign-up/code", { address: ADDRESS, instead: null }, "https://elsewhere.example")).status, 403);
    assert.equal((await w.post("/api/sign-up/code", { address: "no address", instead: null })).status, 400);
    assert.equal((await w.post("/api/sign-up/prove", { id, code: "123456" })).status, 409);
    assert.equal((await w.post("/api/sign-up/about", { secret: NO, name: "Test", business: "Test", zone: null, region: "us" })).status, 403);
    assert.equal((await w.post("/api/first", { secret: NO })).status, 403);
    // A code that was proved, with no name given: no passkey can be made on it.
    await askCode(w, page); const proof = page.waitForResponse((r) => r.url().endsWith("/api/sign-up/prove")); await typeCode(page, await w.code(0));
    const { secret } = await (await proof).json() as { secret: string };
    assert.equal((await w.post("/api/first", { secret })).status, 403);
    assert.equal((await w.post("/api/sign-up/about", { secret, name: "Test", business: "   ", zone: null, region: "us" })).status, 422);
    for (const region of ["mars", null]) assert.equal((await w.post("/api/sign-up/about", { secret, name: "Test", business: "Test", zone: null, region })).status, 400);
    assert.deepEqual(await businesses(w), []);
  });

  test("the page's own roles: one cannot begin a business or read who is coming, the other can do nothing but begin one", async () => {
    const w = await world();
    for (const q of ["select * from sign_in.coming", "select begin_business('x', 'X', 'p', 'P', 'k', null, interval '1 hour')", "select * from sign_in.take('x')", "insert into business (id, name) values ('x', 'X')"]) assert.match(await w.as("naive_page", q), /permission denied/, q);
    for (const q of ["select * from sign_in.coming", "insert into business (id, name) values ('x', 'X')", "insert into member (business, person, role) values ('x', 'p', 'founder')", 'select * from sign_in."user"', "select * from sign_in.keys('x', interval '1 hour')", "update role_right set can = 'approve'"]) assert.match(await w.as("naive_begin", q), /permission denied/, q);
    assert.match(await w.as("naive_app", "select begin_business('x', 'X', 'p', 'P', 'k', null, interval '1 hour')"), /permission denied/);
  });

  test("codes for one address are few, and one that cannot be mailed is said", async () => {
    const w = await world(), { page } = await person();
    for (let i = 0; i < 5; i++) assert.equal((await w.post("/api/sign-up/code", { address: "Test-Many@example.com", instead: null })).status, 200);
    await page.goto(`${w.origin}/sign-up`); await page.getByLabel("Your email address").fill("test-many@example.com"); await press(page, "Mail me a code"); await trouble(page, /in an hour/);
    assert.equal(w.letters.filter((l) => l.to === "test-many@example.com").length, 5);
    const closed = await world("none"); await page.goto(closed.origin); await heading(page, "Naive needs you");
    assert.equal(await page.getByRole("link", { name: "Sign up" }).count(), 0);
    assert.equal((await closed.post("/api/sign-up/code", { address: ADDRESS, instead: null })).status, 503);
  });

  test("the connection drops at a step: the page says so, and the same button works when it is back", async () => {
    const w = await world(), { page } = await person(), online = (is: boolean) => page.context().setOffline(!is);
    await page.goto(`${w.origin}/sign-up`); await page.getByLabel("Your email address").fill(ADDRESS);
    await online(false); await press(page, "Mail me a code"); await trouble(page, /could not be reached/);
    await online(true); await press(page, "Mail me a code"); await heading(page, "Type the code from your mail");
    await page.getByLabel("The six digits").fill(await w.code(0));
    await online(false); await press(page, "Go on"); await trouble(page, /could not be reached/);
    await online(true); await press(page, "Go on"); await about(page); await heading(page, "Add your passkey");
    await online(false); await press(page, "Add my passkey"); await trouble(page, /could not be reached/);
    await online(true); await press(page, "Add my passkey"); await heading(page, "Your passkey is added");
    assert.deepEqual([w.letters.length, (await businesses(w)).length], [1, 1]);
  });

  test("a code after its ten minutes and a proved address after its half hour open nothing", async () => {
    const w = await world(), { page } = await person(), late = () => w.owner("update sign_in.coming set until = clock_timestamp() - interval '1 second'");
    await askCode(w, page); await late(); await typeCode(page, await w.code(0)); await trouble(page, /new code/);
    await press(page, "Mail me a new code"); await typeCode(page, await w.code(1)); await about(page); await heading(page, "Add your passkey");
    await late(); await press(page, "Add my passkey"); await page.getByRole("alert").waitFor();
    assert.deepEqual([await businesses(w), await w.owner('select 1 from sign_in."user"')], [[], []]);
  });

  test("the first process starts once, however often and at once the page asks for it", async () => {
    const w = await world(), { page } = await person();
    await askCode(w, page); await typeCode(page, await w.code(0)); await about(page); await press(page, "Add my passkey"); await heading(page, "Your passkey is added");
    await page.route("**/api/sign-up/start", (r) => r.abort()); await press(page, "Use my passkey"); await heading(page, "What waits for you"); await page.unroute("**/api/sign-up/start");
    const said = await page.evaluate("Promise.all([1, 2, 3, 4, 5].map(() => fetch('/api/sign-up/start', { method: 'POST' }).then((r) => r.status)))") as number[];
    assert.deepEqual(said, [200, 200, 200, 200, 200]);
    await page.goto(w.origin); await firstQuestion(page); await page.waitForTimeout(3000); // Long enough for a second run to have asked again.
    assert.deepEqual([(await w.owner("select 1 from run")).length, await askedTwice(w)], [1, []]);
  });

  test("the server dies while the first process starts: the page opened again gets its questions", async () => {
    const w = await world(), { page } = await person();
    await askCode(w, page); await typeCode(page, await w.code(0)); await about(page); await press(page, "Add my passkey"); await heading(page, "Your passkey is added");
    // The first question is held back while it is being written, so the server always dies between the run and its question.
    await w.owner("create function held_back() returns trigger language plpgsql as $$ begin perform pg_sleep(60); return new; end $$");
    await w.owner("create trigger held_back before insert on version for each row when (new.type = 'request') execute function held_back()");
    await press(page, "Use my passkey"); await heading(page, "What waits for you");
    const writing = "select pid from pg_stat_activity where datname = current_database() and wait_event = 'PgSleep'";
    for (let i = 0; i < 500 && !(await w.owner(writing)).length; i++) await page.waitForTimeout(20);
    assert.equal((await w.owner("select 1 from run")).length, 1, "the run had begun");
    await w.dies(); await w.owner(`select pg_terminate_backend(pid) from (${writing}) held`); await w.owner("drop trigger held_back on version");
    const asked = (await w.owner("select 1 from version where type = 'request'")).length;
    assert.equal(asked, 0, "it died before the first question");
    await w.owner("update sign_in.begun set started = started - interval '3 minutes'"); // As if two minutes went by.
    await w.back(); await page.goto(w.origin); await firstQuestion(page, 60_000);
    assert.deepEqual([(await w.owner("select 1 from run where closed is null")).length, await askedTwice(w)], [1, []]);
  });
});
