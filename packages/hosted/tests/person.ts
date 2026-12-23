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
  after(() => only?.end());
};

export type World = { readonly platform: LocalPlatform; readonly browser: Browser; readonly end: () => Promise<void> };

/** The platform and a browser, both running. */
export const startWorld = async (perMinute = 10_000): Promise<World> => {
  const scope = Effect.runSync(Scope.make());
  const platform = await runPromise(startPlatform({ perMinute }).pipe(Effect.provideService(Scope.Scope, scope)));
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
  return {
    screen: () => screen,
    sees: (text) => until(`"${String(text)}" on the screen, which shows:\n${screen.slice(seen)}`, () => {
      const at = typeof text === "string" ? screen.indexOf(text, seen) : screen.slice(seen).search(text) + (screen.slice(seen).search(text) < 0 ? 0 : seen);
      if (at < seen || (typeof text !== "string" && screen.slice(seen).search(text) < 0)) return undefined;
      seen = at + (typeof text === "string" ? text.length : text.exec(screen.slice(seen))![0].length);
      return screen;
    }).catch((e: Error) => { throw new Error(`${e.message}\nthe whole screen:\n${screen}`); }),
    types: (line) => { screen += `${line}\n`; seen = screen.length; child.stdin.write(`${line}\n`); },
    ends: () => ended,
    closes: async () => { try { process.kill(-child.pid!, "SIGKILL"); } catch { /* it ended by itself */ } await ended; },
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

export type Who = { readonly address: string; readonly name: string; readonly country: string; readonly zone: string; readonly organization: string };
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
/** Adds the first passkey on the page the command line opened. */
export const addsPasskey = async (computer: Computer, device: Device): Promise<void> => {
  await device.page.goto(await openedPage(computer));
  await device.page.getByRole("button", { name: "Add a passkey" }).click();
  await reads(device.page, "Done");
};
export const usesPasskey = async (computer: Computer, device: Device): Promise<void> => {
  await device.page.goto(await openedPage(computer));
  await device.page.getByRole("button", { name: "Use my passkey" }).click();
};
/** Answers the four questions about the person and the organization. */
export const answers = async (terminal: Terminal, who: Who): Promise<void> => {
  await terminal.sees("What is your name?"); terminal.types(who.name);
  await terminal.sees("Which country do you live in?"); terminal.types(who.country);
  await terminal.sees("Which time zone are you in?"); terminal.types(who.zone);
  await terminal.sees("What is your organization called?"); terminal.types(who.organization);
};
/** The whole sign-up, start to end. */
export const signsUp = async (world: World, who: Who, computer = newComputer(), device?: Device): Promise<{ computer: Computer; device: Device; terminal: Terminal }> => {
  const theirs = device ?? await newDevice(world);
  const terminal = naive(world, computer, "sign-up");
  await provesMailbox(world, terminal, who.address);
  await addsPasskey(computer, theirs);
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
