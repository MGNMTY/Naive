// A person, for the tests and the founder's run: a terminal they type in, a mailbox they read, and a phone or computer
// with a browser and a passkey. Everything is the real thing but the person: the real command line in its own process,
// the real Worker, and a real browser whose passkeys are kept by Chromium's virtual authenticator, which signs as a
// phone would. Every address is invented, at example.com.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Exit, Scope } from "effect";
import { type Browser, type BrowserContext, chromium, type Page } from "playwright-core";
import { runPromise } from "../../kernel/src/ports/run.ts";
import type { Envelope } from "../../kernel/src/ports/timeline.ts";
import { type Approved, readHeaders, type Signer } from "../../naive/src/interfaces/hosted/acts.ts";
import type { Control, Stored } from "../../naive/src/interfaces/hosted/tests/lab.ts";
import { type LocalPlatform, startPlatform } from "../local/platform.ts";

const NAIVE = fileURLToPath(new URL("../../naive/src/interfaces/cli/naive.ts", import.meta.url));
/** The browser: where CHROMIUM says, else where this kind of machine keeps one. */
const CHROMIUM = [process.env["CHROMIUM"], "/opt/pw-browsers/chromium", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((path) => path && existsSync(path));

const until = async <A>(what: string, look: () => A | undefined | Promise<A | undefined>, seconds = 20): Promise<A> => {
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end) {
    const found = await look();
    if (found !== undefined) return found;
    await new Promise((r) => setTimeout(r, 40));
  }
  throw new Error(`waited ${seconds} seconds for ${what}`);
};

/** One test by a person. Without a browser it is skipped, and says so. */
export const personTest = (name: string, act: () => Promise<void>): void => void test(name, { skip: CHROMIUM ? false : "there is no Chromium on this machine: set CHROMIUM to its path" }, act);

/** The one world of a test file, started before its tests and ended after them. */
export const world = (): World => { if (!only) throw new Error("the platform did not start"); return only; };
let only: World | undefined;
export const oneWorld = (): void => {
  before(async () => { if (CHROMIUM) only = await startWorld(); });
  after(async () => { for (const close of open) await close(); await only?.end(); });
};

export type World = { readonly platform: LocalPlatform; readonly browser: Browser; readonly end: () => Promise<void> };

/** The platform and a browser, both running. */
export const startWorld = async (perMinute = 10_000): Promise<World> => {
  const scope = Effect.runSync(Scope.make());
  const platform = await runPromise(startPlatform({ perMinute, entry: new URL("./lab-worker.ts", import.meta.url) }).pipe(Effect.provideService(Scope.Scope, scope)));
  const browser = await chromium.launch({ executablePath: CHROMIUM! });
  return { platform, browser, end: async () => { await browser.close(); await Effect.runPromise(Scope.close(scope, Exit.void)); } };
};

/** The newest letter to an address, after the first `after` of them. */
export const readMail = (world: World, to: string, after = 0): Promise<{ subject: string; text: string; code: string }> =>
  until(`mail to ${to}`, async () => {
    const letter = (await Effect.runPromise(world.platform.letters)).filter((l) => l.to === to)[after];
    return letter && { subject: letter.subject, text: letter.text, code: /\b\d{6}\b/.exec(letter.text)![0] };
  });
export const mailCount = async (world: World, to: string): Promise<number> => (await Effect.runPromise(world.platform.letters)).filter((l) => l.to === to).length;

export type Computer = { readonly home: string; readonly opened: string };
/** A computer's own config home, and the program its command line opens addresses with. */
export const newComputer = (): Computer => {
  const home = mkdtempSync(join(tmpdir(), "naive-person-"));
  const opened = join(home, "opened");
  const opener = join(home, "open");
  writeFileSync(opened, "");
  writeFileSync(opener, `#!/bin/sh\nprintf '%s\\n' "$1" >> '${opened}'\n`, { mode: 0o700 });
  return { home, opened: opener };
};
/** The last address the command line opened. */
export const openedPage = (computer: Computer): Promise<string> => until("the command line to open a page", () => readFileSync(join(computer.home, "opened"), "utf8").trim().split("\n").at(-1) || undefined);
export const sessionPath = (computer: Computer): string => join(computer.home, "config", "platform-session.json");
export type Kept = { readonly session: string; readonly public_key: string; readonly private_key: string; readonly approved: Approved };
/** What this computer keeps of its sign-in. */
export const keptOn = (computer: Computer): Kept => JSON.parse(readFileSync(sessionPath(computer), "utf8")) as Kept;
export const sessionOf = (computer: Computer): string | undefined => (existsSync(sessionPath(computer)) ? (JSON.parse(readFileSync(sessionPath(computer), "utf8")) as { session: string }).session : undefined);

