// Whether the documents that the sourced rows of a function's register cite hold the headings that were noted from them.
//   node packages/naive/src/checks/check-document-sources.ts                opens what this change touches
//   node packages/naive/src/checks/check-document-sources.ts --none         opens nothing
//   node packages/naive/src/checks/check-document-sources.ts --all [<function>]   opens every source that a program can open
//   node packages/naive/src/checks/check-document-sources.ts --open <address>     says whether a program can open one address
//
// Where the machine has a proxy it is used: the check starts itself again with Node told to, and never goes past it.
//
// A row of a register (`document-contents.json`, one per function) with the basis `sourced` cites a published document.
// Beside the register stands `document-sources.json`: for each of those rows the address, the day it was opened, and at least
// three headings or field labels found there, word for word. Headings only: no passage of a source is copied here.
//
// test.ts names the functions' folder after the script. The script reads that folder anyway; the name is what makes the
// quick check run this step when only a register or its sources changed.
//
// It fails when:
//   - a sourced row has no entry, an entry is for another address than its row cites, or shows too little to look for;
//   - a source this change touches does not hold a heading noted from it, or is not there, or no site has its name;
//   - a source is a picture with no text and is not marked `by_hand`. A marked source is left to a person, and nothing here
//     proves what it says. It is asked for once all the same, and if it does open its headings have to be there. Those
//     entries may only shrink once a register is on main;
//   - a register has no sources and is not named in registers-without-sources.json, which may only shrink.
//
// It does not fail a pull request when this machine could not read a source (EE-783). With --all it does. The line then begins NOT OPENED HERE, and the source does not count as checked:
//   - its site gives no answer, or a server error, over several minutes;
//   - its site refuses programs, or answers with a page that asks a visitor to wait while it is verified. That is not got round;
//   - its site says that it is asked too often (status 429) until two minutes were spent waiting for it, or asks for a longer wait
//     than is left of them. Until then the check waits as long as the site asks for, or for pauses that grow where it names none. Each site is asked for one address at a time.
// Every night .github/workflows/document-sources.yml opens all sources again, and keeps an issue with what fails and what was not opened.
//
// A pull request opens only what it touches: a new register, or a row whose address, headings, mark, document or items differ
// from the ones on main. The merge queue and main open nothing.
//
// What it does not check: that a source is the best one to follow, that all of it was read, or that the contents of a row
// follow from it. It shows that the document is there and holds the headings noted for the row.

import { join } from "node:path";
import { Clock, Context, type Duration, Effect, Layer, Schedule, Semaphore } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http";
import { CannotRun } from "../core/effect/errors.ts";
import { Files, readJson } from "../core/effect/fs.ts";
import { runProcess } from "../core/effect/process.ts";
import { runMain } from "../core/effect/run.ts";
import { notRead, urlProblem } from "../engine/program/sources.ts";
import { localDate, now } from "../platform/clock.ts";
import { type Register, registersIn } from "./check-document-contents.ts";
import listed from "./registers-without-sources.json" with { type: "json" };
import { plain, sourceText } from "./source-text.ts";
import { FINDINGS_FLAG, findingsLine, foundAt } from "../../../effect-base/src/findings.ts";

const root = new URL("../../../..", import.meta.url).pathname;

/** Why a source is left to a person. A heading that was not found is never a reason. */
export const BY_HAND = ["refuses programs", "a picture, with no text in it"] as const;
export type ByHand = (typeof BY_HAND)[number];

/** What was read for one row: where, on which day, and the headings or field labels found there, word for word. */
export type Entry = {
  readonly activity: string;
  readonly url: string;
  /** The day it was opened, YYYY-MM-DD. */
  readonly opened: string;
  readonly headings: readonly string[];
  /** Set when the source is left to a person, because its site refuses programs or it is a picture. Nothing here proves what it says. */
  readonly by_hand?: ByHand;
};
/** `document-sources.json`, beside the register it belongs to. */
export type Sources = { readonly version: string; readonly note: string; readonly function: string; readonly entries: readonly Entry[] };

