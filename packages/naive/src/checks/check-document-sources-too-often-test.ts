// A site that says it is asked too often (status 429) is waited for, one site is asked for one address at a time, and a site
// that gives no answer is asked again over several minutes. A source that no run opened never counts as checked.
//   node packages/naive/src/checks/check-document-sources-too-often-test.ts
import { spawn } from "node:child_process";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { Duration, Effect, Layer } from "effect";
import { runPromise } from "../core/effect/run.ts";
import { AGAIN, askEntry, type Entry, type Opened, Opener, openerThatWaits, readEntries, sayRead } from "./check-document-sources.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
const PAGE = "<p>Goals</p><p>Strengths</p><p>Signature</p>";
const entry = (activity: string, url: string, over: Partial<Entry> = {}): Entry => ({ activity, url, opened: "2026-12-28", headings: ["Goals", "Strengths", "Signature"], ...over });

/** A site on this machine. It keeps when it was asked for what, and how many it was answering at once at most. */
const site = async (answer: (path: string, nth: number, res: ServerResponse) => void, takes = 0) => {
  const asked: { readonly path: string; readonly at: number }[] = [];
  let open = 0, most = 0;
  const server = createServer((req: IncomingMessage, res) => {
    const path = req.url ?? "";
    asked.push({ path, at: Date.now() });
    open++; most = Math.max(most, open);
    setTimeout(() => { open--; answer(path, asked.filter((a) => a.path === path).length, res); }, takes);
  });
  await new Promise<void>((done) => { server.listen(0, "127.0.0.1", done); });
  const a = server.address();
  return { at: `http://127.0.0.1:${typeof a === "object" && a ? a.port : 0}`, asked, most: () => most, close: () => { server.close(); server.closeAllConnections(); } };
};
const tooOften = (res: ServerResponse, after?: string) => { res.writeHead(429, after === undefined ? {} : { "retry-after": after }).end("slow down"); };
const waits = (most: number) => openerThatWaits({ first: 40, most });
const open = (url: string, most = 5_000) => runPromise(Opener.pipe(Effect.flatMap((o) => o.open(url)), Effect.provide(waits(most))));
const read = (entries: readonly Entry[], most = 5_000) => runPromise(readEntries(entries, 1).pipe(Effect.provide(waits(most))));

const seconds = await site((_, nth, res) => { if (nth === 1) tooOften(res, "1"); else res.end(PAGE); });
const came = await open(`${seconds.at}/a`);
ok("a site that says to ask again in a second is asked again a second later, and its answer counts", came._tag === "Open" && seconds.asked.length === 2 && (seconds.asked[1]?.at ?? 0) - (seconds.asked[0]?.at ?? 0) >= 990, [came._tag, seconds.asked]);
seconds.close();

const dated = await site((_, nth, res) => { if (nth === 1) tooOften(res, new Date(Date.now() + 2_000).toUTCString()); else res.end(PAGE); });
const later = await open(`${dated.at}/a`);
ok("a site may name the moment as a date", later._tag === "Open" && dated.asked.length === 2 && (dated.asked[1]?.at ?? 0) - (dated.asked[0]?.at ?? 0) >= 900, [later._tag, dated.asked]);
dated.close();

const bare = await site((_, nth, res) => { if (nth < 4) tooOften(res); else res.end(PAGE); });
const grown = await open(`${bare.at}/a`);
const gaps = bare.asked.slice(1).map((a, i) => a.at - (bare.asked[i]?.at ?? 0));
ok("a site that names no moment is asked again after a pause, and each pause is longer than the one before", grown._tag === "Open" && gaps.length === 3 && (gaps[0] ?? 0) >= 35 && (gaps[2] ?? 0) > (gaps[0] ?? 0) * 2, [grown._tag, gaps]);
bare.close();

const steady = await site((_, nth, res) => { if (nth <= 3) tooOften(res, "1"); else res.end(PAGE); });
const patient = await runPromise(Opener.pipe(Effect.flatMap((o) => o.open(`${steady.at}/a`)), Effect.provide(openerThatWaits({ first: 1_500, most: 4_000 }))));
const kept = steady.asked.slice(1).map((a, i) => a.at - (steady.asked[i]?.at ?? 0));
ok("a site that names a moment is waited for just that long each time, however long the check's own pauses are", patient._tag === "Open" && kept.length === 3 && kept.every((gap) => gap >= 990 && gap < 1_400), [patient._tag, kept]);
steady.close();

