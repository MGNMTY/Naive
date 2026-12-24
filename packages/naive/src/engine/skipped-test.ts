// Tests the skipped ledger (EE-213) over the programs (B15 section 9): what each kind of run leaves behind, an old
// workflow key's line read under its program, the hierarchical order, the handback decision, and the command and the
// loop's plan line over one venture folder made here.
//
//   node packages/naive/src/engine/skipped-test.ts

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { runSync } from "../core/effect/run.ts";
import { groupOf, handback, handbackId, skipped, skippedFor } from "./skipped.ts";
import type { Hierarchy, SkippedItem, SkippedProgram } from "./skipped.ts";
import type { WorkflowRun } from "./due.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failed++; };

const h: Hierarchy = { category: { f: "1.0", g: "3.0" }, group: { "catalog-act": "3.1" } };
expect("an APQC activity's process group is its first two segments, and a catalog activity's is the catalog's",
  groupOf("1.1.1.2", h) === "1.1" && groupOf("catalog-act", h) === "3.1" && groupOf("unlisted", h) === null && groupOf(null, h) === null);

const program = (key: string, activities: [string, string][]): SkippedProgram => ({ key, function: key.split("/")[0], title: `the ${key} program`, activities: activities.map(([id, title]) => ({ id, title, tasks: [] })) });
const review = program("f/1.1.1", [["1.1.1.1", "Identify competitors"], ["1.1.1.2", "Analyze and evaluate competition"], ["1.1.1.3", "Identify economic trends"], ["1.1.1.4", "Identify political and regulatory issues"]]);
const sell = program("g/3.1.1", [["3.1.1.1", "Understand customer needs"], ["3.1.1.2", "Evaluate the market"]]);
const now = "2026-06-15T00:00:00.000Z";
const run = (workflow: string, at: string, outcome: WorkflowRun["outcome"], steps?: string[]): WorkflowRun => ({ workflow, at, outcome, by: "f-agent", ...(steps ? { steps } : {}) });
const by = (list: readonly SkippedItem[]) => Object.fromEntries(list.map((i) => [i.id, i]));

expect("with no runs nothing is left behind", skipped([review, sell], [], now, h).length === 0);
expect("a run that reports no activities leaves nothing behind, because it said nothing about them",
  skipped([review], [run("f/1.1.1", "2026-06-14T00:00:00.000Z", "done")], now, h).length === 0);

const left = skipped([review], [run("f/1.1.1", "2026-06-14T00:00:00.000Z", "done", ["1.1.1.1", "1.1.1.4"])], now, h);
const m = by(left);
expect("the activities a reporting run left out are on the ledger, and the ones it met are not",
  left.length === 2 && "f/1.1.1#1.1.1.2" in m && "f/1.1.1#1.1.1.3" in m && !("f/1.1.1#1.1.1.1" in m), left.map((i) => i.id));
expect("an activity left out is required, and says the run did not meet it",
  m["f/1.1.1#1.1.1.2"].required && m["f/1.1.1#1.1.1.2"].kind === "activity" && m["f/1.1.1#1.1.1.2"].title === "Analyze and evaluate competition" && /did not meet this activity/.test(m["f/1.1.1#1.1.1.2"].why), m["f/1.1.1#1.1.1.2"]);
expect("an activity's element is itself, with its process group",
  m["f/1.1.1#1.1.1.2"].element === "1.1.1.2" && m["f/1.1.1#1.1.1.2"].process_group === "1.1", m);

const later = skipped([review], [run("f/1.1.1", "2026-06-14T00:00:00.000Z", "done", ["1.1.1.2"]), run("f/1.1.1", "2026-06-14T12:00:00.000Z", "done", ["1.1.1.1", "1.1.1.3", "1.1.1.4"])], now, h);
expect("only the latest reporting run counts, so an activity a later run met is no longer left behind",
  by(later)["f/1.1.1#1.1.1.2"] !== undefined && by(later)["f/1.1.1#1.1.1.1"] === undefined && by(later)["f/1.1.1#1.1.1.2"].count === 1, later.map((i) => i.id));
expect("a run recorded after now is not read", skipped([review], [run("f/1.1.1", "2026-07-01T00:00:00.000Z", "done", [])], now, h).length === 0);
expect("a failed run reports nothing, because it did not finish", skipped([review], [run("f/1.1.1", "2026-06-14T00:00:00.000Z", "failed", ["1.1.1.1"])], now, h).length === 0);

const occurrence = skipped([review], [run("f/1.1.1", "2026-06-10T00:00:00.000Z", "skipped"), run("f/1.1.1", "2026-06-12T00:00:00.000Z", "skipped")], now, h);
expect("an occurrence a person skipped is one item for the program, counted, at its function",
  occurrence.length === 1 && occurrence[0].id === "f/1.1.1" && occurrence[0].kind === "program" && occurrence[0].count === 2
  && occurrence[0].last === "2026-06-12T00:00:00.000Z" && occurrence[0].element === "1.0" && /2 occurrences in all/.test(occurrence[0].why), occurrence[0]);