/** What came of asking for one address. */
export type Opened =
  | { readonly _tag: "Open"; readonly bytes: Uint8Array }
  /** The site answered that it does not let a program read this. It is not asked again and not got round. */
  | { readonly _tag: "Refuses"; readonly why: string }
  /** The site said that it is asked too often, and there was no time left to wait. It refuses nobody, and nothing was read. */
  | { readonly _tag: "TooOften"; readonly why: string }
  /** Nothing to read there. `silent` when the site gave no answer or a server error, which may be different a moment later, `mute` when it gave no
   *  answer at all, and `passed` when it was passed over, because its site was mute a moment before. */
  | { readonly _tag: "Missing"; readonly why: string; readonly silent?: boolean; readonly mute?: boolean; readonly passed?: boolean };
/** `anyway` asks once even when the site was silent or asked too often a moment before: a source left to a person is always asked for. */
export type OpenerShape = { readonly open: (url: string, anyway?: boolean) => Effect.Effect<Opened> };
export const Opener = Context.Service<"naive/checks/Opener", OpenerShape>("naive/checks/Opener");

/** Who asks: a plain name of its own, with nothing in it that a browser says of itself. */
const ASKS = "DocumentHeadingCheck/1.0";
/** The variables that name a machine's proxy. */
const PROXIES = ["http_proxy", "HTTP_PROXY", "https_proxy", "HTTPS_PROXY"] as const;
/** The switch that makes Node's own fetch use them. Without it Node goes past the proxy and says nothing. */
const USE_PROXY = "NODE_USE_ENV_PROXY";
/** How to get out: `go`, `restart` with Node told to use the machine's proxy, or `cannot`, when this Node has no such switch. Pure. */
export const wayOut = (env: Readonly<Record<string, string | undefined>>, knowsProxy: boolean): "go" | "restart" | "cannot" =>
  !PROXIES.some((name) => env[name]) ? "go" : !knowsProxy ? "cannot" : env[USE_PROXY] === "1" ? "go" : "restart";

/** The statuses with which a site says that programs may not read a page. */
const REFUSED: ReadonlySet<number> = new Set([401, 403, 451]);
/** The status with which a site says that it is asked too often. It asks for patience, and refuses nothing. */
const TOO_OFTEN = 429;
/** How many milliseconds a site asks to be left alone, from its Retry-After: a number of seconds, or a moment. Nothing there is 0. Pure. */
const leaveFor = (after: string | undefined, now: number): number => {
  const said = after?.trim() ?? "";
  const wait = /^\d+$/.test(said) ? Number(said) * 1000 : Date.parse(said) - now;
  return Number.isNaN(wait) ? 0 : Math.max(0, wait);
};
/**
 * How long the check waits, in milliseconds. For a site that is asked too often: its first pause, and the most for one site in all. `answer` is how long one question may take, and
 * `quiet` for how long after a site gave no answer at all its other addresses are not asked for. */
export type Patience = { readonly first: number; readonly most: number; readonly answer?: number; readonly quiet?: number };
const PATIENCE: Patience = { first: 5_000, most: 120_000 };
/** How long one question may take, in milliseconds. */
const ANSWER = 40_000;
/** For how long after a site gave no answer at all its other addresses are not asked for, in milliseconds. It is shorter than the first pause of `readEntries`. */
const QUIET = 35_000;
/** One site: whoever asks it holds its turn, and what was spent waiting for it. `closed` once the time for it is spent, and `mute` when it last gave no answer at all. */
type Site = { readonly turn: Semaphore.Semaphore; waited: number; pause: number; closed: boolean; mute: number };
/** The headers with which Amazon's and Cloudflare's guards say that they answered with a challenge for a person, not with the page. */
const CHALLENGED = ["x-amzn-waf-action", "cf-mitigated"] as const;
/** What a guard's own page says to a visitor in place of the document. Only looked for in a short page that holds none of the headings. */
const GUARD = /request is being verified|checking your browser|verify(ing)? (that )?you are (a )?human|just a moment\.\.\./i;
/** The most letters and digits such a page holds. */
const GUARD_HOLDS = 1_000;
const CHALLENGE = { _tag: "Refuses", why: "is there, and the site answers a program with a challenge that only a person can pass, so a person has to open it" } as const satisfies Opened;

