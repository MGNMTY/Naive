#!/usr/bin/env node
// The founder's run: one person signs up to the platform on this machine, and their name and organization are records in
// their own boxes, read back after everything stopped and started. Then an assistant and a second computer connect, and every
// refusal is tried. It writes what was seen and typed, in order, with pictures of the page. Nothing in it is written by hand:
// each line comes from the terminal, the mailbox, the page or the stores as the run goes.
//
//   node packages/hosted/tests/founder-run.ts <folder>     writes transcript.md and the pictures to the folder
//
// Everything is invented, at example.com. The secret part of a page's address is left out.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "playwright-core";
import { newKeyPair } from "../../naive/src/core/signing.ts";
import { type Approved, foundBusiness, newBoxId, openBox, readHeaders, signedAct, type Signer } from "../../naive/src/interfaces/hosted/acts.ts";
import { actsStatement } from "../../naive/src/interfaces/hosted/approval.ts";
import { softPasskey } from "../../naive/src/interfaces/hosted/tests/passkey.ts";
import { runPromise } from "../../kernel/src/ports/run.ts";
import { TABLES } from "../src/accounts/tables.ts";
import { newAssistant } from "./assistant.ts";
import { actsIn, ADA, behind, boxesOf, calls, type Computer, cuts, keptOn, mailCount, mailRefuses, meOf, naive, newComputer, newDevice, opensPage, readMail, reads, readsIn, saysGone, saysMine, sessionOf, sessionPath, shownCode, shownPage, signerOf, signsUp, startWorld, storedFor, type Terminal, trouble } from "./person.ts";

const folder = process.argv[2];
if (!folder) { console.error("Usage: node packages/hosted/tests/founder-run.ts <folder>"); process.exit(2); }
mkdirSync(folder, { recursive: true });

