// Approving as people do it, end to end: an AI's own connection writes, a person's terminal lists, their browser asks their passkey.
// It writes what each of them saw, with pictures, and ends with 1 when something did not hold.
//   NAIVE_OWNER_URL=<...> node packages/naive/src/interfaces/approve/tests/walk.ts <folder>
// The passkeys are real ones, kept by Chromium's virtual authenticator, which stands in for a finger. The people are tests.
import { spawn } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { Effect, ManagedRuntime, Redacted } from "effect";
import { chromium, type Page } from "playwright-core";
import { TESTS } from "../local/local.ts";
import { aiKeyOf, keyOf, makeWorld, WorldServer } from "../local/world.ts";

const folder = process.argv[2], admin = process.env["NAIVE_OWNER_URL"];
if (!folder || !admin) { console.error("Usage: NAIVE_OWNER_URL=<...> node packages/naive/src/interfaces/approve/tests/walk.ts <folder>"); process.exit(2); }
mkdirSync(folder, { recursive: true });
const lines: string[] = [], put = (...t: string[]) => { lines.push(...t, ""); };
let failed = 0;
const holds = (what: string, is: boolean) => { if (!is) failed++; put(`${is ? "Holds" : "**DOES NOT HOLD**"}: ${what}`); console.log(`${is ? "ok  " : "FAIL"}  ${what}`); };
const block = (who: string, text: string) => put(`**${who}**`, `\`\`\`text\n${text.trim()}\n\`\`\``);

const w = await Effect.runPromise(makeWorld(admin, "naive_approve_walk", 4342)), server = ManagedRuntime.make(WorldServer(w));
await server.runPromise(Effect.void);
const browser = await chromium.launch(process.env["CHROMIUM"] ? { executablePath: process.env["CHROMIUM"] } : {});
const at = (path: string) => new URL(path, import.meta.url).pathname;

/** The AI of a person: the MCP connection as its own process. */
const aiOf = async (person: string) => {
  const child = spawn("node", [at("../../mcp/connect.ts")], { env: { ...process.env, NAIVE_ACCESS: aiKeyOf(person), NAIVE_DATABASE_URL: Redacted.value(w.app) }, stdio: ["pipe", "pipe", "inherit"] });
  const waits = new Map<number, (_m: { result?: { content?: { text: string }[]; tools?: { name: string }[] } }) => void>();
  let n = 0;
  createInterface({ input: child.stdout }).on("line", (l) => { const m = JSON.parse(l); waits.get(m.id)?.(m); });
  const ask = (method: string, params: unknown) => new Promise<Parameters<Parameters<typeof waits.set>[1]>[0]>((ok) => { waits.set(++n, ok); child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: n, method, params })}\n`); });
  await ask("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "walk", version: "1" } });
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`);
  return { tools: async () => (await ask("tools/list", {})).result!.tools!.map((t) => t.name), change: async (args: unknown) => (await ask("tools/call", { name: "change_record", arguments: args })).result!.content![0]!.text, stop: () => child.kill() };
};
/** A person's own browser, with their own passkey in it. */
const browserOf = async (person: string | null) => {
  const context = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1280, height: 900 }, timezoneId: "America/Chicago" }), page = await context.newPage(), cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  if (person) { await page.goto(`${w.origin}/local/passkey/${person}`); await page.getByRole("button").click(); await page.getByText("Added.").waitFor(); }
  return page;
};
let shot = 0;
const picture = async (page: Page, name: string) => {
  const n = String(++shot).padStart(2, "0"), size = page.viewportSize()!;
  block("The page", await page.locator("main").innerText());
  for (const [kind, viewport, colorScheme] of [["wide", size, "light"], ["phone", { width: 390, height: 844 }, "dark"]] as const) {
    await page.setViewportSize(viewport); await page.emulateMedia({ colorScheme });
    await page.screenshot({ path: join(folder, `${n}-${name}-${kind}.png`), fullPage: true });
  }
  await page.setViewportSize(size); await page.emulateMedia({ colorScheme: "light" });
  put(`![${name}, wide](${n}-${name}-wide.png) ![${name}, phone](${n}-${name}-phone.png)`);
};
/** `naive approve` as one person, in a real terminal or, for a program, without one. Opening the browser is written to a file. */
const bin = mkdtempSync(join(tmpdir(), "naive-walk-")), opened = join(bin, "opened");
writeFileSync(join(bin, "xdg-open"), `#!/bin/sh\necho "$1" >> ${opened}\n`); chmodSync(join(bin, "xdg-open"), 0o755);
const terminal = (key: string, args: string, real: boolean) => {
  const command = `node ${at("../../cli/naive.ts")} approve ${args}`, child = spawn(real ? "script" : "sh", real ? ["-qec", command, "/dev/null"] : ["-c", command], { env: { ...process.env, PATH: `${bin}:${process.env["PATH"]}`, NAIVE_APPROVE_URL: w.origin, NAIVE_ACCESS: key }, stdio: ["pipe", "pipe", "pipe"] });
  let screen = "";
  for (const s of [child.stdout, child.stderr]) s.on("data", (d) => { screen += String(d); });
  const ended = new Promise<number | null>((ok) => child.on("close", ok));
  return { screen: () => screen.replaceAll("\r", ""), types: (t: string) => child.stdin.write(`${t}\r`), ended, sees: async (t: string) => { for (let i = 0; i < 200; i++) { if (screen.includes(t)) return; await new Promise((ok) => setTimeout(ok, 50)); } throw new Error(`the terminal never said "${t}":\n${screen}`); } };
};
const links = () => (existsSync(opened) ? readFileSync(opened, "utf8").trim().split("\n") : []);
/** The nth link that a terminal opened in its person's browser. */
const opens = async (n: number): Promise<string> => { for (let i = 0; i < 100 && links().length < n; i++) await new Promise((ok) => setTimeout(ok, 50)); return links()[n - 1]!; };