/** Opens over the network. An address that does not answer is asked three times, a refusal once, and a site that is asked too often is waited for. */
export const openerThatWaits = (patience: Patience): Layer.Layer<"naive/checks/Opener"> => Layer.effect(Opener, Effect.gen(function* () {
  const client = (yield* HttpClient.HttpClient).pipe(HttpClient.mapRequest(HttpClientRequest.setHeader("user-agent", ASKS)));
  const once = Effect.fn("Opener.once")(function* (url: string) {
    const r = yield* client.get(url);
    if (r.status === TOO_OFTEN) return { _tag: "Later" as const, wait: leaveFor(r.headers["retry-after"], yield* Clock.currentTimeMillis) };
    if (REFUSED.has(r.status)) return { _tag: "Refuses", why: notRead(r.status) ?? "" } satisfies Opened;
    if (CHALLENGED.some((header) => r.headers[header] !== undefined)) return CHALLENGE;
    if (r.status >= 500) return yield* new CannotRun({ message: `it answered with status ${r.status}` });
    const no = notRead(r.status);
    if (no !== null) return { _tag: "Missing", why: no } satisfies Opened;
    const bytes = new Uint8Array(yield* r.arrayBuffer);
    return (r.status === 202 && bytes.length === 0 ? CHALLENGE : { _tag: "Open", bytes }) satisfies Opened;
  });
  /** A host name that nobody has is an answer: the address is wrong, and it is not asked for again after the long pauses. A name server that gives no answer says something else. */
  const noSuchHost = (e: unknown): boolean => {
    for (let at = e; at instanceof Error || (typeof at === "object" && at !== null); at = "reason" in at ? at.reason : "cause" in at ? at.cause : null) if ("code" in at && at.code === "ENOTFOUND") return true;
    return false;
  };
  const answered = (url: string) => once(url).pipe(
    Effect.timeout(patience.answer ?? ANSWER),
    Effect.retry({ times: 2, schedule: Schedule.exponential("300 millis") }),
    Effect.catch((e) => Effect.succeed(noSuchHost(e) ? { _tag: "Missing", why: "is not there: no site has this name" } satisfies Opened : { _tag: "Missing", why: `does not answer, asked three times: ${e.message}`, silent: true, mute: !(e instanceof CannotRun) } satisfies Opened)),
  );
  const sites = new Map<string, Site>();
  const siteOf = (url: string): Site => {
    const name = URL.canParse(url) ? new URL(url).host : url;
    const site = sites.get(name) ?? { turn: Semaphore.makeUnsafe(1), waited: 0, pause: patience.first, closed: false, mute: -Infinity };
    sites.set(name, site);
    return site;
  };
  const tooOften = { _tag: "TooOften", why: `was not opened: its site says that it is asked too often (status ${TOO_OFTEN}), and the check waits no longer than ${patience.most / 1000} seconds for one site. Run it again later` } as const satisfies Opened;
  /** Asks until the site gives an answer or the time for it is spent. The turn is held, so nobody else asks it meanwhile. */
  const patiently = Effect.fn("Opener.patiently")(function* (url: string, site: Site, anyway: boolean) {
    if (anyway && site.closed) {
      const r = yield* answered(url);
      return r._tag === "Later" ? tooOften : r;
    }
    if (!anyway && (yield* Clock.currentTimeMillis) - site.mute < (patience.quiet ?? QUIET)) return { _tag: "Missing", why: "was not asked for: its site gave no answer a moment ago", silent: true, passed: true } satisfies Opened;
    while (!site.closed) {
      const r = yield* answered(url);
      if (r._tag === "Missing" && "mute" in r && r.mute) site.mute = yield* Clock.currentTimeMillis;
      if (r._tag !== "Later") { site.pause = patience.first; return r; }
      // What the site asks for is waited for as it says. Where it names nothing the pause is our own, cut to the time that is left.
      const left = patience.most - site.waited;
      const wait = r.wait > 0 ? r.wait : Math.min(site.pause, left);
      if (left <= 0 || wait > left) { site.closed = true; break; }
      yield* Effect.sleep(wait);
      site.waited += wait;
      if (r.wait === 0) site.pause *= 2;
    }
    return tooOften;
  });
  return { open: (url, anyway = false) => { const site = siteOf(url); return site.turn.withPermit(patiently(url, site, anyway)); } };
})).pipe(Layer.provide(FetchHttpClient.layer));
export const OpenerLive: Layer.Layer<"naive/checks/Opener"> = openerThatWaits(PATIENCE);