export type Terminal = {
  /** Everything on the screen, typed lines included. */
  readonly screen: () => string;
  /** Waits until a text is on the screen after what was seen before. */
  readonly sees: (text: string | RegExp) => Promise<string>;
  readonly types: (line: string) => void;
  /** Waits for the command to end, and gives its exit code. */
  readonly ends: () => Promise<number | null>;
  /** Closes the terminal window. */
  readonly closes: () => Promise<void>;
};

/** The terminals still open. A test that fails leaves its own, and the end of the file closes them. */
const open = new Set<() => Promise<void>>();
/** Runs one naive command as the person would. */
export const naive = (world: World, computer: Computer, ...args: string[]): Terminal => {
  const child = spawn(process.execPath, [NAIVE, ...args], {
    detached: true, cwd: computer.home,
    env: { PATH: process.env["PATH"], HOME: computer.home, TZ: "America/Chicago", NODE_NO_WARNINGS: "1", NAIVE_CONFIG_HOME: join(computer.home, "config"), NAIVE_PLATFORM_URL: world.platform.origin, BROWSER: computer.opened },
  });
  let screen = "";
  let seen = 0;
  for (const stream of [child.stdout, child.stderr]) stream.setEncoding("utf8").on("data", (d: string) => { screen += d; });
  const ended = new Promise<number | null>((r) => child.on("close", r));
  const closes = async () => { try { process.kill(-child.pid!, "SIGKILL"); } catch { /* it ended by itself */ } await ended; };
  open.add(closes);
  void ended.then(() => open.delete(closes));
  return {
    screen: () => screen,
    sees: (text) => until(`"${String(text)}" on the screen, which shows:\n${screen.slice(seen)}`, () => {
      const at = typeof text === "string" ? screen.indexOf(text, seen) : screen.slice(seen).search(text) + (screen.slice(seen).search(text) < 0 ? 0 : seen);
      if (at < seen || (typeof text !== "string" && screen.slice(seen).search(text) < 0)) return undefined;
      seen = at + (typeof text === "string" ? text.length : text.exec(screen.slice(seen))![0].length);
      return screen;
    }, 45).catch((e: Error) => { throw new Error(`${e.message}\nthe whole screen:\n${screen}`); }),
    types: (line) => { screen += `${line}\n`; seen = screen.length; child.stdin.write(`${line}\n`); },
    ends: () => ended,
    closes,
  };
};

type Credential = { credentialId: string; isResidentCredential: boolean; rpId?: string; privateKey: string; userHandle?: string; signCount: number };
export type Device = { readonly context: BrowserContext; readonly page: Page; readonly passkeys: () => Promise<Credential[]>; readonly give: (keys: Credential[]) => Promise<void> };

/** A phone or a computer with its own browser and its own passkeys. */
export const newDevice = async (world: World, kind: "phone" | "computer" = "computer"): Promise<Device> => {
  const context = await world.browser.newContext({ deviceScaleFactor: 2, viewport: kind === "phone" ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: kind === "phone", hasTouch: kind === "phone" });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  return {
    context, page,
    passkeys: async () => (await cdp.send("WebAuthn.getCredentials", { authenticatorId })).credentials,
    give: async (keys) => { for (const credential of keys) await cdp.send("WebAuthn.addCredential", { authenticatorId, credential }); },
  };
};

/** What the page shows now, as a person reads it. */
export const reads = async (page: Page, heading: string): Promise<string> => {
  await page.getByRole("heading", { name: heading }).waitFor({ timeout: 15_000 });
  return page.locator("main").innerText();
};
/** The trouble the page shows. */
export const trouble = async (page: Page): Promise<string> => { await page.locator("#trouble").waitFor({ timeout: 15_000 }); return page.locator("#trouble").innerText(); };

export type Who = { readonly address: string; readonly name: string; readonly country: string; readonly zone: string; readonly organization: string; readonly region?: "eu" | "us" };
export const ADA: Who = { address: "ada@example.com", name: "Ada Example", country: "US", zone: "America/Chicago", organization: "Kettle Works" };