const lines: string[] = [];
const now = (): string => new Date().toISOString();
const put = (...text: string[]): void => { lines.push(...text, ""); };
const hideLink = (text: string): string => text.replace(/(\/passkey#)\S+/g, "$1... (secret, left out)");
const part = (title: string): void => put(`## ${title}`);
const shows = (where: string, text: string): void => put(`**${where}**`, "```text\n" + hideLink(text).trimEnd() + "\n```");
/** What one try was answered, in one line. */
const answered = ({ status, body }: { status: number; body: Record<string, unknown> }): string => `${status} ${String(body["refused"] ?? body["why"] ?? "")}: ${String(body["message"] ?? JSON.stringify(body))}`;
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
const toPage = async (terminal: Terminal, address: string): Promise<void> => { terminal.types(await code(terminal, address)); await terminal.sees("Waiting for your passkey."); };

try {
  put("# One person signs up, and what they said is in their own boxes");
  put(`Made by \`node packages/hosted/tests/founder-run.ts\` on ${new Date().toISOString().slice(0, 10)}: the real Worker and the real boxes in Cloudflare's own runtime on one machine, with its D1, Durable Objects, R2 and Workers KV, the real command line and a real browser.`);
  put("Simulated: the machine (nothing here is Cloudflare's network, and one machine has no regions), the mail (the runtime writes each letter to a file), the finger on the sensor (Chromium's virtual authenticator, which signs as a phone would), and the people, who are invented. The boxes run with the tests' own switches beside them, which cut off storage and end an object at a step.");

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
  await browser.page.goto(shownPage(terminal));
  shows("The page the command line opened", await reads(browser.page, "Type the code from your command line"));
  await both(browser.page, "type-the-code");
  put(`Ada types the code that her terminal shows, \`${shownCode(terminal)}\`, and presses **Go on**.`);
  await opensPage(terminal, browser);
  shows("The page", await reads(browser.page, "Add your passkey"));
  await both(browser.page, "add-passkey");
  put("Ada presses **Add a passkey** and touches the sensor. Then the page says what the passkey is about to let in, and she touches it again.");
  await browser.page.getByRole("button", { name: "Add a passkey" }).click();
  shows("The page", await reads(browser.page, "Let your command line in?"));
  await both(browser.page, "let-in-the-command-line");
  await browser.page.getByRole("button", { name: "Use my passkey" }).click();
  shows("The page", await reads(browser.page, "Done"));
  await both(browser.page, "done");
  put("Her terminal shows the same letters, and asks. She types yes.");
  await saysMine(terminal, browser);

  part("3. Where the records are kept, name, country, time zone, organization");
  await terminal.sees("eu or us?"); terminal.types("");
  await terminal.sees("What is your name?"); terminal.types(ADA.name);
  await terminal.sees("Which country do you live in?"); terminal.types(ADA.country);
  await terminal.sees("Which time zone are you in?"); terminal.types("");
  await terminal.sees("What is your organization called?"); terminal.types(ADA.organization);
  await terminal.sees("Add a second passkey now");
  terminalShows(terminal);
  put("Ada types yes, and takes her phone. She opens the same address there and types the code.");
  terminal.types("yes");
  const phone = await newDevice(world, "phone");
  await terminal.sees("Waiting for your passkey."); await opensPage(terminal, phone);
  shows("The page, on her phone", await reads(phone.page, "Add a second passkey"));
  await both(phone.page, "second-passkey");
  await phone.page.getByRole("button", { name: "Add a passkey" }).click();
  shows("The page, on her phone, after the touch", await reads(phone.page, "Is the new passkey yours?"));
  await both(phone.page, "is-the-new-passkey-yours");
  put("On her laptop, where the first passkey is, she opens the address, types the same code, and touches that one.");
  await opensPage(terminal, browser); await reads(browser.page, "Is the new passkey yours?");
  await browser.page.getByRole("button", { name: "Use my passkey" }).click();
  await saysMine(terminal, browser);
  await terminal.ends();
  terminalShows(terminal);
  const session = sessionOf(laptop)!, me = await meOf(world, session), { person, space, organizations: [organization = ""] } = await boxesOf(world, laptop), ada = await signerOf(world, laptop);
  put("Each answer was an act her command line signed with a key it made, and each went into a box of hers before the next question.");

  part("4. Everything is stopped and started, and it is read back");
  await runPromise(world.platform.restart);
  /** Types one command, waits for it to end, and shows it. */
  const types = async (computer: Computer, who: string, ...args: string[]): Promise<string> => {
    const t = naive(world, computer, ...args); await t.ends();
    put(`${who} types \`naive ${args.join(" ")}\`.`); terminalShows(t);
    return t.screen();
  };
  put("The whole runtime was stopped, and started again over what it had stored.");
  const known = await types(laptop, "Ada", "whoami");
  const mine = await types(laptop, "Ada", "records", "founder-private", person);
  const theirs = await types(laptop, "Ada", "records", "venture", organization, "--in", organization);
  holds("her name, country and time zone are a record in her own space", mine.includes(ADA.name) && mine.includes(`"${ADA.country}"`) && mine.includes(ADA.zone));
  holds("her organization is a record in a box of its own", theirs.includes(ADA.organization) && organization !== space);
  holds("who she is and what she runs came from the boxes after the restart", known.includes(ADA.name) && known.includes(ADA.organization));
  const box = await storedFor(world, organization), [line = ""] = Object.values(box.objects);
  put(`What is stored for the organization, \`${organization}\`. Its first line, as it lies in R2 under \`${Object.keys(box.objects)[0]}\`, cut after 1,400 letters:`);
  put("```json\n" + JSON.stringify(JSON.parse(line), null, 1).slice(0, 1400) + "\n...\n```");
  shows("Its keys in Workers KV, each wrapped under the platform's master key", Object.entries(box.keys).map(([name, text]) => `${name}  ${text.slice(0, 70)}...`).join("\n"));
  shows("The tables of its own database, with their rows", Object.entries(box.tables).map(([name, rows]) => `${name}: ${rows.length}`).join("\n"));

  part("5. An assistant connects, and nothing is typed again");
  put(`Ada gives her assistant the address \`${origin}/mcp\`. It sends her to the browser. She is on her phone this time, and uses the passkey it has.`);
  const assistant = await newAssistant(world, "Desk Assistant");
  await phone.page.goto((await assistant.connects())!);
  shows("The page", await reads(phone.page, "An assistant wants to connect"));
  await both(phone.page, "assistant-passkey");
  put("Ada presses **Use my passkey** and touches the sensor.");
  await phone.page.getByRole("button", { name: "Use my passkey" }).click();
  shows("The page", await reads(phone.page, "Let this assistant in?"));
  await both(phone.page, "assistant-allow");
  put("Ada presses **Let it in** and touches the sensor, because that touch is what each of her boxes checks.");
  await phone.page.getByRole("button", { name: "Let it in" }).click();
  await assistant.isLetIn();
  const refresh = assistant.tokens()!.refresh_token!;
  const said = await assistant.uses("who_am_i") as Record<string, unknown>;
  shows("The assistant's tools", (await assistant.tools()).join("\n"));
  shows("who_am_i", JSON.stringify(said, null, 2));
  shows("my_organizations", JSON.stringify(await assistant.uses("my_organizations"), null, 2));
  shows("read_record, for the founder's record in the organization", JSON.stringify(await assistant.uses("read_record", { type: "founder", id: person, box: organization }), null, 2));
  holds("the assistant is the same account, reads the same records, and has no tool to write with", said["account"] === me.account && said["name"] === ADA.name && (await assistant.tools()).length === 3);

  part("6. A second computer gets a key of its own");
  const desk = newComputer(), deskTerminal = naive(world, desk, "sign-in");
  await toPage(deskTerminal, ADA.address); await opensPage(deskTerminal, phone);
  await phone.page.getByRole("button", { name: "Use my passkey" }).click();
  await deskTerminal.sees("Welcome,"); await deskTerminal.ends(); terminalShows(deskTerminal, "The second computer's terminal");
  holds("each computer has its own key", keptOn(desk).public_key !== keptOn(laptop).public_key);
  await types(desk, "Ada, on the second computer,", "sign-out");
  const keys = ((await readsIn(world, organization, "records/signing-key", ada, session)).body["records"] as { value: Record<string, unknown> }[]).map(({ value }) => value);
  shows("The signing keys the organization's box holds, after that sign-out", keys.map((k) => `${String(k["alg"])}  ${String(k["label"])}  ${String(k["status"])}${k["expires"] ? `, until ${String(k["expires"])}` : ""}`).join("\n"));
  holds("signing out ended that computer's key and no other", keys.filter((k) => k["status"] === "revoked").length === 1 && keys.length === 4);

  part("7. What is refused");
  put("### A wrong code, too many tries, an ended code, a used code");
  const other = newComputer();
  let t = naive(world, other, "sign-up");
  const right = await code(t, "bea@example.com");
  const wrong = String((Number(right) + 1) % 1_000_000).padStart(6, "0");
  for (let i = 0; i < 3; i++) { t.types(wrong); await t.sees("That code does not work."); }
  t.types(right); await t.sees("That code does not work.");
  await t.sees("The code (or press Enter for a new one):"); t.types("");
  const second = (await readMail(world, "bea@example.com", 1)).code;
  await database().prepare(`update "verification" set "expiresAt" = ?`).bind("2000-01-01T00:00:00.000Z").run();
  await t.sees("The code (or press Enter for a new one):"); t.types(second);
  await t.sees("That code does not work.");
  terminalShows(t, "Bea's terminal: three wrong codes, the right one too late, a new one, and that one after its five minutes");
  await t.sees("The code (or press Enter for a new one):"); t.types("");
  const third = (await readMail(world, "bea@example.com", 2)).code;
  await t.sees("The code (or press Enter for a new one):"); t.types(third);
  await t.sees("Waiting for your passkey."); await t.closes();
  const again = await calls(world, "/v1/sign-up/start", { body: { address: "bea@example.com", code: third, key: newKeyPair().publicKey, device: "a Mac" } });
  shows("The code that worked, sent a second time", JSON.stringify(again, null, 2));
  holds("a used code is refused", again.status === 422 && again.body["why"] === "wrong-code");

  put("### A person with Ada's mailbox and no passkey of hers");
  const thiefComputer = newComputer();
  const thief = await newDevice(world);
  t = naive(world, thiefComputer, "sign-in");
  await toPage(t, ADA.address);
  terminalShows(t, "The other person's terminal, after reading the code from Ada's mail");
  await opensPage(t, thief);
  await reads(thief.page, "Let your command line in?");
  await thief.page.getByRole("button", { name: "Use my passkey" }).click();
  await trouble(thief.page);
  shows("The page, after the button", await thief.page.locator("main").innerText());
  await both(thief.page, "mailbox-without-passkey");
  const round = await calls(world, "/passkey/add/options", { headers: { origin }, body: { link: shownPage(t).split("#")[1], typed: shownCode(t) } });
  shows("Going round the page, to add a passkey anyway", JSON.stringify(round, null, 2));
  holds("the mailbox alone opened nothing and added nothing", sessionOf(thiefComputer) === undefined && round.body["why"] === "has-passkey");

  put("### Another account's passkey, and a page sent to someone else");
  const eve = newComputer(); const eveDevice = await newDevice(world);
  const eveTerminal = naive(world, eve, "sign-up");
  await toPage(eveTerminal, "eve@example.com"); await opensPage(eveTerminal, eveDevice);
  await eveDevice.page.getByRole("button", { name: "Add a passkey" }).click();
  await reads(eveDevice.page, "Let your command line in?");
  await eveDevice.page.getByRole("button", { name: "Use my passkey" }).click();
  await saysMine(eveTerminal, eveDevice);
  await eveTerminal.sees("eu or us?"); await eveTerminal.closes();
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

  put("### A program on the same computer reads the page's address, and somebody who sees the code too is first");
  const fay = newComputer(), fays = await newDevice(world);
  t = naive(world, fay, "sign-up");
  await toPage(t, "fay@example.com");
  await fays.page.goto(shownPage(t)); await fays.page.getByLabel("The code").fill("AAAA-AAAA"); await fays.page.getByRole("button", { name: "Go on" }).click();
  shows("With the address and a guess", await trouble(fays.page));
  await both(fays.page, "address-without-the-code");
  await opensPage(t, fays); await fays.page.getByRole("button", { name: "Add a passkey" }).click();
  await reads(fays.page, "Let your command line in?"); await fays.page.getByRole("button", { name: "Use my passkey" }).click();
  await t.sees("Did you make it yourself"); t.types("no"); await t.ends(); terminalShows(t, "Fay's terminal, where a passkey appears that she did not make");
  holds("nobody was signed in, and that passkey counts for nothing", sessionOf(fay) === undefined && (await database().prepare(`select count(*) as n from "passkey" where "name" = 'waiting'`).bind().first<{ n: number }>())!.n === 0);

  put("### One connection asks for codes without a stop");
  const flood = await startWorld(10);
  try {
    const from = { "lab-from": "203.0.113.7" }, spelled = ["/v1/sign-up/code", "/v1/sign-up/code/", "/v1/sign-up/%63ode", "/v1//sign-up/code"], said = new Map<number, number>();
    for (let i = 0; i < 400; i++) { const { status } = await calls(flood, spelled[i % spelled.length]!, { body: { address: `flood${i}@example.com` }, headers: from }); said.set(status, (said.get(status) ?? 0) + 1); }
    shows("400 requests from one place, in four spellings of the path", [...said].map(([status, n]) => `${status}: ${n}`).join("\n"));
    const after = await calls(flood, "/v1/sign-up/code", { body: { address: "guy@example.com" }, headers: { "lab-from": "198.51.100.9" } });
    shows("A founder from another place, right after", JSON.stringify(after, null, 2));
    holds("the flood got ten codes, and the founder got one", said.get(200) === 10 && after.status === 200 && !("opens" in after.body));
  } finally { await flood.end(); }

  put("### A page left open too long");
  const slow = newComputer(); const slowDevice = await newDevice(world, "phone");
  t = naive(world, slow, "sign-up");
  await toPage(t, "slow@example.com");
  await opensPage(t, slowDevice); await reads(slowDevice.page, "Add your passkey");
  await database().prepare(`update "deviceCode" set "expiresAt" = ? where "status" = 'pending'`).bind("2000-01-01T00:00:00.000Z").run();
  await slowDevice.page.getByRole("button", { name: "Add a passkey" }).click();
  shows("The page, after its ten minutes", await trouble(slowDevice.page));
  await both(slowDevice.page, "page-ended");
  await t.ends(); terminalShows(t);

  put("### A mail that was not sent");
  await mailRefuses(world, "E_DAILY_LIMIT_EXCEEDED");
  t = naive(world, newComputer(), "sign-up");
  await t.sees("Your email address:"); t.types("cy@example.com"); await t.ends(); terminalShows(t, "Cloudflare answers E_DAILY_LIMIT_EXCEEDED");
  await mailRefuses(world, "");

  put("### A stolen session, and a stolen key");
  const thiefKey = newKeyPair(), thiefs = softPasskey(), site = { origin, domain: "localhost" };
  const letIn = (millis: number): Approved => { const full = actsStatement(thiefKey.publicKey, "a Mac", Date.now()), statement = { ...full, until: new Date(Date.now() + millis).toISOString() }; return { passkey: thiefs.publicKey, statement, assertion: thiefs.touched(statement, site) }; };
  const thiefSigns: Signer = { person, publicKey: thiefKey.publicKey, privateKeyPem: thiefKey.privateKeyPem };
  const renames = (by: Signer) => signedAct(organization, by, [{ node: `venture/${organization}`, seen: 1, set: { name: "Taken" } }], now());
  const path = `records/founder-private/${person}`, tried: string[] = [], refusedAll: boolean[] = [];
  const tries = async (what: string, told: Promise<{ status: number; body: Record<string, unknown> }>, rule: string): Promise<void> => { const one = await told; tried.push(`${what}\n    ${answered(one)}`); refusedAll.push(one.body["refused"] === rule); };
  await tries("Ada's session, and no signature: read her name", calls(world, `/b/${space}/${path}`, { session }), "unnamed");
  await tries("Ada's session, and the thief's own key: read her name", readsIn(world, space, path, thiefSigns, session), "not-in-this-business");
  await tries("Ada's session, and the thief's own key: rename her organization", actsIn(world, organization, renames(thiefSigns), session), "unsigned");
  await tries("Ada's session, and a passkey of the thief's: let his key in", actsIn(world, organization, openBox(organization, thiefSigns, letIn(3_600_000), now()), session), "approval");
  await tries("Ada's session, and her device's own approval: let the thief's key in", actsIn(world, organization, openBox(organization, thiefSigns, keptOn(laptop).approved, now()), session), "approval");
  const next = newBoxId("us");
  await tries("Ada's session, and a passkey of the thief's: found an organization as her", actsIn(world, next, foundBusiness(next, thiefSigns, letIn(3_600_000), { name: "Taken", country: "US", founder: ADA.name }, now()), session, "found"), "approval");
  await tries("Ada's device key, and no session: rename her organization", calls(world, `/b/${organization}/acts`, { body: renames(ada) }).then(({ status, body }) => ({ status, body })), "no-account");
  shows("Each try, and what the platform said", tried.join("\n"));
  holds("a stolen session wrote nothing and read nothing, and a stolen key without a session neither", refusedAll.every(Boolean));

  put("### A front that lies about who asks");
  tried.length = 0; refusedAll.length = 0;
  const lie = { "x-naive-account": me.account, authorization: `Bearer ${session}` };
  await tries("Straight to Ada's space, saying it is her account", behind(world, space, "GET", `/b/${space}/${path}`, lie), "unnamed");
  await tries("The same, with somebody else's signature under her name", behind(world, space, "GET", `/b/${space}/${path}`, { ...lie, ...readHeaders(space, path, thiefSigns, now()) }), "not-in-this-business");
  await tries("An act under her name, straight to her organization", behind(world, organization, "POST", `/b/${organization}/acts`, lie, renames(thiefSigns)), "unsigned");
  shows("What the boxes said", tried.join("\n"));
  holds("the boxes took nobody's word for who asks", refusedAll.every(Boolean));

  put("### Twelve hours later");
  const kept = keptOn(laptop);
  writeFileSync(sessionPath(laptop), JSON.stringify({ ...kept, approved: { ...kept.approved, statement: { ...kept.approved.statement, until: new Date(Date.now() - 1000).toISOString() } } }));
  put("The time in Ada's file is set back, as if her passkey's approval had run out. `tests/devices-test.ts` waits for a real one to run out, and the box refuses that key.");
  t = naive(world, laptop, "whoami"); await t.sees("Waiting for your passkey.");
  await opensPage(t, browser);
  await browser.page.getByRole("button", { name: "Use my passkey" }).click();
  await t.ends(); terminalShows(t);
  holds("she touched her passkey, and typed nothing", t.screen().includes(ADA.organization) && !t.screen().includes("email address"));

  put("### The second passkey goes");
  const listed = await types(laptop, "Ada", "passkey", "list"), phones = [...listed.matchAll(/^(\S+) {2}added/gm)].map((m) => m[1]!)[1]!;
  t = naive(world, laptop, "passkey", "remove", phones);
  shows("The page", await saysGone(t, browser)); await t.ends(); terminalShows(t, `Ada types \`naive passkey remove ${phones}\``);
  const left = await types(laptop, "Ada", "passkey", "list");
  t = naive(world, laptop, "passkey", "remove", /^(\S+) {2}added/m.exec(left)![1]!); await t.ends(); terminalShows(t, "She tries to remove the last one");
  holds("one passkey is left, and it stays", !left.includes(phones) && t.screen().includes("your only passkey"));
  const passkeysIn = async (box: string) => ((await readsIn(world, box, "records/signing-key", await signerOf(world, laptop), sessionOf(laptop)!)).body["records"] as { value: Record<string, unknown> }[]).filter(({ value }) => value["alg"] === "webauthn").map(({ value }) => String(value["status"])).sort().join();
  holds("each of her boxes was told by the passkey that is left", (await passkeysIn(space)) === "active,revoked" && (await passkeysIn(organization)) === "active,revoked");

  put("### Every database is lost");
  for (const object of [space, organization, "platform"]) await cuts(world, object, { empty: true });
  put("The databases of Ada's two boxes and of the platform's own object are emptied. Each takes its lines back from R2 before it answers anyone.");
  holds("she reads the same", (await types(laptop, "Ada", "whoami")) === known);

  put("### Another founder, at the same time");
  const { computer: hers } = await signsUp(world, { address: "dee@example.com", name: "Dee Example", country: "FR", zone: "Europe/Paris", organization: "Lamp Works", region: "eu" });
  await types(hers, "Dee", "whoami");
  const nosy = await types(hers, "Dee", "records", "founder-private", "--in", space);
  holds("Dee reads her own, and nothing of Ada's", nosy.includes("not") && !nosy.includes(ADA.name));

  put("### A stolen session, after sign-out");
  const last = sessionOf(laptop)!, before = (await calls(world, "/v1/me", { session: last })).status;
  await types(laptop, "Ada", "sign-out", "--everywhere");
  const copy = await calls(world, "/v1/me", { session: last });
  shows("A copy of her session, made before", JSON.stringify(copy, null, 2));
  const dees = sessionOf(hers)!, ended = await readsIn(world, space, path, ada, dees);
  shows("A copy of her device's key, sent through somebody else's session", answered(ended));
  const back = await assistant.connects();
  holds("the copy of the session worked before the sign-out and not after", before === 200 && copy.status === 401);
  holds("the copy of the key opens nothing", ended.status === 401);
  holds("the assistant is sent back to the person", back !== undefined);

  part("8. Nothing she said can be read in what is stored");
  const files = readdirSync(world.platform.kept, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => readFileSync(join(f.parentPath, f.name)));
  const words = [ADA.address, ADA.name, ADA.organization, ADA.zone, "Dee Example", "Lamp Works", session, last, refresh];
  put(`The run looked for ${words.length} things in every byte of the ${files.length} files that the database, the objects, R2 and the key store keep: both founders' names and organizations, an address, a time zone, and the sessions and the assistant's token as they were handed out.`);
  holds("none of them is there", words.every((word) => files.every((bytes) => !bytes.includes(word))));
  holds("the ids of the boxes are, so it looked in the right place", files.filter((bytes) => bytes.includes(organization)).length > 1);

  part("9. Every table of the accounts database after the run");
  put("The first row of each table, with long values cut. `tests/tables-test.ts` checks every row and every column.");
  type Row = Record<string, string | number | null>;
  const all = async (sql: string): Promise<Row[]> => (await (database().prepare(sql).bind() as unknown as { all: () => Promise<{ results: Row[] }> }).all()).results;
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