/** The list of registers with no `document-sources.json` yet. */
type Without = { readonly says: string; readonly functions: readonly string[] };
const WITHOUT_AT = "packages/naive/src/checks/registers-without-sources.json";
/** That list in this repository. It may only shrink. */
export const WITHOUT: Without["functions"] = listed.functions;

/** The functions that joined the list since the base. A base that has no such list is from before the check. Pure. */
const joined = (before: Without | null, now: readonly string[]): readonly string[] =>
  before === null ? [] : now.filter((f) => !before.functions.includes(f)).map((f) => `${f} joined ${WITHOUT_AT}, which may only shrink: note the headings found in the documents its register cites`);

/** The functions whose register has no sources and is not on the list, and the ones on the list that have them by now. Pure. */
export const unnoted = (registers: readonly { readonly function: string; readonly sources: Sources | null }[], without: readonly string[]): readonly string[] =>
  registers.flatMap((r) => {
    const listed = without.includes(r.function);
    if (r.sources === null && !listed) return [`${r.function} has a register and no document-sources.json, which says for each sourced row what was read in the document it cites`];
    if (r.sources !== null && listed) return [`${r.function} has its document-sources.json by now: take it out of ${WITHOUT_AT}`];
    return [];
  });

/** The longest a heading or a field label is. Anything longer is a passage of the source. */
const LONGEST = 120;
const FEWEST = 3;

/** What is wrong with one entry by itself. Pure. */
const entryFindings = (e: Entry, now: string): string[] => {
  const out: string[] = [];
  const at = `${e.activity}: `;
  if (new Set(e.headings.map(plain).filter(Boolean)).size < FEWEST) out.push(`${at}notes fewer than three different headings`);
  for (const h of e.headings) {
    if (plain(h) === "") out.push(`${at}"${h}" holds no letter or digit, so every document has it`);
    if (h.length > LONGEST) out.push(`${at}"${h.slice(0, 40)}..." is longer than ${LONGEST} characters, so it is a passage and not a heading`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.opened) || Number.isNaN(Date.parse(e.opened))) out.push(`${at}"${e.opened}" is not a day it was opened on`);
  else if (e.opened > now) out.push(`${at}it was opened on ${e.opened}, which has not come yet`);
  const not = urlProblem(e.url);
  if (not !== null) out.push(`${at}${not}, so it is not on the public web`);
  if (e.by_hand !== undefined && !BY_HAND.includes(e.by_hand)) out.push(`${at}"${e.by_hand}" is no reason to leave a source to a person: only ${BY_HAND.map((b) => `"${b}"`).join(" and ")} are`);
  return out;
};