const again = await site((_, nth, res) => { if (nth === 1) tooOften(res); else res.end(PAGE); });
const three = await runPromise(Effect.forEach(["a", "b", "c"], (path) => Effect.flatMap(Opener, (o) => o.open(`${again.at}/${path}`))).pipe(Effect.provide(openerThatWaits({ first: 200, most: 5_000 }))));
const pauses = ["/a", "/b", "/c"].map((path) => { const [x, y] = again.asked.filter((a) => a.path === path); return (y?.at ?? 0) - (x?.at ?? 0); });
ok("once a site has answered, the next pause for it is as short as the first", three.every((r) => r._tag === "Open") && pauses.every((gap) => gap >= 190 && gap < 380), pauses);
again.close();

const whole = await site((_, __, res) => { tooOften(res); });
const start = Date.now();
await read([entry("1.1", `${whole.at}/a`)], 500);
ok("a site that names no moment is asked until all of the time is spent, the last pause cut to what is left", Date.now() - start >= 490 && (whole.asked.at(-1)?.at ?? 0) - start >= 490, whole.asked.map((a) => a.at - start));
whole.close();

const never = await site((_, __, res) => { tooOften(res, "0"); });
const began = Date.now();
const [one, two] = await read([entry("1.1", `${never.at}/a`), entry("1.2", `${never.at}/b`)], 400);
ok("when the waiting runs out the source fails and says that it was asked too often", one?.problem?.includes("asked too often") === true && one.found === 0, one);
ok("that is no refusal, so nobody is told to leave the source to a person", one?.problem !== null && !one?.problem?.includes("by_hand"), one);
ok("the waiting is counted for the site as a whole: its other sources fail too, and are not asked for", two?.problem?.includes("asked too often") === true && !never.asked.some((a) => a.path === "/b") && Date.now() - began < 3_000, [two, never.asked.length]);
never.close();

const long = await site((_, __, res) => { tooOften(res, "3600"); });
const [hour] = await read([entry("1.1", `${long.at}/a`)], 400);
ok("a site that asks for a longer wait than there is time for is not asked again sooner", hour?.problem?.includes("asked too often") === true && long.asked.length === 1, [hour, long.asked]);
const marked = await runPromise(askEntry(entry("1.1", `${long.at}/a`, { by_hand: "refuses programs" })).pipe(Effect.provide(waits(400))));
ok("a source that is left to a person already stays left to a person", marked.by_hand === true && marked.problem === null && marked.found === 0, marked);
long.close();

const slow = await site((_, __, res) => { res.end(PAGE); }, 60), other = await site((_, __, res) => { res.end(PAGE); }, 60);
const all = await read([1, 2, 3, 4].flatMap((n) => [entry(`1.${n}`, `${slow.at}/${n}`), entry(`2.${n}`, `${other.at}/${n}`)]));
ok("one site is asked for one address at a time", all.every((r) => r.problem === null) && slow.most() === 1 && other.most() === 1, [all, slow.most(), other.most()]);
ok("two sites are asked side by side", (other.asked[0]?.at ?? Infinity) < (slow.asked[1]?.at ?? 0), [slow.asked, other.asked]);
slow.close(); other.close();

const no = await site((path, _, res) => { res.writeHead(Number(path.slice(1)), { "retry-after": "1" }).end("no"); });
const refusals = await runPromise(Effect.forEach([401, 403, 451], (status) => Effect.flatMap(Opener, (o) => o.open(`${no.at}/${status}`))).pipe(Effect.provide(waits(5_000))));
ok("401, 403 and 451 stay refusals, believed the first time", refusals.every((r) => r._tag === "Refuses") && no.asked.length === 3, [refusals, no.asked.length]);
no.close();

