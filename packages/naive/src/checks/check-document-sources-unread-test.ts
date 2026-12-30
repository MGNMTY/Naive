// The sources check and a source this machine could not read: it stops no pull request, and the nightly run reports it (EE-783).
//   node packages/naive/src/checks/check-document-sources-unread-test.ts
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect, Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { runPromise } from "../core/effect/run.ts";
import type { Item, Register, Row } from "./check-document-contents.ts";
import { askEntry, type Entry, type Opened, Opener, OpenerLive, readEntries, sayRead, sayRun, type Sources, toOpen } from "./check-document-sources.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
const A = "https://example.org/a", HEADINGS = ["Goals", "Strengths", "Signature"];
const entry = (over: Partial<Entry> = {}): Entry => ({ activity: "1.1", url: A, opened: "2026-12-29", headings: HEADINGS, ...over });
const page = (html: string): Opened => ({ _tag: "Open", bytes: new TextEncoder().encode(html) });
const answering = (answer: Opened) => Layer.succeed(Opener, { open: () => Effect.succeed(answer) });
const run = async (answer: Opened) => {
  const reads = await runPromise(readEntries([entry()], 1).pipe(Effect.provide(answering(answer))));
  return sayRun({ reads, findings: [], entries: 1, registers: 1, byHand: 0 });
};

// What came of one source, and whether it stops the run.
const guard = page("<html><title>One moment, please...</title><p>Please wait while your request is being verified...</p></html>");
const unread: Readonly<Record<string, Opened>> = {
  "gives no answer": { _tag: "Missing", why: "does not answer, asked three times", silent: true },
  "refuses programs": { _tag: "Refuses", why: "does not let a program read it (status 403)" },
  "says that it is asked too often": { _tag: "TooOften", why: "was not opened: its site says that it is asked too often" },
  "sends a page that asks a visitor to wait": guard,
};
for (const [what, answer] of Object.entries(unread)) {
  const r = await run(answer);
  ok(`a site that ${what} does not fail the run, and its source is named as not opened`, r.code === 0 && r.lines[0]?.startsWith(`NOT OPENED HERE  1.1 ${A}`) === true, r);
  ok(`a source whose site ${what} is not counted among the opened ones`, r.lines.some((l) => l.startsWith("note  1 sources could not be read")) && r.lines.some((l) => l.startsWith("pass  0 sources opened")), r);
}
const wrong: Readonly<Record<string, Opened>> = {
  "is gone": { _tag: "Missing", why: "is not there (status 404)" },
  "opens without its headings": page("<p>Quite another document</p>"),
  "opens and lacks one heading": page("<p>Goals</p><p>Strengths</p>"),
  "holds no text": page("<p></p>"),
  "is a long page without its headings that also says just a moment...": page(`<p>Just a moment... ${"More about our services. ".repeat(100)}</p>`),
};
for (const [what, answer] of Object.entries(wrong)) {
  const r = await run(answer);
  ok(`a source that ${what} fails the run`, r.code === 1 && r.lines[0]?.startsWith("FAIL  1.1") === true, r);
}
const beside = sayRun({ reads: await runPromise(readEntries([entry()], 1).pipe(Effect.provide(answering(guard)))), findings: ["1.2 is noted twice"], entries: 1, registers: 1, byHand: 0 });
ok("a finding still fails the run beside a source that was not opened", beside.code === 1, beside);
const strictly = [sayRun({ reads: await runPromise(readEntries([entry()], 1).pipe(Effect.provide(answering(guard)))), findings: [], entries: 1, registers: 1, byHand: 0 }, true), await run(guard)];
ok("a run over all sources is strict: it fails for a source that was not opened", strictly[0]?.code === 1 && strictly[1]?.code === 0, strictly);
const fetchThat = (code: string) => Layer.succeed(FetchHttpClient.Fetch, () => Promise.reject(Object.assign(new TypeError("fetch failed"), { cause: Object.assign(new Error(code), { code }) })));
const nameless = async (code: string) => runPromise(Effect.flatMap(Opener, (o) => o.open(A)).pipe(Effect.provide(OpenerLive), Effect.provide(fetchThat(code))));
const [noHost, noServer] = [await nameless("ENOTFOUND"), await nameless("EAI_AGAIN")];
ok("a host name that no site has is a wrong address and not a silent site, and a name server without an answer is silence", noHost._tag === "Missing" && noHost.silent !== true && noServer._tag === "Missing" && noServer.silent === true, [noHost, noServer]);
const held = await run(page(`<p>${HEADINGS.join("</p><p>")}</p><p>Your request is being verified</p>`));
ok("a document that holds its headings passes whatever else it says", held.code === 0 && held.lines[0]?.startsWith("pass  1.1 3 of 3") === true, held);
const marked = await runPromise(askEntry(entry({ by_hand: "refuses programs" })).pipe(Effect.provide(answering(guard))));
ok("a source left to a person stays so when its site sends a page that asks to wait", marked.problem === null && sayRead(marked).startsWith("pass  "), marked);