/** What is wrong with a register's sources without opening any of them. Pure. */
export const sourceFindings = (register: Register, sources: Sources, now: string): readonly string[] => {
  const cites = new Map(register.rows.filter((r) => r.basis === "sourced").map((r) => [r.activity, r.source]));
  const has = new Set<string>();
  const out: string[] = [];
  for (const e of sources.entries) {
    if (has.has(e.activity)) out.push(`${e.activity} is noted twice`);
    has.add(e.activity);
    if (!cites.has(e.activity)) out.push(`${e.activity} has headings and no row of the register that cites a published document`);
    else if (cites.get(e.activity) !== e.url) out.push(`${e.activity} has headings from ${e.url}, and its row cites ${cites.get(e.activity) ?? "nothing"}`);
    out.push(...entryFindings(e, now));
  }
  for (const activity of cites.keys()) if (!has.has(activity)) out.push(`${activity} cites a published document and has no headings noted from it`);
  return out;
};

/** The entries by hand that the base did not have: that list may only shrink once a register is on main. Pure. */
export const newByHand = (before: Sources | null, after: Sources): readonly string[] => {
  if (before === null) return [];
  const had = new Set(before.entries.filter((e) => e.by_hand !== undefined).map((e) => `${e.activity} ${e.url}`));
  return after.entries.filter((e) => e.by_hand !== undefined && !had.has(`${e.activity} ${e.url}`))
    .map((e) => `${e.activity} is left to a person now and was not on main: cite a document a program can open`);
};

export type Noted = { readonly register: Register; readonly sources: Sources };
/** What of a register's row a source answers for: the document it is, and what it holds. Which record holds an item is no matter of the source. */
const sourcedPart = (r: Register["rows"][number]) => [r.document, r.contents.map((c) => c.item)];
/** The entries a change touches: new ones, and ones whose address, headings, mark, document or items are not the base's. Pure. */
const touched = (before: Noted | null, after: Noted): readonly Entry[] => {
  const stateOf = (n: Noted | null) => {
    const rows = new Map(n?.register.rows.map((r) => [r.activity, JSON.stringify(sourcedPart(r))]));
    return new Map(n?.sources.entries.map((e) => [e.activity, JSON.stringify([e.url, e.headings, e.by_hand ?? null, rows.get(e.activity) ?? null])]));
  };
  const was = stateOf(before), is = stateOf(after);
  return after.sources.entries.filter((e) => was.get(e.activity) !== is.get(e.activity));
};
/** The touched entries a program has to open. Pure. */
export const toOpen = (before: Noted | null, after: Noted): readonly Entry[] => touched(before, after).filter((e) => e.by_hand === undefined);
/** The touched entries left to a person. They are asked for once all the same. Pure. */
export const toAsk = (before: Noted | null, after: Noted): readonly Entry[] => touched(before, after).filter((e) => e.by_hand !== undefined);

