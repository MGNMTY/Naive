/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
// What a person keeps when something goes wrong on Naive's page (../page/): a reload, a sign-in that ends, a question that changes,
// a server that is away, a browser that cannot do what the page needs. A real Chromium opens the page, served from a real local
// Postgres, and a virtual passkey stands in for the finger. Every business and person here is a test and named so.
//   node packages/naive/src/interfaces/tests/page-when-it-goes-wrong-test.ts
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { chromium, type Page } from "playwright-core";
import { NodeFs } from "../../core/effect/fs.ts";
import { makePageTables } from "../page/tables.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { type Founding, found, makeTables } from "../../store/postgres/tables.ts";
import { startPostgres } from "../../store/postgres/test-server.ts";

const at = (path: string): string => fileURLToPath(new URL(`../${path}`, import.meta.url));
const ENV = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|EXA_)/.test(k))), NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9", NAIVE_MODEL: "a-model" };
const freePort = (): Promise<number> => new Promise((done) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address() as { port: number }; s.close(() => { done(port); }); }); });
const pg = await startPostgres(), here = "/opt/pw-browsers/chromium", running: ChildProcess[] = [];
const browser = await chromium.launch(existsSync(here) ? { executablePath: here } : {});

const KEY = "test-key-founder", HOSTILE = `<img src=x onerror="document.title='taken over'"> ${"W".repeat(90)}`;
const named = (name: string): Founding => ({ business: { id: "test-business", name }, gated: [], rights: { founder: { "*": ["read", "write", "approve"] } }, people: [{ id: "test-founder", name: "Test Founder", role: "founder", key: KEY }] });

/** One database, with the page served from it and one question of process 1.1.1 that waits. */
const world = async (called = "A business (test only)") => {
  const db = await pg.database(), empty = mkdtempSync(join(tmpdir(), "naive-screens-")), port = await freePort(), origin = `http://localhost:${port}`;
  await pg.sql(db, makeTables.pipe(Effect.andThen(found(named(called))), Effect.andThen(makePageTables), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  const env = { ...ENV, NAIVE_DATABASE_URL: pg.url("naive_app", db), NAIVE_JOBS_URL: pg.url("naive_jobs", db), NAIVE_PAGE_URL: origin };
  const serve = async (): Promise<ChildProcess> => {
    const child = spawn(process.execPath, [at("page/serve.ts"), "--port", String(port)], { env: { ...env, NAIVE_PAGE_DATABASE_URL: pg.url("naive_page", db), NAIVE_SIGN_IN_SECRET: "for-this-test-only-and-nowhere-else" }, stdio: ["ignore", "ignore", "ignore"] });
    running.push(child);
    for (let i = 0; i < 300; i++) { if (await fetch(origin).then((r) => r.ok, () => false)) return child; await new Promise((r) => setTimeout(r, 100)); }
    throw new Error("the page was not served in time");
  };
  let server = await serve();
  const runs = (file: string, args: readonly string[]): Promise<string> => new Promise((done) => {
    const child = spawn(process.execPath, [at(file), ...args], { env: { ...env, NAIVE_KEY: KEY } }), heard: string[] = [];
    for (const s of [child.stdout, child.stderr]) s.setEncoding("utf8").on("data", (x: string) => heard.push(x));
    child.on("close", () => { done(heard.join("")); });
  });
  const terminal = (...args: readonly string[]) => runs("cli/process.ts", [empty, ...args]);
  const code = /Question (\w{5})\./.exec(await terminal("1.1.1"))?.[1]; assert.ok(code, "process 1.1.1 asks something");
  return {
    origin, code, url: `${origin}/q/${code}`, terminal,
    stop: async () => { const over = new Promise((r) => server.once("close", r)); server.kill("SIGKILL"); await over; }, start: async () => { server = await serve(); },
    link: async () => /http\S+/.exec(await runs("page/first-passkey.ts", []))![0],
    owner: <A extends object>(q: string) => pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe<A>(q))),
    records: async () => (await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (s) => s.unsafe("select 1 from version where via is null and type <> 'request'")))).length,
  };
};
type World = Awaited<ReturnType<typeof world>>;
const browserOf = async (options: Parameters<typeof browser.newContext>[0] = {}) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, timezoneId: "America/New_York", ...options }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  page.setDefaultTimeout(12_000);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  return { context, page, cdp };
};
/** A founder who is signed in and has the question before them. */
const reading = async (w: World, options?: Parameters<typeof browserOf>[0]) => {
  const b = await browserOf(options);
  await b.page.goto(await w.link()); await b.page.getByRole("button", { name: "Add my passkey" }).click(); await b.page.getByRole("heading", { name: "Your passkey is added" }).waitFor();
  await b.page.goto(w.url); await b.page.getByRole("button", { name: "Use my passkey" }).click(); await b.page.getByRole("button", SAVE).waitFor();
  return b;
};
const SAVE = { name: "Save this and go on" }, TYPED = "TEST ONLY: what the founder wrote";
const boxes = (page: Page) => page.locator("#fields textarea, #fields select");
const type = async (page: Page, words = TYPED) => { for (const b of await page.locator("#fields textarea[required]").all()) await b.fill(words); };
const holds = (page: Page) => page.locator("#fields textarea").first().inputValue().catch(() => "no box");
const h1 = (page: Page) => page.locator("main > section:not([hidden]) h1").innerText();
const heading = (page: Page, name: string | RegExp) => page.getByRole("heading", { name, level: 1 }).waitFor({ timeout: 40_000 });
const alert = (page: Page) => page.getByRole("alert").innerText();