expect("an occurrence the program has run since says so",
  /It has run since\./.test(skipped([review], [run("f/1.1.1", "2026-06-10T00:00:00.000Z", "skipped"), run("f/1.1.1", "2026-06-11T00:00:00.000Z", "done")], now, h)[0].why));

// A line from before the programs names the old workflow key: read under its program, its skip counts and its steps do not.
const renamed = { "f/competitor-review": "f/1.1.1" };
const old = skipped([review], [run("f/competitor-review", "2026-06-10T00:00:00.000Z", "skipped"), run("f/competitor-review", "2026-06-12T00:00:00.000Z", "done", ["name-the-decision"])], now, h, renamed);
expect("an old workflow's skipped occurrence is its program's, and the steps it reported put nothing on the ledger",
  old.length === 1 && old[0].id === "f/1.1.1" && /It has run since\./.test(old[0].why), old.map((i) => i.id));

const both = skipped([sell, review], [run("f/1.1.1", "2026-06-14T00:00:00.000Z", "done", ["1.1.1.1", "1.1.1.2"]), run("g/3.1.1", "2026-06-14T00:00:00.000Z", "done", []), run("f/1.1.1", "2026-06-09T00:00:00.000Z", "skipped")], now, h);
expect("the order is the framework's: function, then process group, then activity",
  both.map((i) => i.id).join(" ") === "f/1.1.1 f/1.1.1#1.1.1.3 f/1.1.1#1.1.1.4 g/3.1.1#3.1.1.1 g/3.1.1#3.1.1.2", both.map((i) => `${i.element} ${i.id}`));
expect("the same runs in any order give the same list",
  JSON.stringify(skipped([review, sell], [run("f/1.1.1", "2026-06-09T00:00:00.000Z", "skipped"), run("g/3.1.1", "2026-06-14T00:00:00.000Z", "done", []), run("f/1.1.1", "2026-06-14T00:00:00.000Z", "done", ["1.1.1.1", "1.1.1.2"])], now, h).map((i) => i.id)) === JSON.stringify(both.map((i) => i.id)));

// A program run once per thing: each subject's work left behind is its own (the run line's `for`).
const forOne = (at: string, subject: string, steps: string[]): WorkflowRun => ({ ...run("g/3.1.1", at, "done", steps), for: subject });
const perSubject = skipped([sell], [forOne("2026-06-13T00:00:00.000Z", "a", ["3.1.1.2"]), forOne("2026-06-14T00:00:00.000Z", "b", ["3.1.1.1", "3.1.1.2"])], now, h);
expect("one subject's met activity does not clear what another left behind, and each item names its subject",
  perSubject.map((i) => i.id).join(" ") === "g/3.1.1@a#3.1.1.1" && perSubject[0].subject === "a" && / for a /.test(perSubject[0].why), perSubject.map((i) => [i.id, i.subject, i.why]));
expect("a subject's handback decision id holds its subject and is still a decision id", handbackId({ id: "g/3.1.1@a#3.1.1.1" }) === "skipped-g-3-1-1-a-3-1-1-1");
expect("an item's handback decision id is its own id, flattened", handbackId({ id: "f/1.1.1#1.1.1.2" }) === "skipped-f-1-1-1-1-1-1-2");