// What of a row makes its source be opened again.
const item: Item = { item: "Goals for the year", state: "absent", fields: [], fix: "add-field", holder: "goal", note: "" };
const row: Row = { activity: "1.1", pcf: 1, name: "An activity", document: "A plan", alternative: null, basis: "sourced", source: A, writes: [], contents: [item] };
const noted = (r: Partial<Row> = {}, e: Partial<Entry> = {}) => {
  const register: Register = { version: "1.0.0", note: "", function: "test", baseline: { items: 1, held: 0, partly: 0, absent: 1, noHolder: 0, uncovered: 0 }, rows: [{ ...row, ...r }] };
  const sources: Sources = { version: "1.0.0", note: "", function: "test", entries: [entry(e)] };
  return { register, sources };
};
const opens = (r: Partial<Row>, e: Partial<Entry> = {}) => toOpen(noted(), noted(r, e)).length === 1;
ok("a row whose record types, name or alternative changed opens nothing", !opens({ writes: ["goal"] }) && !opens({ name: "Another name" }) && !opens({ alternative: "A list" }));
ok("an item whose state, fields, fix, holder or note changed opens nothing", !opens({ contents: [{ item: item.item, state: "held", fields: ["goal.text"], fix: null, holder: null, note: "goal.text holds it" }] }));
ok("another document, another item, one item more or one fewer opens the source", opens({ document: "A budget" }) && opens({ contents: [{ ...item, item: "Costs" }] }) && opens({ contents: [item, { ...item, item: "Costs" }] }) && opens({ contents: [] }));
ok("another address or another heading opens the source", opens({ source: "https://example.org/b" }, { url: "https://example.org/b" }) && opens({}, { headings: ["Goals", "Strengths", "Date"] }));

// The nightly report, with a stand-in for `gh` that writes down what it is asked.
const dir = mkdtempSync(join(tmpdir(), "nightly-sources-"));
const REPORT = new URL("./nightly-document-sources.sh", import.meta.url).pathname;
writeFileSync(join(dir, "gh"), `#!/usr/bin/env bash\necho "$*" >> "${dir}/asked"\nif [ "$2" = list ]; then cat "${dir}/open"; fi\nwhile [ $# -gt 0 ]; do if [ "$1" = --body-file ]; then cp "$2" "${dir}/body"; fi; shift; done\n`);
chmodSync(join(dir, "gh"), 0o755);
const report = (said: string, open: string) => {
  for (const f of ["asked", "body"]) rmSync(join(dir, f), { force: true });
  writeFileSync(join(dir, "open"), open); writeFileSync(join(dir, "said"), said);
  const r = spawnSync("bash", [REPORT, join(dir, "said"), "o/r", "https://run"], { encoding: "utf8", env: { ...process.env, PATH: `${dir}:${process.env.PATH ?? ""}` } });
  const text = (f: string) => existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8") : "";
  return { status: r.status, asked: text("asked"), body: text("body") };
};
try {
  const closed = (await run(guard)).lines[0] ?? "";
  const both = report(`${closed}\nFAIL  1.2 https://example.org/b: the source is not there\npass  1.3 3 of 3 headings found\n`, "");
  ok("the nightly run opens an issue that names what fails and what was not opened, and nothing that passed", both.status === 0 && both.asked.includes("issue create") && both.asked.includes("1 fail, 1 not opened") && both.body.includes("FAIL  1.2") && both.body.includes(`NOT OPENED HERE  1.1 ${A}`) && !both.body.includes("1.3"), both);
  const kept = report(`${closed}\n`, "12");
  ok("an issue that is open is brought up to date, and no second one is opened", kept.status === 0 && kept.asked.includes("issue edit 12") && !kept.asked.includes("issue create"), kept);
  const clean = report("pass  1.1 3 of 3 headings found\n", "12"), quiet = report("pass  1.1 3 of 3 headings found\n", "");
  ok("with nothing left the issue is closed, and with none open nothing is written", clean.status === 0 && clean.asked.includes("issue close 12") && quiet.status === 0 && !/issue (create|edit|close)/.test(quiet.asked), [clean, quiet]);
  const broken = report("cannot run: git is not there\n", "12");
  ok("a check that printed no result fails the job and closes nothing", broken.status === 1 && !broken.asked.includes("close"), broken);
} finally { rmSync(dir, { recursive: true, force: true }); }

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
