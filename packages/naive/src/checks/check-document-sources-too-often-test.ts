// A site that says it is asked too often (status 429) is waited for, and one site is asked for one address at a time.
//   node packages/naive/src/checks/check-document-sources-too-often-test.ts
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { Effect } from "effect";
import { runPromise } from "../core/effect/run.ts";
import { askEntry, type Entry, Opener, openerThatWaits, readEntries } from "./check-document-sources.ts";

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

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