/** Types the address and the mailed code, and waits for the page to be opened. */
export const provesMailbox = async (world: World, terminal: Terminal, address: string): Promise<void> => {
  const before = await mailCount(world, address);
  await terminal.sees("Your email address:");
  terminal.types(address);
  await terminal.sees("The code (or press Enter for a new one):");
  terminal.types((await readMail(world, address, before)).code);
  await terminal.sees("Waiting for your passkey.");
};
/** The last of what the terminal shows that looks like this. */
const last = (terminal: Terminal, looks: RegExp): string => { const found = [...terminal.screen().matchAll(looks)].at(-1)?.[1]; if (found === undefined) throw new Error(`the terminal shows nothing like ${looks}:\n${terminal.screen()}`); return found; };
/** The page the terminal shows, and the code it says to type there. */
export const shownPage = (terminal: Terminal): string => last(terminal, /(http\S+\/passkey#\S+)/g);
export const shownCode = (terminal: Terminal): string => last(terminal, /The page asks for this code: ([A-Z2-9]{4}-[A-Z2-9]{4})/g);
/** Opens the page of the terminal and types the code there, as somebody does who looks at both. */
export const opensPage = async (terminal: Terminal, { page }: Device): Promise<void> => {
  await page.goto(shownPage(terminal));
  await reads(page, "Type the code from your command line");
  await page.getByLabel("The code").fill(shownCode(terminal));
  await page.getByRole("button", { name: "Go on" }).click();
};
/** The terminal says which passkey was made, the page shows the same letters, and the person says that it is theirs. */
export const saysMine = async (terminal: Terminal, device: Device): Promise<string> => {
  await reads(device.page, "Done");
  const mark = await device.page.locator("#done-mark").innerText();
  await terminal.sees(`A passkey was made on the page: ${mark}`);
  await terminal.sees("Did you make it yourself"); terminal.types("yes");
  return mark;
};
/** Adds the first passkey on the page the command line opened, and then lets the command line in with it. */
export const addsPasskey = async (terminal: Terminal, device: Device): Promise<void> => {
  await opensPage(terminal, device);
  await device.page.getByRole("button", { name: "Add a passkey" }).click();
  await reads(device.page, "Let your command line in?");
  await device.page.getByRole("button", { name: "Use my passkey" }).click();
  await saysMine(terminal, device);
};
export const usesPasskey = async (terminal: Terminal, device: Device): Promise<void> => {
  await opensPage(terminal, device);
  await reads(device.page, "Let your command line in?");
  await device.page.getByRole("button", { name: "Use my passkey" }).click();
};
/** The new passkey on one device, and then the yes of an earlier one on another: the page is opened on both. */
export const addsSecond = async (terminal: Terminal, fresh: Device, had: Device): Promise<string> => {
  await terminal.sees("Waiting for your passkey.");
  await opensPage(terminal, fresh);
  await reads(fresh.page, "Add a second passkey");
  await fresh.page.getByRole("button", { name: "Add a passkey" }).click();
  await reads(fresh.page, "Is the new passkey yours?");
  await opensPage(terminal, had);
  await reads(had.page, "Is the new passkey yours?");
  await had.page.getByRole("button", { name: "Use my passkey" }).click();
  return saysMine(terminal, had);
};
/** Says with one passkey that another one goes. Gives what the page showed. */
export const saysGone = async (terminal: Terminal, by: Device): Promise<string> => {
  await terminal.sees("Waiting for your passkey.");
  await opensPage(terminal, by);
  const shown = await reads(by.page, "Remove this passkey?");
  await by.page.getByRole("button", { name: "Use my passkey" }).click();
  return shown;
};
/** Says no for now to the second passkey that is offered. */
export const skipsSecond = async (terminal: Terminal): Promise<void> => { await terminal.sees("Add a second passkey now"); terminal.types(""); };
/** Answers where the records are kept, the four questions about the person and the organization, and the offer of a second passkey. */
export const answers = async (terminal: Terminal, who: Who): Promise<void> => {
  await terminal.sees("eu or us?"); terminal.types(who.region ?? "");
  await terminal.sees("What is your name?"); terminal.types(who.name);
  await terminal.sees("Which country do you live in?"); terminal.types(who.country);
  await terminal.sees("Which time zone are you in?"); terminal.types(who.zone);
  await terminal.sees("What is your organization called?"); terminal.types(who.organization);
  await skipsSecond(terminal);
};
/** The whole sign-up, start to end. */
export const signsUp = async (world: World, who: Who, computer = newComputer(), device?: Device): Promise<{ computer: Computer; device: Device; terminal: Terminal }> => {
  const theirs = device ?? await newDevice(world);
  const terminal = naive(world, computer, "sign-up");
  await provesMailbox(world, terminal, who.address);
  await addsPasskey(terminal, theirs);
  await answers(terminal, who);
  await terminal.sees(`Welcome, ${who.name}.`);
  await terminal.ends();
  return { computer, device: theirs, terminal };
};

/** One call to the platform's API, as a program that is not the command line would make it. */
export const calls = async (world: World, path: string, options: { method?: string; session?: string; body?: unknown; headers?: Record<string, string> } = {}): Promise<{ status: number; body: Record<string, unknown> }> => {
  const response = await fetch(`${world.platform.origin}${path}`, {
    method: options.method ?? (options.body === undefined ? "GET" : "POST"),
    headers: { ...(options.body === undefined ? {} : { "content-type": "application/json" }), ...(options.session ? { authorization: `Bearer ${options.session}` } : {}), ...options.headers },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
  const text = await response.text();
  let body: Record<string, unknown>;
  try { body = JSON.parse(text) as Record<string, unknown>; } catch { body = { text }; }
  return { status: response.status, body };
};

export type Known = { readonly account: string; readonly space: { readonly box: string; readonly person: string; readonly state: string } | null };
/** What the platform itself knows of whoever holds this session. */
export const meOf = async (world: World, session: string): Promise<Known> => (await calls(world, "/v1/me", { session })).body as unknown as Known;
/** The person at this computer, as a program that copied their file would sign for them. */
export const signerOf = async (world: World, computer: Computer): Promise<Signer> => {
  const { session, public_key, private_key } = keptOn(computer);
  return { person: (await meOf(world, session)).space!.person, publicKey: public_key, privateKeyPem: private_key };
};
type Told = { readonly status: number; readonly body: Record<string, unknown> };
/** One signed read in a box, through the front. */
export const readsIn = (world: World, box: string, path: string, by: Signer, session: string): Promise<Told> => calls(world, `/b/${box}/${path}`, { session, headers: readHeaders(box, path, by, new Date().toISOString()) });
/** A record's value, or what the box said instead. */
export const valueIn = async (world: World, box: string, path: string, by: Signer, session: string): Promise<unknown> => { const { status, body } = await readsIn(world, box, `records/${path}`, by, session); return status === 200 ? (body["record"] as { value: unknown }).value : body["refused"]; };
/** One signed act, through the front. */
export const actsIn = (world: World, box: string, act: Envelope, session: string, to: "acts" | "found" = "acts"): Promise<Told> => calls(world, `/b/${box}/${to}`, { session, body: act });

/** A request put before an object itself, as a front that lies would. */
export const behind = (world: World, object: string, method: string, path: string, headers: Record<string, string>, body?: unknown): Promise<Told> =>
  calls(world, `/lab/${object}/behind`, { body: { behind: { method, path, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) } } });
/** Everything that is stored for an object: its database, its lines in R2, and its keys. */
export const storedFor = async (world: World, object: string): Promise<Stored> => (await calls(world, `/lab/${object}/stored`)).body as unknown as Stored;
export const cuts = async (world: World, object: string, what: Control): Promise<void> => { await calls(world, `/lab/${object}/control`, { body: what }); };
/** What the mail service refuses every letter with from now on, or nothing. */
export const mailRefuses = async (world: World, code: string): Promise<void> => { await fetch(`${world.platform.origin}/lab-mail`, { method: "POST", body: code }); };
/** The boxes of a person: their space, and the organizations it lists. */
export const boxesOf = async (world: World, computer: Computer): Promise<{ readonly person: string; readonly space: string; readonly organizations: readonly string[] }> => {
  const { session } = keptOn(computer), { space } = await meOf(world, session), by = await signerOf(world, computer);
  const own = await valueIn(world, space!.box, `workspace-founder/${by.person}`, by, session) as { ventures?: { venture: string }[] };
  return { person: by.person, space: space!.box, organizations: (own.ventures ?? []).map((v) => v.venture) };
};