/** Answers one address from a script, in turn, and counts how often it was asked. */
const scripted = async (answers: readonly Opened[], pauses: readonly Duration.Input[]) => {
  let asked = 0;
  const layer = Layer.succeed(Opener, { open: () => Effect.sync(() => answers[Math.min(asked++, answers.length - 1)] ?? { _tag: "Missing", why: "is not there" } as const) });
  const [came] = await runPromise(readEntries([entry("1.1", "https://example.org/a")], ...pauses).pipe(Effect.provide(layer)));
  return { came, asked };
};
const page: Opened = { _tag: "Open", bytes: new TextEncoder().encode(PAGE) }, empty: Opened = { _tag: "Open", bytes: new TextEncoder().encode("<p></p>") };
const notice: Opened = { _tag: "Open", bytes: new TextEncoder().encode("<p>Please wait</p>") };
const silent: Opened = { _tag: "Missing", why: "does not answer, asked three times", silent: true };

const woke = await scripted([silent, silent, silent, page], [1, 1, 1]);
ok("a site that gives no answer is asked again after each pause, and its answer counts when it comes", woke.came?.problem === null && woke.asked === 4, woke);
const total = AGAIN.reduce<number>((sum, pause) => sum + Duration.toMillis(Duration.fromInputUnsafe(pause)), 0);
ok("the pauses are spread over several minutes", AGAIN.length >= 3 && total >= 240_000 && total <= 600_000, total);
const dead = await scripted([silent], [1, 1, 1]);
ok("a site that never answers fails, and what is said is that nobody opened it here and that `test` has to", dead.asked === 4 && dead.came?.problem !== null && dead.came !== undefined && /^NOT OPENED HERE /.test(sayRead(dead.came)) && sayRead(dead.came).includes("`test`"), dead);
ok("a site that was asked too often and never opened is said to be not opened too", hour !== undefined && /^NOT OPENED HERE /.test(sayRead(hour)), hour && sayRead(hour));

const cut = await scripted([empty, page], [1, 1, 1]);
ok("a document that comes without any text is asked for once more, because it may have come in half", cut.came?.problem === null && cut.asked === 2, cut);
const picture = await scripted([empty], [1, 1, 1]), wall = await scripted([notice], [1, 1, 1]);
ok("one that has none twice, or none of the headings twice, fails, and more patience does not help it", picture.asked === 2 && wall.asked === 2 && [picture, wall].every((x) => x.came !== undefined && /^FAIL /.test(sayRead(x.came))), [picture, wall]);
const late = await scripted([silent, empty, page], [1, 1, 1]), lateWall = await scripted([silent, notice, page], [1, 1, 1]), never2 = await scripted([silent, empty], [1, 1, 1]);
ok("that one more time is given whenever such an answer comes, after a silence too, and only once", late.came?.problem === null && lateWall.came?.problem === null && never2.asked === 3 && never2.came?.problem !== null, [late, lateWall, never2]);
const lacks = await scripted([{ _tag: "Open", bytes: new TextEncoder().encode("<p>Goals</p>") }], [1, 1, 1]), gone = await scripted([{ _tag: "Missing", why: "is not there" }], [1, 1, 1]);
ok("a page that lacks a heading, and one that is gone, fail at once", [lacks, gone].every((x) => x.asked === 1 && x.came !== undefined && /^FAIL /.test(sayRead(x.came))), [lacks, gone]);

