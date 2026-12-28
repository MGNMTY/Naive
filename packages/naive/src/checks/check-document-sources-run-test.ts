// The sources check run whole, over a small repository made here: what it opens, and what it leaves alone.
//   node packages/naive/src/checks/check-document-sources-run-test.ts
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect, Layer } from "effect";
import { runPromise } from "../core/effect/run.ts";
import { checkDocumentSources, type Entry, type Mode, type Opened, Opener, readEntries } from "./check-document-sources.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
const NOW = "2026-12-28", A = "https://example.org/a", B = "https://example.org/b";
const HEADINGS = ["Goals", "Strengths", "Signature"];
const page = (...headings: readonly string[]): Opened => ({ _tag: "Open", bytes: new TextEncoder().encode(headings.map((h) => `<p>${h}</p>`).join("")) });
const silent: Opened = { _tag: "Missing", why: "does not answer", silent: true };

/** Answers from a script, in turn, and keeps what it was asked for. */
const scripted = (answers: Readonly<Record<string, readonly Opened[]>>) => {
  const asked: string[] = [];
  const layer = Layer.succeed(Opener, { open: (url: string) => Effect.sync((): Opened => {
    const n = asked.filter((u) => u === url).length, all = answers[url] ?? [];
    asked.push(url);
    return all[Math.min(n, all.length - 1)] ?? { _tag: "Missing", why: "is not there" };
  }) });
  return { asked, layer };
};

const dir = mkdtempSync(join(tmpdir(), "document-sources-"));
const git = (...args: readonly string[]) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.org", ...args], { cwd: dir, encoding: "utf8" });
const write = (name: string, file: string, value: unknown) => {
  const at = join(dir, "packages/naive/src/functions", name);
  mkdirSync(at, { recursive: true });
  writeFileSync(join(at, file), JSON.stringify(value));
};
const register = (name: string, rows: Readonly<Record<string, string>>) => write(name, "document-contents.json", { version: "1.0.0", note: "", function: name, baseline: {}, rows: Object.entries(rows).map(([activity, source]) => ({ activity, basis: "sourced", source, contents: [] })) });
const entry = (activity: string, url: string, over: Partial<Entry> = {}): Entry => ({ activity, url, opened: NOW, headings: HEADINGS, ...over });
const noted = (name: string, ...entries: readonly Entry[]) => write(name, "document-sources.json", { version: "1.0.0", note: "", function: name, entries });
const run = async (mode: Mode, answers: Readonly<Record<string, readonly Opened[]>>, only?: string) => {
  const s = scripted(answers);
  const r = await runPromise(checkDocumentSources(dir, mode, NOW, only).pipe(Effect.provide(s.layer)));
  return { ...r, asked: s.asked };
};
const both = { [A]: [page(...HEADINGS)], [B]: [page(...HEADINGS)] };

try {
  register("strategy", { "1.1": A });
  register("products", { "2.1": A });
  register("people", { "7.1": A });
  noted("people", entry("7.1", A));
  git("init", "-q"); git("add", "-A"); git("commit", "-qm", "main"); git("update-ref", "refs/remotes/origin/main", "HEAD");

  const still = await run("changed", both);
  ok("a branch that touches no register opens nothing and passes", still.asked.length === 0 && still.findings.length === 0, still);

  register("people", { "7.1": A, "7.2": B });
  noted("people", entry("7.1", A), entry("7.2", B));
  const added = await run("changed", both);
  ok("a new row opens its own source and not the ones on main", added.asked.join() === B && added.reads[0]?.found === 3, added);
  const none = await run("none", both);
  ok("in the merge queue and on main nothing is opened, and the lists are still held", none.asked.length === 0 && none.entries === 2, none);
  const all = await run("all", both, "people");
  ok("all of one function's sources are opened when asked", all.asked.length === 2, all.asked);

  noted("people", entry("7.1", A, { by_hand: "refuses programs" }), entry("7.2", B));
  const left = await run("changed", both);
  ok("a source that was opened on main can't be left to a person now", left.findings.some((f) => f.includes("7.1") && f.includes("left to a person")), left.findings);

  register("assets", { "10.1": A });
  const bare = await run("none", both);
  ok("a new register without noted headings fails by the function's name", bare.findings.some((f) => f.startsWith("assets has a register")), bare.findings);

  noted("assets", entry("10.1", A, { by_hand: "refuses programs" }));
  noted("people", entry("7.1", A), entry("7.2", B));
  const refuses: Opened = { _tag: "Refuses", why: "does not let a program read it (status 403)" };
  const lacks = await run("changed", { ...both, [A]: [page("Goals")] });
  ok("the mark excuses a refusal and no missing heading: a marked source that opens has to hold them", lacks.reads.some((r) => r.activity === "10.1" && r.problem?.includes("Strengths")), lacks.reads);
  const opens = await run("changed", both);
  ok("a marked source that opens on this machine and holds its headings passes", opens.reads.every((r) => r.problem === null) && opens.reads.some((r) => r.activity === "10.1" && r.found === 3), opens.reads);
  const fresh = await run("changed", { ...both, [A]: [refuses] });
  ok("a new register may leave a source that refuses programs to a person, and says so in its count", fresh.findings.length === 0 && fresh.byHand === 1 && fresh.reads.every((r) => r.problem === null) && fresh.asked.filter((u) => u === A).length === 1, fresh);
} finally { rmSync(dir, { recursive: true, force: true }); }

// A site that gives no answer is asked for once more, after a pause.
const wakes = scripted({ [A]: [silent, page(...HEADINGS)], [B]: [page(...HEADINGS)] });
const came = await runPromise(readEntries([entry("7.1", A), entry("7.2", B)], 1).pipe(Effect.provide(wakes.layer)));
ok("a site that answers the second time passes, and no other is asked twice", came.every((r) => r.problem === null) && wakes.asked.join() === [A, B, A].join(), [came, wakes.asked]);
const never = scripted({ [A]: [silent] });
const lost = await runPromise(readEntries([entry("7.1", A)], 1).pipe(Effect.provide(never.layer)));
ok("a site that never answers fails", lost[0]?.problem !== null && never.asked.length === 2, [lost, never.asked]);
const lacking = scripted({ [A]: [page("Goals")] });
const short = await runPromise(readEntries([entry("7.1", A)], 1).pipe(Effect.provide(lacking.layer)));
ok("a source that lacks a heading is not asked again in the hope of a better answer", short[0]?.found === 1 && lacking.asked.length === 1, [short, lacking.asked]);

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