// One venture folder: two functions in Discovery, read from the shipped function modules.
const dir = mkdtempSync(join(tmpdir(), "naive-skipped-"));
try {
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "v", name: "V", phase: "discovery", departments: ["strategy", "customer-service"] }));
  expect("a venture whose runs reported nothing has nothing left behind", runSync(skippedFor(dir, now)).length === 0);

  const cli = (...a: string[]) => spawnSync(process.execPath, ["packages/naive/src/engine/skipped.ts", dir, ...a], { encoding: "utf8" });
  const record = (...a: string[]) => spawnSync(process.execPath, ["packages/naive/src/engine/due.ts", dir, "record", ...a], { encoding: "utf8" });
  const done = record("strategy/1.1.1", "--at", "2026-06-14T00:00:00.000Z", "--by", "strategy-agent", "--steps", "1.1.1.1,1.1.1.2,1.1.1.4,1.1.1.5,1.1.1.6,1.1.1.7,1.1.1.8,1.1.1.9,1.1.1.10,1.1.1.N1,1.1.1.N2");
  expect("naive due record --steps keeps the activities the run met", done.status === 0 && /having finished 1\.1\.1\.1/.test(done.stdout), done.stdout + done.stderr);
  expect("a skipped occurrence is recorded the same way", record("strategy/1.3.6", "--at", "2026-06-10T00:00:00.000Z", "--outcome", "skipped", "--by", "a person").status === 0);

  const found = runSync(skippedFor(dir, now));
  const v = by(found);
  expect("the venture's ledger holds the program's unmet activity and the skipped occurrence",
    found.length === 2 && "strategy/1.1.1#1.1.1.3" in v && "strategy/1.3.6" in v, found.map((i) => i.id));
  // The element graph's work is the programs (B4): program 1.1.5 reads competitor, so the graph knows the activities of
  // 1.1.5 are downstream of 1.1.1.3, and it names no element whose program does not read the record.
  expect("an item says what its element feeds downstream, from the element graph: the activities whose program reads its records, and no other",
    v["strategy/1.1.1#1.1.1.3"].blocks.length > 0 && v["strategy/1.1.1#1.1.1.3"].blocks.every((b) => b.element.startsWith("1.1.5.") && b.records.join() === "competitor"), v["strategy/1.1.1#1.1.1.3"].blocks);
  expect("--function narrows to one function", runSync(skippedFor(dir, now, "strategy")).every((i) => i.function === "strategy"));

  const listed = cli("--at", now, "--json");
  const parsed = JSON.parse(listed.stdout) as { at: string; skipped: SkippedItem[] };
  expect("the command prints the same list as JSON, due ones of the hierarchy first", listed.status === 0 && parsed.at === now && parsed.skipped.length === found.length && parsed.skipped[0].id === found[0].id, listed.stderr);
  const text = cli("--at", now);
  expect("the plain listing gives each item its kind, element, id and title", text.status === 0
    && /required\s+1\.1\.1\.3\s+strategy\/1\.1\.1#1\.1\.1\.3\s+Identify potential product or service alternatives/.test(text.stdout) && /in hierarchical order/.test(text.stdout), text.stdout);

  const handed = cli("handback", "strategy/1.1.1#1.1.1.3", "--at", now);
  const file = join(dir, "decisions/skipped-strategy-1-1-1-1-1-1-3.decision.json");
  const d = JSON.parse(readFileSync(file, "utf8")) as { status: string; assigned_to: string; options: string[]; note: string; question: string; answer?: string };
  expect("handback files one open decision for the owning function agent with the three recommendations",
    handed.status === 0 && d.status === "open" && d.assigned_to === "strategy-agent" && d.options.join() === "do-now,defer,drop" && /A person decides\.$/.test(d.note) && /activity 1\.1\.1\.3 of strategy\/1\.1\.1/.test(d.question), d);
  expect("the note carries why it is skipped and what it blocks", /did not meet this activity/.test(d.note) && /It blocks 1\.1\.5\.1 Identify restructuring opportunities/.test(d.note), d.note);
  expect("the decision has no answer: the agent recommends and a person decides", d.answer === undefined);
  const again = cli("handback", "strategy/1.1.1#1.1.1.3", "--at", now);
  expect("a rerun leaves the decision as it is", again.status === 0 && /already asks strategy-agent/.test(again.stdout), again.stdout + again.stderr);
  expect("handback to a role no agent brief exists for is refused", /is not a role to hand work to/.test(cli("handback", "strategy/1.3.6", "--to", "nobody", "--at", now).stderr));
  const toLead = cli("handback", "strategy/1.3.6", "--to", "strategy-lead", "--at", now);
  expect("--to hands it to another agent role instead", toLead.status === 0 && /strategy-lead recommends/.test(toLead.stdout), toLead.stdout + toLead.stderr);
  expect("an item that is not on the ledger is refused, naming the ones that are", /is not on the skipped ledger/.test(cli("handback", "strategy/nope#x", "--at", now).stderr));

  const plan = spawnSync(process.execPath, ["packages/naive/src/engine/loop.ts", dir, "plan", "--at", now], { encoding: "utf8" });
  expect("naive loop plan ends with one line naming how much skipped work waits",
    plan.status === 0 && new RegExp(`skipped\\s+${found.length}\\s+${found.length} items of skipped work waiting`).test(plan.stdout), plan.stdout + plan.stderr);
  const planned = JSON.parse(spawnSync(process.execPath, ["packages/naive/src/engine/loop.ts", dir, "plan", "--at", now, "--json"], { encoding: "utf8" }).stdout) as { skipped: number };
  expect("and its JSON carries the count", planned.skipped === found.length, planned);

  expect("a missing venture folder and a bad command are usage errors", cli("--at", "tomorrow").status === 2 && cli("nonsense").status === 2);
} finally { rmSync(dir, { recursive: true, force: true }); }

if (failed) { console.error(`\n${failed} failed`); process.exit(1); }
console.log("\nskipped: all passed");