/** What came of one entry. `stranger` when what came holds none of its headings, so it may not be the document at all, `blank` when it holds no text, and `unread` when its site refused or sent a guard's page. */
export type Read = { readonly activity: string; readonly url: string; readonly found: number; readonly of: number; readonly problem: string | null; readonly silent?: boolean; readonly passed?: boolean; readonly tooOften?: boolean; readonly stranger?: boolean; readonly blank?: boolean; readonly unread?: boolean; readonly by_hand?: boolean };
/** Whether this machine could not read the source, which says nothing about the source. Pure. */
export const notOpened = (r: Read): boolean => r.problem !== null && (r.silent === true || r.tooOften === true || r.unread === true);
/** Opens one entry's source and looks for each heading. */
export const readEntry = Effect.fn("readEntry")(function* (e: Entry, anyway = false): Effect.fn.Return<Read, never, "naive/checks/Opener"> {
  const came = (found: number, problem: string | null): Read => ({ activity: e.activity, url: e.url, found, of: e.headings.length, problem });
  const answer = yield* (yield* Opener).open(e.url, anyway);
  if (answer._tag === "Refuses") return { ...came(0, `the source ${answer.why}. Cite one a program can open, or mark it by_hand: "${BY_HAND[0]}"`), unread: true };
  if (answer._tag === "TooOften") return { ...came(0, `the source ${answer.why}`), tooOften: true };
  if (answer._tag === "Missing") return { ...came(0, `the source ${answer.why}`), silent: answer.silent === true, passed: answer.passed === true };
  const text = yield* sourceText(answer.bytes).pipe(Effect.map((t) => ({ text: plain(t), all: t.replace(/\s+/g, " "), begins: t.replace(/\s+/g, " ").trim().slice(0, 80), why: "" })), Effect.catch((err) => Effect.succeed({ text: null, all: "", begins: "", why: String(err.cause) })));
  if (text.text === null) return { ...came(0, `the source is damaged: ${text.why}`), blank: true };
  const { text: held } = text;
  if (held === "") return { ...came(0, `the source is a picture, or a page with no text in it. Cite one with text, or mark it by_hand: "${BY_HAND[1]}"`), blank: true };
  const lacks = e.headings.filter((h) => !held.includes(plain(h)));
  const says = `the source does not hold ${lacks.map((h) => `"${h}"`).join(", ")}`;
  if (lacks.length === e.headings.length && held.length <= GUARD_HOLDS && GUARD.test(text.all)) return { ...came(0, `the site answered with a page that asks a visitor to wait. What came begins "${text.begins}"`), stranger: true, unread: true };
  if (lacks.length === e.headings.length) return { ...came(0, `${says}. What came begins "${text.begins}"`), stranger: true };
  return came(e.headings.length - lacks.length, lacks.length ? says : null);
});

/**
 * Asks for a source that is left to a person. The mark excuses a refusal, a picture, silence and a site that is asked too often, and nothing else: when the
 * source does open, its headings have to be there. A site may refuse one machine and not another, so opening is no fault.
 */
export const askEntry = Effect.fn("askEntry")(function* (e: Entry): Effect.fn.Return<Read, never, "naive/checks/Opener"> {
  const r = yield* readEntry(e, true);
  const excused = notOpened(r) || BY_HAND.some((reason) => r.problem?.includes(`by_hand: "${reason}"`));
  return excused ? { ...r, by_hand: true, problem: null } : r;
});

/** The pauses after which a site that gave no answer is asked again: over four minutes in all, because a site may be silent for a moment. */
export const AGAIN: readonly Duration.Input[] = ["40 seconds", "80 seconds", "160 seconds"];
/**
 * Opens every entry's source, eight at a time. A site that gave no answer is asked again after each pause, first for the
 * addresses that were passed over, so that one address that hangs does not keep the others closed. An answer with none
 * of the headings, or with no text, is asked for once more after the next pause, if there is one left: the site did answer, and may have sent something else once.
 */
export const readEntries = Effect.fn("readEntries")(function* (entries: readonly Entry[], ...pauses: readonly Duration.Input[]): Effect.fn.Return<readonly Read[], never, "naive/checks/Opener"> {
  const reads = [...yield* Effect.forEach(entries, (e) => readEntry(e), { concurrency: 8 })];
  const twice = new Set<number>();
  for (const pause of pauses.length ? pauses : AGAIN) {
    const again = [...entries.entries()].filter(([i]) => { const r = reads[i]; return r?.silent === true || (!twice.has(i) && (r?.stranger === true || r?.blank === true)); })
      .sort(([a], [b]) => Number(reads[b]?.passed === true) - Number(reads[a]?.passed === true));
    if (!again.length) break;
    for (const [i] of again) if (reads[i]?.silent !== true) twice.add(i);
    yield* Effect.sleep(pause);
    yield* Effect.forEach(again, ([i, e]) => Effect.map(readEntry(e), (r) => { reads[i] = r; }), { concurrency: 8 });
  }
  return reads;
});

