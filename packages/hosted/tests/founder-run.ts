#!/usr/bin/env node
// The founder's run: one person signs up to the platform on this machine, connects an assistant, and then every refusal
// is tried. It writes what was seen and typed, in order, with pictures of the page. Nothing in it is written by hand:
// each line comes from the terminal, the mailbox or the page as the run goes.
//
//   node packages/hosted/tests/founder-run.ts <folder>     writes transcript.md and the pictures to the folder
//
// Everything is invented, at example.com. The secret part of a page's address is left out.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright-core";
import { TABLES } from "../src/accounts/tables.ts";
import { newAssistant } from "./assistant.ts";
import { ADA, calls, type Computer, mailCount, naive, newComputer, newDevice, openedPage, readMail, reads, sessionOf, startWorld, type Terminal, trouble } from "./person.ts";

const folder = process.argv[2];
if (!folder) { console.error("Usage: node packages/hosted/tests/founder-run.ts <folder>"); process.exit(2); }
mkdirSync(folder, { recursive: true });

const lines: string[] = [];
const put = (...text: string[]): void => { lines.push(...text, ""); };
const hideLink = (text: string): string => text.replace(/(\/passkey#[A-Z0-9]{2})\S+/g, "$1... (secret, left out)");
const part = (title: string): void => put(`## ${title}`);
const shows = (where: string, text: string): void => put(`**${where}**`, "```text\n" + hideLink(text).trimEnd() + "\n```");
let failed = 0;
const holds = (what: string, is: boolean): void => { if (!is) failed++; put(`${is ? "Holds" : "DOES NOT HOLD"}: ${what}`); };

const world = await startWorld();
const { origin, database } = world.platform;
let picture = 0;
const pictured = async (page: Page, name: string): Promise<void> => {
  const file = `${String(++picture).padStart(2, "0")}-${name}.png`;
  await page.screenshot({ path: join(folder, file), fullPage: true });
  put(`![${name.replaceAll("-", " ")}](${file})`);
};
/** Each page in the two sizes, wide and phone, from the same moment. */
const both = async (page: Page, name: string): Promise<void> => {
  const size = page.viewportSize()!;
  for (const [kind, viewport] of [["wide", { width: 1280, height: 800 }], ["phone", { width: 390, height: 844 }]] as const) { await page.setViewportSize(viewport); await pictured(page, `${name}-${kind}`); }
  await page.setViewportSize(size);
};
/** What a terminal showed since the last time it was read. */
const readers = new Map<Terminal, number>();
const terminalShows = (terminal: Terminal, where = "The terminal"): void => { const from = readers.get(terminal) ?? 0; shows(where, terminal.screen().slice(from)); readers.set(terminal, terminal.screen().length); };
const settles = () => new Promise((r) => setTimeout(r, 150));
const code = async (terminal: Terminal, address: string): Promise<string> => {
  const before = await mailCount(world, address);
  await terminal.sees("Your email address:"); terminal.types(address);
  await terminal.sees("The code (or press Enter for a new one):");
  return (await readMail(world, address, before)).code;
};
const toPage = async (terminal: Terminal, computer: Computer, address: string): Promise<string> => { terminal.types(await code(terminal, address)); await terminal.sees("Waiting for your passkey."); return openedPage(computer); };

try {
  put("# A founder signs up to the Naive platform");
  put(`Made by \`node packages/hosted/tests/founder-run.ts\` on ${new Date().toISOString().slice(0, 10)}, against the real Worker in Cloudflare's runtime on one machine, with a real D1 database, the real command line and a real browser. The passkeys are kept by Chromium's virtual authenticator, which signs as a phone would. The person, the addresses and the organizations are invented.`);

  part("1. Sign-up starts in the command line");
  const laptop = newComputer();
  const browser = await newDevice(world);
  const terminal = naive(world, laptop, "sign-up");
  put("Ada types `naive sign-up`.");
  await terminal.sees("Your email address:"); terminal.types(ADA.address);
  await terminal.sees("The code (or press Enter for a new one):");
  const letter = await readMail(world, ADA.address);
  shows(`The mail, "${letter.subject}"`, letter.text);
  terminal.types(letter.code);
  await terminal.sees("Waiting for your passkey.");
  terminalShows(terminal);

  part("2. The passkey is added on the one page");
  await browser.page.goto(await openedPage(laptop));
  shows("The page the command line opened", await reads(browser.page, "Add your passkey"));
  await both(browser.page, "add-passkey");
  put("Ada presses **Add a passkey** and touches the sensor.");
  await browser.page.getByRole("button", { name: "Add a passkey" }).click();
  shows("The page", await reads(browser.page, "Done"));
  await both(browser.page, "done");

  part("3. Name, country, time zone, organization");
  await terminal.sees("What is your name?"); terminal.types(ADA.name);
  await terminal.sees("Which country do you live in?"); terminal.types(ADA.country);
  await terminal.sees("Which time zone are you in?"); terminal.types("");
  await terminal.sees("What is your organization called?"); terminal.types(ADA.organization);
  await terminal.ends();
  terminalShows(terminal);
  const session = sessionOf(laptop)!;
  const me = (await calls(world, "/v1/me", { session })).body;

  part("4. An assistant connects, and nothing is typed again");
  put(`Ada gives her assistant the address \`${origin}/mcp\`. It sends her to the browser. She is on her phone this time, which holds the same passkey, as a synced one does.`);
  const phone = await newDevice(world, "phone");
  await phone.give(await browser.passkeys());
  const assistant = await newAssistant(world, "Desk Assistant");
  await phone.page.goto((await assistant.connects())!);
  shows("The page", await reads(phone.page, "An assistant wants to connect"));
  await both(phone.page, "assistant-passkey");
  put("Ada presses **Use my passkey** and touches the sensor.");
  await phone.page.getByRole("button", { name: "Use my passkey" }).click();
  shows("The page", await reads(phone.page, "Let this assistant in?"));
  await both(phone.page, "assistant-allow");
  put("Ada presses **Let it in**.");
  await phone.page.getByRole("button", { name: "Let it in" }).click();
  await assistant.isLetIn();
  const refresh = assistant.tokens()!.refresh_token!;
  const said = await assistant.whoAmI();
  shows("The assistant asks the tool who_am_i, and gets", JSON.stringify(said, null, 2));
  const who = naive(world, laptop, "whoami"); await who.ends();
  put("Ada types `naive whoami`."); terminalShows(who);
  holds("the assistant and the command line are the same account", said["account"] === me["account"]);

  part("5. What is refused");
  put("### A wrong code, too many tries, an ended code, a used code");
  const other = newComputer();
  let t = naive(world, other, "sign-up");
  const right = await code(t, "bea@example.com");
  const wrong = String((Number(right) + 1) % 1_000_000).padStart(6, "0");
  for (let i = 0; i < 3; i++) { t.types(wrong); await t.sees("That is not the code"); }
  t.types(right); await t.sees("tried too often");
  await t.sees("The code (or press Enter for a new one):"); t.types("");
  const second = (await readMail(world, "bea@example.com", 1)).code;
  await database.prepare(`update "verification" set "expiresAt" = ?`).bind("2000-01-01T00:00:00.000Z").run();
  await t.sees("The code (or press Enter for a new one):"); t.types(second);
  await t.sees("That code has ended");
  terminalShows(t, "Bea's terminal: three wrong codes, the right one too late, a new one, and that one after its five minutes");
  await t.sees("The code (or press Enter for a new one):"); t.types("");
  const third = (await readMail(world, "bea@example.com", 2)).code;
  await t.sees("The code (or press Enter for a new one):"); t.types(third);
  await t.sees("Waiting for your passkey."); await t.closes();
  const again = await calls(world, "/v1/sign-up/start", { body: { address: "bea@example.com", code: third } });
  shows("The code that worked, sent a second time", JSON.stringify(again, null, 2));
  holds("a used code is refused", again.status === 422 && again.body["why"] === "wrong-code");

  put("### A person with Ada's mailbox and no passkey of hers");
  const thiefComputer = newComputer();
  const thief = await newDevice(world);
  t = naive(world, thiefComputer, "sign-in");
  let page = await toPage(t, thiefComputer, ADA.address);
  terminalShows(t, "The other person's terminal, after reading the code from Ada's mail");
  await thief.page.goto(page);
  await reads(thief.page, "Use your passkey");
  await thief.page.getByRole("button", { name: "Use my passkey" }).click();
  await trouble(thief.page);
  shows("The page, after the button", await thief.page.locator("main").innerText());
  await both(thief.page, "mailbox-without-passkey");
  const round = await calls(world, "/passkey/add/options", { headers: { origin }, body: { link: page.split("#")[1] } });
  shows("Going round the page, to add a passkey anyway", JSON.stringify(round, null, 2));
  holds("the mailbox alone opened nothing and added nothing", sessionOf(thiefComputer) === undefined && round.body["why"] === "has-passkey");

  put("### Another account's passkey, and a page sent to someone else");
  const eve = newComputer(); const eveDevice = await newDevice(world);
  const eveTerminal = naive(world, eve, "sign-up");
  await eveDevice.page.goto(await toPage(eveTerminal, eve, "eve@example.com"));
  await eveDevice.page.getByRole("button", { name: "Add a passkey" }).click();
  await eveTerminal.sees("What is your name?"); await eveTerminal.closes();
  await thief.give(await eveDevice.passkeys());
  await thief.page.getByRole("button", { name: "Use my passkey" }).click();
  await thief.page.getByText("belongs to another account").waitFor();
  shows("Eve touches her own passkey on the page of Ada's account", await trouble(thief.page));
  await both(thief.page, "another-accounts-passkey");
  put("The page is still open, and Ada presses **This was not me**.");
  await thief.page.getByRole("button", { name: "This was not me" }).click();
  shows("The page", await reads(thief.page, "Nothing was signed in"));
  await t.ends(); await settles(); terminalShows(t, "The other person's terminal");
  holds("nobody was signed in", sessionOf(thiefComputer) === undefined);

  put("### A page left open too long");
  const slow = newComputer(); const slowDevice = await newDevice(world, "phone");
  t = naive(world, slow, "sign-up");
  page = await toPage(t, slow, "slow@example.com");
  await slowDevice.page.goto(page); await reads(slowDevice.page, "Add your passkey");
  await database.prepare(`update "deviceCode" set "expiresAt" = ? where "status" = 'pending'`).bind("2000-01-01T00:00:00.000Z").run();
  await slowDevice.page.getByRole("button", { name: "Add a passkey" }).click();
  shows("The page, after its ten minutes", await trouble(slowDevice.page));
  await both(slowDevice.page, "page-ended");
  await t.ends(); terminalShows(t);

  put("### A stolen session, after sign-out");
  const before = (await calls(world, "/v1/me", { session })).status;
  const out = naive(world, laptop, "sign-out", "--everywhere"); await out.ends(); put("Ada types `naive sign-out --everywhere`."); terminalShows(out);
  const copy = await calls(world, "/v1/me", { session });
  shows("A copy of her session, made before", JSON.stringify(copy, null, 2));
  const back = await assistant.connects();
  holds("the copy worked before the sign-out and not after", before === 200 && copy.status === 401);
  holds("the assistant is sent back to the person", back !== undefined);

  part("6. Every table of the accounts database after the run");
  put("The first row of each table, with long values cut. `tests/tables-test.ts` checks every row and every column.");
  type Row = Record<string, string | number | null>;
  const all = async (sql: string): Promise<Row[]> => (await (database.prepare(sql).bind() as unknown as { all: () => Promise<{ results: Row[] }> }).all()).results;
  for (const [table, columns] of Object.entries(TABLES)) {
    const rows = await all(`select * from "${table}"`);
    put(`**${table}**, ${rows.length} ${rows.length === 1 ? "row" : "rows"}`);
    if (rows.length === 0) continue;
    put(["| Column | May hold | First row |", "|---|---|---|", ...Object.entries(columns).map(([column, kind]) => {
      const value = rows[0]![column];
      const text = value === null || value === undefined || value === "" ? "(empty)" : `\`${String(value).replaceAll("|", "\\|").slice(0, 48)}${String(value).length > 48 ? "..." : ""}\``;
      return `| ${column} | ${kind} | ${text} |`;
    })].join("\n"));
  }
  const whole = JSON.stringify(await Promise.all(Object.keys(TABLES).map((table) => all(`select * from "${table}"`)))).toLowerCase();
  const forbidden = [ADA.address, ADA.name, ADA.organization, ADA.zone, "@example.com", "127.0.0.1", "mozilla", session, refresh];
  holds("no table holds an address anyone can read, a name, an organization, a time zone, a network address, a browser's name or a working session", forbidden.every((word) => !whole.includes(word.toLowerCase())));
  await assistant.quits();
} finally {
  writeFileSync(join(folder, "transcript.md"), `${lines.join("\n").trimEnd()}\n`);
  await world.end();
}
console.log(`${failed === 0 ? "Every line holds" : `${failed} lines do not hold`}. The run is in ${join(folder, "transcript.md")}, with ${picture} pictures.`);
process.exit(failed === 0 ? 0 : 1);