const sizes = (page: Page) => page.evaluate(() => ({ sideways: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll<HTMLElement>("button, a, textarea, select")].filter((e) => e.checkVisibility()).map((e) => ({ is: e.innerText.slice(0, 30) || e.id, h: Math.round(e.getBoundingClientRect().height) })).filter((x) => x.h < 24) }));

type Case = () => Promise<readonly (readonly [string, boolean, unknown?])[]>;
const cases: Record<string, Case> = {
  "read-out-loud": async () => {
    const w = await world(), { page } = await reading(w);
    const focus = await page.evaluate(() => document.activeElement?.tagName), title = await page.title(), named = await page.evaluate(() => [...document.querySelectorAll<HTMLTextAreaElement>("textarea, select")].filter((e) => e.checkVisibility()).every((e) => (e.labels?.[0]?.innerText ?? "") !== ""));
    await page.getByRole("button", SAVE).click(); const says = await page.getByRole("alert").innerText(), marked = await page.locator("#fields [aria-invalid=true]").count(), on = await page.evaluate(() => document.activeElement?.id ?? "");
    return [["the reader starts at the question", focus === "H1"], ["the window is named after it", /Naive$/.test(title) && title.length > 8, title], ["every box has its name", named], ["what is wrong is said out loud, by its name", /^Fill in /.test(says), says], ["and the box itself is marked, and the keyboard is put in it", marked > 0 && on.startsWith("field-"), { marked, on }]];
  },
  "words-from-a-business-are-only-words": async () => {
    const w = await world(HOSTILE), { page } = await reading(w), where = await page.locator("#where").innerText();
    return [["they are shown as they are", where.includes("<img src=x"), where.slice(0, 60)], ["and do nothing", !(await page.title()).includes("taken over") && await page.locator("main img").count() === 0], ["and a word with no end does not push the page aside", (await sizes(page)).sideways <= 0]];
  },
  "a-reload-keeps-what-was-typed": async () => { const w = await world(), { page } = await reading(w); await type(page); await page.reload(); await page.getByRole("button", SAVE).waitFor(); const got = await holds(page); return [["the words are still in the box", got === TYPED, got]]; },
  "a-question-that-changed-keeps-what-was-typed": async () => {
    const w = await world(), { page } = await reading(w); await type(page);
    const elsewhere = await w.terminal("no", w.code, "--by", "test-founder"); await page.getByRole("button", SAVE).click(); await page.getByRole("alert").waitFor(); await page.getByRole("button", SAVE).waitFor(); const got = await holds(page);
    return [["the person is told that it changed", /changed/.test(await alert(page)), await alert(page)], ["the old answer is not used", await w.records() === 0], ["and their words are still in the box", got === TYPED, { got, elsewhere: elsewhere.slice(0, 160) }]];
  },
  "a-sign-in-that-ends-while-they-type": async () => {
    const w = await world(), { page } = await reading(w); await type(page); await w.owner(`delete from sign_in."session"`);
    await page.getByRole("button", SAVE).click(); await heading(page, "Naive needs you"); const says = await alert(page); await page.getByRole("button", { name: "Use my passkey" }).click(); await page.getByRole("button", SAVE).waitFor(); const got = await holds(page);
    return [["they are asked to sign in again, at the same place", /passkey/.test(says), says], ["and their words are still in the box", got === TYPED, got]];
  },
  "a-server-that-is-away": async () => {
    const w = await world(), { page } = await reading(w); await type(page); await w.stop(); await page.getByRole("button", SAVE).click(); await page.getByRole("alert").waitFor(); const says = await alert(page), kept = await holds(page), can = await page.getByRole("button", SAVE).isEnabled();
    await w.start(); await page.getByRole("button", SAVE).click(); await heading(page, "Your answer is in");
    return [["it says so in plain words", /could not be reached/.test(says), says], ["the words stay in the box, and the button works again", kept === TYPED && can], ["and once it is back the same press goes through", await w.records() === 1]];
  },
  "a-server-that-goes-while-it-works": async () => {
    const w = await world(), { page } = await reading(w); await type(page);
    await page.route("**/answer", async (r) => { await r.fetch(); await w.stop(); await r.abort(); }); // the answer arrives, and what came of it does not
    await page.getByRole("button", SAVE).click(); await page.getByRole("alert").waitFor(); const says = await alert(page), shows = await h1(page); await w.start(); await page.waitForTimeout(8000); const later = await h1(page);
    return [["the answer is kept once", await w.records() === 1], ["the page does not go on saying that it works on it", later !== "Naive has your answer", { says, shows, later }]];
  },
  "a-new-question-comes-in-by-itself": async () => {
    const w = await world(), { page } = await reading(w); await w.terminal("no", w.code, "--by", "test-founder"); await page.goto(w.origin); await heading(page, "What waits for you"); const before = await page.locator("#more li").count();
    await w.owner("update member set role = role"); await page.route("**/api/questions", async (r) => { const got = await (await r.fetch()).json() as { more: unknown[] }; got.more = [...got.more, { code: "zzzzz", business: "TEST", process: "TEST", about: null, asks: "TEST ONLY: a question that came while the page was open" }]; await r.fulfill({ json: got }); });
    await page.waitForTimeout(15_000); const after = await page.locator("#more li").count();
    return [["a list that is left open shows it within 15 seconds", after === before + 1, { before, after }]];
  },
  "a-browser-with-no-passkeys": async () => { const w = await world(), { page } = await browserOf(); await page.addInitScript(() => { delete (window as { PublicKeyCredential?: unknown }).PublicKeyCredential; }); await page.goto(w.url); await heading(page, "Naive needs you"); const button = page.getByRole("button", { name: "Use my passkey" }); if (await button.count()) await button.click(); await page.waitForTimeout(1000); const says = await page.locator("main").innerText(); return [["it says that this browser cannot do it, and what to do", /browser/i.test(says), says]]; },
  "a-browser-that-runs-no-script": async () => { const w = await world(), { page } = await browserOf({ javaScriptEnabled: false }); await page.goto(w.url); const says = await page.locator("main").innerText(); return [["it says what is wrong", /script/i.test(says), says]]; },
  "a-long-text-is-not-cut-in-silence": async () => {
    const w = await world(), { page, cdp } = await reading(w), box = boxes(page).first(); await box.focus(); await cdp.send("Input.insertText", { text: "TEST ".repeat(2400) }); const kept = (await box.inputValue()).length, says = await page.locator("main").innerText();
    return [["12,000 letters are kept whole, or the page says that they were cut", kept === 12_000 || /10,000|too long/i.test(says), { kept }]];
  },
  "two-hundred-that-wait": async () => {
    const w = await world(), { page } = await reading(w); await page.route("**/api/questions", (r) => r.fulfill({ json: { is: "nothing", more: Array.from({ length: 200 }, (_, i) => ({ code: `t${i}`, business: i % 2 ? "TEST one" : "TEST two", process: "TEST a process", about: null, asks: `TEST ONLY: question ${i}` })) } }));
    await page.goto(w.origin); await page.locator("#more li").first().waitFor(); const got = { rows: await page.locator("#more li").count(), screens: await page.evaluate(() => Math.round(document.documentElement.scrollHeight / innerHeight)), finds: await page.locator("input, select").evaluateAll((all) => all.filter((e) => e.checkVisibility()).length) };
    return [["all of them are there", got.rows === 200], ["and a person can find one without reading them all", got.finds > 0, got]];
  },
};

describe("what a person keeps when something goes wrong", { concurrency: 3 }, () => {
  after(async () => { await browser.close(); for (const c of running) c.kill(); pg.stop(); });
  for (const [name, facts] of Object.entries(cases)) test(name.replaceAll("-", " "), async () => { for (const [says, is, got] of await facts()) assert.ok(is, `${says}: ${JSON.stringify(got)}`); });
});