/** The line that says what came of one entry. A source that this machine could not read has a line of its own, and does not fail the run. Pure. */
export const sayRead = (r: Read): string => {
  if (r.problem === null) return r.by_hand ? `pass  ${r.activity} is left to a person: ${r.url} did not open here` : `pass  ${r.activity} ${r.found} of ${r.of} headings found in ${r.url}`;
  if (!notOpened(r)) return `FAIL  ${r.activity} ${r.url}: ${r.problem}`;
  return `NOT OPENED HERE  ${r.activity} ${r.url}: ${r.problem}. It does not count as checked. It does not stop a pull request, so \`test\` passes over it, and the nightly run opens it again`;
};

/** A file as it stood where this branch left main, or null when it was not there. */
const onBase = Effect.fn("onBase")(function* (at: string, base: string, file: string) {
  const r = yield* runProcess({ feature: "check-document-sources", command: "git", args: ["show", `${base}:${file}`], cwd: at });
  return r.status === 0 ? JSON.parse(r.stdout) as unknown : null;
});

export type Mode = "changed" | "none" | "all";
/** Every finding, and what was opened. `only` keeps `all` to one function. */
export const checkDocumentSources = Effect.fn("checkDocumentSources")(function* (at: string, mode: Mode, now: string, only?: string) {
  const fs = yield* Files;
  const git = yield* runProcess({ feature: "check-document-sources", command: "git", args: ["merge-base", "origin/main", "HEAD"], cwd: at });
  const base = git.status === 0 ? git.stdout.trim() : null;
  if (base === null && mode === "changed") return yield* new CannotRun({ message: "check-document-sources: git cannot say where this branch left origin/main, so it cannot tell which sources changed. Fetch main, or say --none or --all" });
  const findings: string[] = [], open: Entry[] = [], ask: Entry[] = [];
  const registers: { function: string; sources: Sources | null }[] = [];
  let entries = 0, byHand = 0;
  for (const file of yield* registersIn(at)) {
    const register = (yield* readJson(join(at, file))) as Register;
    const beside = file.replace(/contents\.json$/, "sources.json");
    const sources = (yield* fs.exists(join(at, beside))) ? (yield* readJson(join(at, beside))) as Sources : null;
    registers.push({ function: register.function, sources });
    if (sources === null) continue;
    findings.push(...sourceFindings(register, sources, now).map((f) => `${beside}: ${f}`));
    entries += sources.entries.length;
    byHand += sources.entries.filter((e) => e.by_hand !== undefined).length;
    const was = base === null ? null : { register: (yield* onBase(at, base, file)) as Register | null, sources: (yield* onBase(at, base, beside)) as Sources | null };
    if (was !== null) findings.push(...newByHand(was.sources, sources).map((f) => `${beside}: ${f}`));
    const before = was?.register && was.sources ? { register: was.register, sources: was.sources } : null;
    if (mode === "none" || (mode === "all" && only !== undefined && only !== register.function)) continue;
    const from = mode === "all" ? null : before, to = { register, sources };
    open.push(...toOpen(from, to));
    ask.push(...toAsk(from, to));
  }
  // The list of the folder the check is run on, as its registers are. A folder with no list has no register left without.
  const without = (yield* fs.exists(join(at, WITHOUT_AT))) ? ((yield* readJson(join(at, WITHOUT_AT))) as Without).functions : [];
  findings.push(...unnoted(registers, without));
  if (base !== null) findings.push(...joined((yield* onBase(at, base, WITHOUT_AT)) as Without | null, without));
  const reads = [...yield* readEntries(open), ...yield* Effect.forEach(ask, askEntry, { concurrency: 2 })];
  return { findings: findings as readonly string[], reads, entries, byHand, registers: registers.length };
});

/** Says of one address whether a program can open it, and how much text it holds. */
const openOne = Effect.fn("openOne")(function* (url: string) {
  const came = yield* (yield* Opener).open(url);
  if (came._tag !== "Open") return { ok: false, line: `FAIL  ${url} ${came.why}` };
  const text = yield* sourceText(came.bytes).pipe(Effect.map(plain), Effect.catch(() => Effect.succeed("")));
  return { ok: text !== "", line: text === "" ? `FAIL  ${url} opens, and no text can be read in it` : `pass  ${url} opens and holds ${text.length} letters and digits` };
});