// A site that takes the question and never answers costs its whole time once, not once for each of its addresses.
const mute = await site(() => { /* it never answers */ });
const dumb = await runPromise(readEntries([1, 2, 3, 4].map((n) => entry(`1.${n}`, `${mute.at}/${n}`)), 1).pipe(Effect.timeoutOrElse({ duration: "5 seconds", orElse: () => Effect.succeed([]) }), Effect.provide(openerThatWaits({ first: 40, most: 5_000, answer: 150 }))));
ok("the other addresses of a site that just gave no answer are not each waited for, and every one is said to be not opened", dumb.length === 4 && dumb.every((r) => /^NOT OPENED HERE /.test(sayRead(r))) && new Set(mute.asked.map((a) => a.path)).size === 1, [dumb.map(sayRead), mute.asked.length]);
mute.close();
const half = await site((path, _, res) => { if (path === "/down") res.writeHead(503).end(); else res.end(PAGE); });
const mixed = await read([entry("1.1", `${half.at}/down`), entry("1.2", `${half.at}/up`)]);
ok("a server error for one address is an answer, so the site's other addresses are asked for", mixed[0]?.silent === true && mixed[1]?.problem === null, mixed);
half.close();
const stuck = await site((path, _, res) => { if (path !== "/stuck") res.end(PAGE); });
const beside = await runPromise(readEntries(["stuck", "1", "2", "3"].map((path, i) => entry(`1.${i}`, `${stuck.at}/${path}`)), 80, 80).pipe(Effect.timeoutOrElse({ duration: "10 seconds", orElse: () => Effect.succeed([]) }), Effect.provide(openerThatWaits({ first: 40, most: 5_000, answer: 150, quiet: 50 }))));
ok("one address that hangs does not keep the site's other addresses from being opened: the next time those are asked for first", beside.length === 4 && beside[0]?.silent === true && beside.slice(1).every((r) => r.problem === null), beside);
stuck.close();
// A source that is left to a person is asked for once all the same, whatever its site did for another address a moment before.
const lefts = await site((path, _, res) => { if (path === "/busy") tooOften(res, "3600"); else if (path !== "/hangs") res.end("<p>Goals</p>"); });
const askedFor = (before: string) => runPromise(Effect.flatMap(Opener, (o) => o.open(`${lefts.at}/${before}`)).pipe(Effect.andThen(askEntry(entry("1.1", `${lefts.at}/after-${before}`, { by_hand: "refuses programs" }))), Effect.provide(openerThatWaits({ first: 40, most: 400, answer: 150 }))));
const [afterHang, afterBusy] = [await askedFor("hangs"), await askedFor("busy")];
ok("a source left to a person is asked for although its site was silent or asked too often a moment before, and once it opens its headings have to be there", ["/after-hangs", "/after-busy"].every((path) => lefts.asked.some((x) => x.path === path)) && [afterHang, afterBusy].every((r) => r.problem?.includes("Strengths") === true), [afterHang, afterBusy]);
lefts.close();
ok("what is said of a source that was not opened holds for one the change does not touch too", dead.came !== undefined && !sayRead(dead.came).includes("same head"), dead.came && sayRead(dead.came));

// What the check prints is read through a pipe, by a runner that may be busy. The lines that name a failure come last, and none of them is lost.
const check = new URL("./check-document-sources.ts", import.meta.url).href;
const slowly = (script: string) => new Promise<{ readonly out: string; readonly code: number | null }>((done) => {
  const child = spawn(process.execPath, ["--input-type=module", "-e", script], { stdio: ["ignore", "pipe", "ignore"] });
  let out = "";
  child.stdout.setEncoding("utf8").on("data", (d: string) => { out += d; });
  child.stdout.pause();
  setTimeout(() => { child.stdout.resume(); }, 1_500);
  child.on("close", (code) => { done({ out, code }); });
});
const saidAll = await slowly(`const { endWith } = await import(${JSON.stringify(check)}); endWith([...Array.from({ length: 4000 }, (_, i) => "pass  " + i + " " + "x".repeat(200)), "FAIL  the last one"], 1);`);
ok("every line reaches a reader that is slow, the last one too, and the exit code stays", saidAll.out.split("\n").length === 4002 && saidAll.out.endsWith("FAIL  the last one\n") && saidAll.code === 1, [saidAll.out.length, saidAll.out.slice(-60), saidAll.code]);
const { sayRun } = await import("./check-document-sources.ts") as { readonly sayRun?: (r: unknown) => { readonly lines: readonly string[]; readonly code: number } };
const closed = { ...entry("1.1", "http://127.0.0.1/a"), found: 0, of: 3, problem: "does not answer", silent: true };
const ran = [sayRun?.({ reads: [closed], findings: ["1.2 cites another address"], entries: 2, registers: 1, byHand: 0 }), sayRun?.({ reads: [{ ...closed, silent: false, found: 3, problem: null }], findings: [], entries: 1, registers: 1, byHand: 0 })];
ok("a run says each source and each finding, and fails while there is one", ran[0]?.code === 1 && /^NOT OPENED HERE /.test(ran[0].lines[0] ?? "") && ran[0].lines[1] === "FAIL  1.2 cites another address" && ran[1]?.code === 0 && ran[1].lines[0]?.startsWith("pass  1.1") === true, ran);

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