try {
  put("# A person approves without the web app", "Written by `packages/naive/src/interfaces/approve/tests/walk.ts`. The organization is Magnanimity. **Every person and record here is a test**: nobody real decided or approved any of it.");
  const [ai, owner] = [await aiOf("test-strategist"), await browserOf("test-owner")];

  put("## 1. The strategist's AI writes a change, and it waits");
  const tools = await ai.tools();
  block("What the AI's connection can do", tools.join(", "));
  const [customer, competitor] = TESTS;
  block("The AI", await ai.change({ ...customer, base: 0, reads: [] }));
  holds("the AI's connection has no tool that approves", !tools.some((t) => /approve|decide/.test(t)));

  put("## 2. The owner runs `naive approve`, and answers on the page");
  const first = terminal(keyOf("test-owner"), "", true);
  await first.sees("Which one?"); first.types("1"); await first.sees("Waiting for your answer");
  await owner.goto(await opens(1));
  await owner.getByRole("button", { name: "Use my passkey" }).waitFor();
  await picture(owner, "sign-in");
  await owner.getByRole("button", { name: "Use my passkey" }).click();
  await owner.getByRole("button", { name: "Yes, approve it" }).waitFor();
  await picture(owner, "a-new-record");
  await owner.getByRole("button", { name: "Yes, approve it" }).click();
  await owner.getByText("Test Owner said yes").waitFor();
  await picture(owner, "approved");
  const code = await first.ended;
  block("The owner's terminal, from start to end", first.screen());
  holds("the terminal waited, and says that it is saved", code === 0 && first.screen().includes("Test Owner said yes, and it is saved."));

  put("## 3. The AI changes it, resting on another record, and the owner says no");
  await ai.change({ ...competitor, base: 0, reads: [{ type: "icp", id: "test-customer", n: 1 }] });
  block("The AI", await ai.change({ type: "icp", id: "test-customer", base: 1, value: { ...customer.value, who: "TEST ONLY: another made-up customer", jobs: ["TEST: the first job", "TEST: a third job"] }, reads: [] }));
  const second = terminal(keyOf("test-owner"), "2", true);
  await second.sees("Waiting for your answer");
  await owner.goto(await opens(2));
  await owner.getByRole("button", { name: "No, turn it down" }).waitFor();
  await owner.getByLabel("Why").fill("TEST: the first wording was better");
  await picture(owner, "a-change");
  await owner.getByRole("button", { name: "No, turn it down" }).click();
  await owner.getByText("Test Owner said no").waitFor();
  await picture(owner, "turned-down");
  await second.ended;
  block("The owner's terminal", second.screen());
  holds("already signed in, one touch was enough, and nothing was changed", second.screen().includes("Test Owner said no, so nothing was changed."));

  put("## 4. The owner's AI holds the owner's shell");
  const list = terminal(keyOf("test-owner"), "1", false);
  await list.ended;
  block("What it gets by running the same command with the owner's own key", list.screen());
  const link = /http:\S+\/approve\/\S+/.exec(list.screen())![0];
  holds("it gets the link to show to the owner", link.length > 0);
  const its = await browserOf(null);
  await its.goto(link);
  await its.getByRole("button", { name: "Use my passkey" }).click();
  await its.locator("#trouble").waitFor();
  await picture(its, "an-ai-opens-the-link");
  holds("in a browser of its own it sees nothing of the change", !(await its.locator("main").innerText()).includes("TEST ONLY"));
  const waits = await (await fetch(`${w.origin}/api/changes`, { headers: { authorization: `Bearer ${keyOf("test-owner")}` } })).json() as { draft: string }[];
  holds("the change still waits", waits.some((x) => link.endsWith(x.draft)));

  put("## 5. Links are forwarded: the customer's to an investor, who may not read customers, and the competitor's to the strategist");
  const investor = await browserOf("test-investor");
  await investor.goto(links()[0]!);
  await investor.getByRole("button", { name: "Use my passkey" }).click();
  await investor.getByRole("heading", { name: "Nothing here for you" }).waitFor();
  await picture(investor, "a-link-forwarded-to-an-investor");
  const strategist = await browserOf("test-strategist");
  await strategist.goto(link);
  await strategist.getByRole("button", { name: "Use my passkey" }).click();
  await strategist.getByText("Somebody else decides this").waitFor();
  await picture(strategist, "not-theirs-to-answer");
  holds("the strategist may read it, and has no button", !(await strategist.getByRole("button", { name: "Yes, approve it" }).isVisible()));
  ai.stop();
} catch (e) { failed++; put("**It stopped here**", String(e)); console.error(e); }
put(failed ? `${failed} did not hold.` : "Everything held.");
writeFileSync(join(folder, "transcript.md"), lines.join("\n"));
await browser.close(); await server.dispose();
process.exit(failed ? 1 : 0);