/** True when what became of this source fails the run. Pure. */
const failsRun = (x: Read, strict: boolean): boolean => x.problem !== null && (strict || !notOpened(x));

/** What a whole run says, a line for each source it opened and each finding, and the code it ends with. A `strict` run also fails for a source that was not opened. Pure. */
export const sayRun = (r: { readonly reads: readonly Read[]; readonly findings: readonly string[]; readonly entries: number; readonly registers: number; readonly byHand: number }, strict = false): { readonly lines: readonly string[]; readonly code: 0 | 1 } => {
  const said = [...r.reads.map(sayRead), ...r.findings.map((f) => `FAIL  ${f}`)];
  if (r.findings.length > 0 || r.reads.some((x) => failsRun(x, strict))) return { lines: said, code: 1 };
  const closed = r.reads.filter(notOpened).length;
  return { code: 0, lines: [...said,
    ...(closed ? [`note  ${closed} sources could not be read from this machine and are not checked`] : []),
    `pass  ${r.reads.filter((x) => !x.by_hand).length - closed} sources opened and every heading noted from them found`,
    `pass  ${r.entries} rows of ${r.registers} registers name the headings they rest on, ${r.byHand} of them left to a person, because their site refuses programs or they are a picture`,
    ...(WITHOUT.length ? [`note  ${WITHOUT.length} registers have no headings noted yet: ${WITHOUT.join(", ")}`] : [])] };
};

/** Prints the lines and ends with the code once all of them are handed over. What is printed to a pipe waits for its reader, and a process that ends itself before that loses the last lines. */
export const endWith = (lines: readonly string[], code: number): void => {
  process.stdout.write(`${lines.join("\n")}\n`, () => process.exit(code));
};

/** This same command again, with Node told to use the machine's proxy. What it prints goes straight out. */
const again = runProcess({ feature: "check-document-sources", command: process.execPath, args: process.argv.slice(1), env: { [USE_PROXY]: "1" }, stdout: "inherit", stderr: "inherit" });

if (import.meta.url === `file://${process.argv[1]}`) {
  const way = wayOut(process.env, process.allowedNodeEnvironmentFlags.has("--use-env-proxy"));
  if (way === "restart") process.exit((await runMain(again))?.status ?? 1);
  if (way === "cannot") {
    console.error("cannot run: this machine has a proxy, and this Node goes past it. Use Node 22.21 or later");
    process.exit(2);
  }
  const one = process.argv.indexOf("--open");
  if (one >= 0) {
    const said = await runMain(openOne(process.argv[one + 1] ?? "").pipe(Effect.provide(OpenerLive)));
    if (said) console.log(said.line);
    process.exit(said?.ok ? 0 : 1);
  }
  // The merge queue and main open nothing: a pull request opened its own sources before it got there.
  const landing = process.env.GITHUB_EVENT_NAME !== undefined && process.env.GITHUB_EVENT_NAME !== "pull_request";
  const all = process.argv.indexOf("--all");
  const mode: Mode = all >= 0 ? "all" : landing || process.argv.includes("--none") ? "none" : "changed";
  const r = await runMain(checkDocumentSources(root, mode, localDate(now(), "UTC"), all >= 0 ? process.argv[all + 1] : undefined).pipe(Effect.provide(OpenerLive)));
  if (r) {
    const { lines, code } = sayRun(r, mode === "all");
    if (process.argv.includes(FINDINGS_FLAG)) endWith([findingsLine([...r.reads.filter((x) => failsRun(x, mode === "all")).map(sayRead), ...r.findings].map(foundAt), `${r.entries} rows of ${r.registers} registers`)], code);
    else endWith(lines, code);
  } else process.exit(1);
}
