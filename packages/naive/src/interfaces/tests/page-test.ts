// A person answers on Naive's page (../page/), run for real: the MCP server and the process 1.1.1 ask, the page is served
// from local Postgres, and Chromium opens it with a virtual passkey that stands in for a finger.
//   node packages/naive/src/interfaces/tests/page-test.ts [--pictures <folder>]
// The business is Magnanimity. Every person, and the second business one test needs, is a test and named so.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { PgClient } from "@effect/sql-pg";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { chromium, type Page } from "playwright-core";
import { NodeFs } from "../../core/effect/fs.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { type Founding, found, makeTables } from "../../store/postgres/tables.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { makePageTables } from "../page/tables.ts";

const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const wants = process.argv.indexOf("--pictures"), pictures = wants > 0 ? process.argv[wants + 1]! : null;
if (pictures) mkdirSync(pictures, { recursive: true });
const ENV = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|EXA_)/.test(k))), NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9", NAIVE_MODEL: "a-model" };
const ALL = ["read", "write", "approve"] as const;
const freePort = (): Promise<number> => new Promise((done) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address() as { port: number }; s.close(() => { done(port); }); }); });

const pg = await startPostgres(), here = "/opt/pw-browsers/chromium", running: ChildProcess[] = [];
const browser = await chromium.launch(existsSync(here) ? { executablePath: here } : { channel: "chrome" });
after(async () => { await browser.close(); for (const c of running) c.kill(); await new Promise((r) => setTimeout(r, 300)); pg.stop(); });

const FOUNDER = { id: "test-founder", name: "Test Founder", role: "founder", key: "test-key-founder", aiKey: "test-key-assistant" };
const MAGNANIMITY: Founding = {
  business: { id: "magnanimity", name: "Magnanimity" }, gated: [], rights: { founder: { "*": [...ALL] }, guest: { icp: ["read"] } },
  people: [FOUNDER, { id: "test-guest", name: "Test Guest", role: "guest", key: "test-key-guest" }],
};
const SECOND: Founding = {
  business: { id: "test-second", name: "A second business (test only)" }, gated: [], rights: { founder: { "*": [...ALL] } },
  people: [{ ...FOUNDER, key: "test-key-second", aiKey: "test-key-second-assistant" }],
};

/** One database with the page served from it, and everything a person or their assistant does beside the page. */
const world = async (businesses: readonly Founding[] = [MAGNANIMITY]) => {
  const db = await pg.database(), empty = mkdtempSync(join(tmpdir(), "naive-page-")), port = await freePort(), origin = `http://localhost:${port}`;
  await pg.sql(db, makeTables.pipe(Effect.andThen(Effect.forEach(businesses, found)), Effect.andThen(makePageTables), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const env = { ...ENV, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db), NAIVE_PAGE_URL: origin };
  const serve = async (): Promise<ChildProcess> => {
    const child = spawn(process.execPath, [at("../page/serve.ts"), "--port", String(port)], { env: { ...env, NAIVE_PAGE_DATABASE_URL: pg.url("naive_page", db), NAIVE_SIGN_IN_SECRET: "for-this-test-only-and-nowhere-else" }, stdio: ["ignore", "inherit", "inherit"] });
    running.push(child);
    for (let i = 0; i < 200; i++) { if (await fetch(origin).then((r) => r.ok, () => false)) return child; await new Promise((r) => setTimeout(r, 100)); }
    throw new Error("the page was not served in time");
  };
  let server = await serve();
  const runs = (file: string, args: readonly string[], key: string): Promise<string> => new Promise((done) => {
    const child = spawn(process.execPath, [at(file), ...args], { env: { ...env, NAIVE_KEY: key } }), heard: string[] = [];
    for (const s of [child.stdout, child.stderr]) s.setEncoding("utf8").on("data", (x: string) => heard.push(x));
    child.on("close", () => { done(heard.join("")); });
  });
  return {
    origin,
    restart: async () => { const over = new Promise((r) => server.once("close", r)); server.kill("SIGKILL"); await over; server = await serve(); },
    terminal: (args: readonly string[], key = FOUNDER.key) => runs("../cli/process.ts", [empty, ...args], key),
    link: (key: string) => runs("../page/first-passkey.ts", [], key),
    owner: <A extends object>(q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A>(q))),
    asPage: (q: string) => Effect.runPromise(Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe(q)).pipe(Effect.provide(PgClient.layer({ url: Redacted.make(pg.url("naive_page", db)), maxConnections: 1 })))),
    /** Magnanimity's harness: the real MCP server, holding the key of the founder's assistant. */
    harness: () => {
      const child = spawn(process.execPath, [at("../mcp/server.ts")], { env: { ...env, NAIVE_KEY: "test-key-assistant", MENTURA_WORKSPACE: empty }, stdio: ["pipe", "pipe", "inherit"] }), lines: Line[] = [];
      running.push(child);
      const send = (m: unknown): void => { child.stdin.write(`${JSON.stringify(m)}\n`); };
      createInterface({ input: child.stdout }).on("line", (l) => { const m = JSON.parse(l) as Line; lines.push(m); if (m.method === "elicitation/create") send({ jsonrpc: "2.0", id: m.id, result: { action: "accept" } }); });
      send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: { elicitation: { form: {}, url: {} } }, clientInfo: { name: "test", version: "0" } } });
      send({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "mentura_process", arguments: { venture: "magnanimity", process: "1.1.1" } } });
      const until = async (is: (_l: Line) => boolean): Promise<Line> => { for (let i = 0; i < 400; i++) { const l = lines.find(is); if (l) return l; await new Promise((r) => setTimeout(r, 100)); } throw new Error(`the harness was never told, after ${JSON.stringify(lines).slice(-1500)}`); };
      return { until, stop: () => { child.kill(); } };
    },
  };
};
type Line = { readonly id?: string | number; readonly method?: string; readonly params?: { readonly url?: string; readonly elicitationId?: string } };
type World = Awaited<ReturnType<typeof world>>;

/** A person's own browser. Its passkey is real, and Chromium keeps it. */
const browserOf = async (w: World, key: string | null) => {
  const context = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1280, height: 860 }, timezoneId: "America/New_York" }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  if (key !== null) await add(page, /http\S+/.exec(await w.link(key))![0]);
  return { page, context };
};
const add = async (page: Page, link: string): Promise<void> => { await page.goto(link); await page.getByRole("button", { name: "Add my passkey" }).click(); await page.getByRole("heading", { name: "Your passkey is added" }).waitFor(); };
const signIn = async (page: Page, url: string): Promise<void> => { await page.goto(url); await page.getByRole("button", { name: "Use my passkey" }).click(); await page.getByRole("button", { name: "Sign out" }).waitFor(); };
const picture = async (page: Page, name: string): Promise<void> => {
  if (!pictures) return;
  const size = page.viewportSize()!;
  for (const [kind, viewport, colorScheme] of [["wide", size, "light"], ["phone", { width: 390, height: 844 }, "dark"]] as const) {
    await page.setViewportSize(viewport); await page.emulateMedia({ colorScheme });
    await page.screenshot({ path: join(pictures, `${name}-${kind}.png`), fullPage: true });
  }
  await page.setViewportSize(size); await page.emulateMedia({ colorScheme: "light" });
};
const heading = (page: Page, name: string | RegExp) => page.getByRole("heading", { name, level: 1 }).waitFor();
const fillNeeded = async (page: Page, words: string): Promise<void> => { for (const x of await page.locator("#fields [required]").all()) { const label = await page.locator(`label[for="${await x.getAttribute("id")}"]`).innerText(); await x.fill(`TEST ONLY: ${words} ${label.toLowerCase()}`); } };
const SAVE = { name: "Save this and go on" };
/** What people themselves wrote. The request that named what was missing is closed by the same answer, so it is left out. */
const byPeople = (w: World) => w.owner<{ business: string; person: string }>("select business, person from version where via is null and type <> 'request'");
const firstQuestion = async (w: World, key?: string): Promise<string> => { const code = /Question (\w{5})\./.exec(await w.terminal(["1.1.1"], key))?.[1]; assert.ok(code, "process 1.1.1 asks something"); return `${w.origin}/q/${code}`; };

describe("a person answers on Naive's page", { concurrency: 3 }, () => {
  test("H-1: the link from the harness, a first passkey, the answer, and the harness hears that it is over", async () => {
    const w = await world(), h = w.harness(), url = (await h.until((l) => l.method === "elicitation/create")).params!.url!;
    const link = /http\S+/.exec(await w.link(FOUNDER.key))![0], { page } = await browserOf(w, null);
    await page.goto(link); await heading(page, "Add your passkey");
    assert.equal(page.url(), `${w.origin}/first`, "the secret leaves the address bar");
    await picture(page, "add-a-passkey");
    await add(page, link.replace("/first", "/first?")); // the same secret, opened afresh
    await page.goto(url); await heading(page, "Naive needs you");
    assert.doesNotMatch(await page.locator("body").innerText(), /Magnanimity|problem|customer/i, "nothing of the business before signing in");
    await picture(page, "sign-in");
    await page.getByRole("button", { name: "Use my passkey" }).click();
    await page.getByRole("button", SAVE).waitFor();
    await picture(page, "the-question");
    assert.equal((await byPeople(w)).length, 0, "signing in answers nothing");
    const box = page.locator("#fields textarea").last(); await box.fill("TEST ONLY: written before");
    await page.locator("#fields [required]").first().fill("");
    await page.getByRole("button", SAVE).click();
    await page.getByRole("alert").filter({ hasText: "Fill in" }).waitFor();
    assert.equal(await box.inputValue(), "TEST ONLY: written before", "what they wrote is still there");
    await picture(page, "something-is-missing");
    assert.equal((await w.owner("select 1 from sign_in.answer")).length, 0);
    const asked = await page.locator("#asks").innerText();
    await fillNeeded(page, "a made-up");
    await page.getByRole("button", SAVE).click();
    await heading(page, "Your answer is in");
    await picture(page, "answered");
    await h.until((l) => l.method === "notifications/elicitation/complete" && url.endsWith(`/${l.params!.elicitationId!}`));
    assert.deepEqual((await byPeople(w)).map((v) => v.person), [FOUNDER.id], "one record, written by the person");
    const [kept] = await w.owner<{ statement: { shown: { text: string }; person: string }; came: { is: string }; from: boolean }>('select statement, came, exists (select 1 from sign_in."session" s where s."id" = a.session and s."userId" = a.person) as from from sign_in.answer a');
    assert.equal(kept!.came.is, "taken"); assert.match(JSON.stringify(kept!.statement), /TEST ONLY: a made-up/); assert.equal(kept!.statement.shown.text, asked, "the question is kept as they saw it"); assert.ok(kept!.from, "and the sign-in it came from");
    // The second question, from the list, and then a no.
    await page.getByRole("link", { name: /Magnanimity/ }).first().click();
    await page.getByRole("button", { name: "I do not have it yet" }).click();
    await page.getByRole("heading", { level: 1 }).filter({ hasText: /Your answer is in|not used/ }).waitFor();
    await picture(page, "not-yet");
    h.stop();
  });

  test("H-8, H-24: a person it is not for sees one plain sentence, and so does a person who left", async () => {
    const w = await world(), url = await firstQuestion(w), guest = await browserOf(w, "test-key-guest"), founder = await browserOf(w, FOUNDER.key);
    await signIn(guest.page, url); await heading(guest.page, "Nothing here for you");
    const says = await guest.page.locator("body").innerText();
    await picture(guest.page, "not-for-this-person");
    await guest.page.goto(`${w.origin}/q/zzzzz`); await heading(guest.page, "Nothing here for you");
    assert.equal(await guest.page.locator("body").innerText(), says, "a real question and one that never was look the same");
    await signIn(founder.page, url); await founder.page.getByRole("button", SAVE).waitFor();
    await w.owner("do $$ begin insert into person values ('test-partner', 'Test Partner'); insert into member (business, person, role) values ('magnanimity', 'test-partner', 'founder'); update member set until = clock_timestamp() where person = 'test-founder'; end $$");
    await fillNeeded(founder.page, "too late"); await founder.page.getByRole("button", SAVE).click();
    await heading(founder.page, "Nothing here for you");
    assert.equal((await byPeople(w)).length, 0);
  });

  test("H-9: only a live sign-in answers: not after signing out, not after its end or an hour without use, also when the page was open before", async () => {
    const w = await world(), url = await firstQuestion(w), { page, context } = await browserOf(w, FOUNDER.key), kept = () => w.owner("select 1 from sign_in.answer");
    const press = async (): Promise<void> => { await page.getByRole("button", SAVE).click(); await page.getByRole("alert").filter({ hasText: "You are signed out" }).waitFor(); await heading(page, "Naive needs you"); assert.equal(await page.locator("#sign-out").isVisible(), false); assert.doesNotMatch(await page.locator("body").evaluate((b) => b.textContent ?? ""), /Magnanimity|problem|customer/i, "nothing of the business is left on the page, shown or hidden"); };
    await signIn(page, url); await page.getByRole("button", SAVE).waitFor(); await fillNeeded(page, "too late");
    const other = await context.newPage(); await other.goto(w.origin); await other.getByRole("button", { name: "Sign out" }).click(); await heading(other, "Naive needs you");
    await press(); await picture(page, "signed-out-meanwhile");
    await signIn(page, url); await page.getByRole("button", SAVE).waitFor(); await fillNeeded(page, "too late");
    await w.owner(`update sign_in."session" set "expiresAt" = clock_timestamp() - interval '1 second'`);
    await press();
    await signIn(page, url); await page.getByRole("button", SAVE).waitFor(); await fillNeeded(page, "too late");
    await w.owner(`update sign_in."session" set "updatedAt" = clock_timestamp() - interval '59 minutes'`);
    assert.equal(await page.evaluate(() => fetch("/api/questions").then((r) => r.status)), 200, "a use starts the hour again");
    assert.equal((await w.owner(`select 1 from sign_in."session" where "updatedAt" < clock_timestamp() - interval '1 minute' and "expiresAt" > clock_timestamp()`)).length, 0);
    await w.owner(`update sign_in."session" set "updatedAt" = clock_timestamp() - interval '61 minutes'`);
    await press();
    assert.equal((await byPeople(w)).length + (await kept()).length, 0);
  });

  test("H-9: no answer from another site, from an assistant's own key, or to another sight of the question, and one press counts once", async () => {
    const w = await world(), url = await firstQuestion(w), code = url.slice(-5), { page, context } = await browserOf(w, FOUNDER.key);
    await signIn(page, url); await page.getByRole("button", SAVE).waitFor();
    const [cookie] = (await context.cookies()).filter((c) => c.name.includes("session_token"));
    assert.ok(cookie!.httpOnly); assert.equal(cookie!.sameSite, "Strict");
    const { question, seen } = await page.evaluate(async (at) => (await (await fetch(`/api/questions/${at}`)).json()) as { question: { fields: { at: string }[] }; seen: string }, code);
    const body = { id: randomUUID(), answer: "yes", changes: question.fields.map((f) => [f.at, "TEST ONLY: words"]), why: null, seen };
    const send = (headers: Record<string, string>, said: object = body) => fetch(`${w.origin}/api/questions/${code}/answer`, { method: "POST", headers: { "content-type": "application/json", origin: w.origin, ...headers }, body: JSON.stringify(said) }).then((r) => r.status);
    const own = { cookie: `${cookie!.name}=${cookie!.value}` }, ai = "test-key-assistant";
    assert.equal(await send({ ...own, origin: "https://elsewhere.example" }), 403, "another site");
    assert.equal(await send({ authorization: `Bearer ${ai}` }), 401, "an assistant's key");
    assert.equal(await send({ cookie: `${cookie!.name}=${ai}` }), 401, "an assistant's key as a cookie");
    assert.equal(await send(own, { ...body, seen: "another sight" }), 409, "a question that changed");
    assert.equal((await w.owner("select 1 from sign_in.answer")).length, 0);
    assert.deepEqual(await Promise.all([send(own), send(own)]), [200, 200]);
    assert.equal(await send(own), 200, "and again later");
    assert.equal((await byPeople(w)).length, 1); assert.equal((await w.owner("select 1 from sign_in.answer")).length, 1);
    await assert.rejects(w.asPage(`insert into sign_in.answer (id, business, person, session, code, statement) select gen_random_uuid(), 'magnanimity', 'test-guest', "id", 'aaaaa', '{}' from sign_in."session"`), "the tables keep no answer of somebody whose sign-in it is not");
  });

  test("AP-5: a question that was answered in the terminal first takes nothing from the page", async () => {
    const w = await world(), url = await firstQuestion(w), { page } = await browserOf(w, FOUNDER.key), code = url.slice(-5);
    await signIn(page, url); await page.getByRole("button", SAVE).waitFor(); await fillNeeded(page, "the page's");
    const needs = await page.locator("#fields [required]").evaluateAll((xs) => xs.map((x) => (x as HTMLElement).dataset["at"]!));
    assert.match(await w.terminal(["yes", code, "--by", FOUNDER.id, ...needs.flatMap((k) => ["--set", `${k}=TEST ONLY: the terminal's ${k}`])]), /Your yes is recorded/);
    await page.getByRole("button", SAVE).click();
    await page.getByRole("alert").filter({ hasText: "answered or changed since" }).waitFor();
    await picture(page, "answered-elsewhere");
    assert.equal((await byPeople(w)).length, 1);
    assert.equal((await w.owner("select 1 from sign_in.answer")).length, 0);
  });

  test("H-13: one sign-in shows what waits in both of a person's businesses, and an answer goes to the one that asked", async () => {
    const w = await world([MAGNANIMITY, SECOND]), url = await firstQuestion(w);
    await firstQuestion(w, "test-key-second");
    const { page } = await browserOf(w, FOUNDER.key);
    await signIn(page, w.origin); await heading(page, "What waits for you");
    await page.getByRole("link", { name: /A second business/ }).first().waitFor();
    await picture(page, "two-businesses");
    await page.goto(url); await page.getByRole("button", SAVE).waitFor(); await fillNeeded(page, "a made-up");
    await page.getByRole("button", SAVE).click(); await heading(page, "Your answer is in");
    assert.deepEqual((await byPeople(w)).map((v) => v.business), ["magnanimity"]);
  });

  test("a first passkey: not for an assistant, once a link, and never a second one", async () => {
    const w = await world();
    assert.match(await w.link("test-key-assistant"), /only a person adds a passkey/);
    const link = /http\S+/.exec(await w.link(FOUNDER.key))![0], newer = /http\S+/.exec(await w.link(FOUNDER.key))![0], [one, two] = [await browserOf(w, null), await browserOf(w, null)];
    await one.page.goto(link); await one.page.getByRole("button", { name: "Add my passkey" }).click();
    await one.page.getByRole("alert").filter({ hasText: "used already" }).waitFor();
    await add(two.page, newer);
    await one.page.goto(newer.replace("/first", "/first?")); await one.page.getByRole("button", { name: "Add my passkey" }).click();
    await one.page.getByRole("alert").filter({ hasText: "used already" }).waitFor();
    await picture(one.page, "a-used-link");
    assert.match(await w.link(FOUNDER.key), /you have a passkey already/);
    assert.equal((await w.owner("select 1 from sign_in.passkey")).length, 1);
  });

  test("H-15: what an assistant wrote is read in full and turned down, and the run goes on by itself", async () => {
    // The model's answers are saved ones, for a market where the search finds nobody. TEST ONLY: they are no facts of Magnanimity's.
    const saved = JSON.parse(readFileSync(at("../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/fixtures/p1-1-1.json"), "utf8").replaceAll("steadfast", "magnanimity")) as { answers: Record<string, readonly string[]> }, file = join(mkdtempSync(join(tmpdir(), "naive-page-")), "saved.json");
    writeFileSync(file, JSON.stringify({ ...saved, answers: { ...saved.answers, identifyCompetitors: ["[]"], noneFound: [JSON.stringify([{ id: "competitors-none-found", status: "in-review", question: "TEST ONLY who serves this customer?", searches: [{ query: "TEST ONLY words", where: "https://example.com", on: "2026-12-16", results: 0 }], findings: [{ id: "none", statement: "TEST ONLY nobody was found", confidence: "low" }], conclusion: "TEST ONLY none", limitations: "TEST ONLY none" }])] } }));
    const w = await world(), rehearse = (...args: readonly string[]) => w.terminal([...args, "--fixtures", file]);
    await rehearse("1.1.1");
    type Open = { readonly code: string; readonly lacks?: { readonly later: string | null; readonly told?: true }; readonly asks: { readonly fill: readonly string[]; readonly record: { readonly id: string } } };
    let q: Open | undefined;
    for (let i = 0; i < 8; i++) {
      q = (JSON.parse(await rehearse("--json")) as { questions: readonly Open[] }).questions.find((x) => !x.lacks?.later && !x.lacks?.told);
      if (!q?.lacks) break;
      await (q.asks.record.id === "validation/interviews" ? rehearse("no", q.code, "--by", FOUNDER.id) : rehearse("yes", q.code, "--by", FOUNDER.id, ...q.asks.fill.flatMap((k) => ["--set", `${k}=${k === "name" ? "primary" : `TEST ONLY ${k}`}`])));
    }
    assert.equal(q?.asks.record.id, "competitors-none-found");
    const { page } = await browserOf(w, FOUNDER.key);
    await signIn(page, `${w.origin}/q/${q.code}`); await page.getByRole("button", { name: "Yes", exact: true }).waitFor();
    assert.match(await page.locator("#record").innerText(), /Searches, 1 of \d+\s+Query: [^]*Statement: TEST ONLY nobody was found/);
    await picture(page, "a-yes-or-no");
    await page.getByRole("button", { name: "No", exact: true }).click();
    await page.getByRole("heading", { level: 1 }).filter({ hasText: /Your answer is in/ }).waitFor({ timeout: 60_000 });
    await picture(page, "turned-down");
    const [kept] = await w.owner<{ statement: { answer: string }; came: { says: string } }>("select statement, came from sign_in.answer");
    assert.equal(kept!.statement.answer, "no"); console.log(`# it said: ${kept!.came.says}`);
    assert.ok(!(await w.terminal([])).includes(`Question ${q.code}.`), "it is not asked any more");
  });

  test("an answer whose server was stopped is not lost in silence", async () => {
    const w = await world(), url = await firstQuestion(w), { page } = await browserOf(w, FOUNDER.key), code = url.slice(-5);
    await signIn(page, url); await page.getByRole("button", SAVE).waitFor();
    // As a server that stopped between keeping an answer and its run would leave it.
    await w.owner(`insert into sign_in.answer (id, business, person, session, code, statement, at) values (gen_random_uuid(), 'magnanimity', 'test-founder', 'x', '${code}', '{}', clock_timestamp() - interval '4 minutes')`);
    await w.restart(); await page.reload();
    await page.getByRole("button", SAVE).waitFor(); await fillNeeded(page, "a made-up");
    await page.getByRole("button", SAVE).click(); await heading(page, "Your answer is in");
    assert.equal((await byPeople(w)).length, 1);
  });

  test("the server refuses other sites, other addresses, and whoever is not signed in, and naive_page reads no record", async () => {
    const w = await world(), post = (path: string, origin: string) => fetch(`${w.origin}${path}`, { method: "POST", headers: { "content-type": "application/json", origin }, body: "{}" }).then((r) => r.status);
    assert.equal(await post("/api/questions/aaaaa/answer", "https://elsewhere.example"), 403);
    assert.equal(await post("/api/questions/aaaaa/answer", w.origin), 401);
    assert.equal((await fetch(`${w.origin}/api/questions`)).status, 401);
    assert.equal((await fetch(`${w.origin}/api/auth/passkey/list-user-passkeys`)).status, 404);
    assert.match((await fetch(w.origin)).headers.get("content-security-policy")!, /default-src 'none'/);
    assert.deepEqual(await w.owner("select 1 from information_schema.role_table_grants where grantee = 'naive_page' and table_schema = 'public' union all select 1 from information_schema.role_table_grants where grantee = 'naive_app' and table_schema = 'sign_in'"), []);
  });
});
