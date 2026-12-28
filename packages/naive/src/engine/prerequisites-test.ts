// Tests prerequisites (EE-217): the pure verdict over facts, the override rule, the check the function modules are
// held to, the shipped chain of programs (B15 section 9, named `<function>/<process>`), and the lock end to end over
// venture folders made here, through `naive blocked`, what is
// due, the loop's plan, `naive agent run` and a write through the router, for an agent and for a person alike.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { runSync } from "../core/effect/run.ts";
import { due } from "./due.ts";
import type { DueProgram } from "./due.ts";
import { plan } from "./loop.ts";
import { resolve as resolveRoute } from "../records/routes/routes.ts";
import {
  allFlows, blockedForEffect, gatherFacts, blockedList, blockedWrite, judge, makerStart, overrideProblem, PRE_REGISTRATION, prerequisiteProblems,
  prerequisitesOf, reachedAt, recordRef, requireProblems, requirementsIn, routeKey, settledAt, startOffProblems, writersOf,
} from "./prerequisites.ts";
import { draftFile } from "./gate-drafts.ts";
import type { Facts, Flow, Requirement } from "./prerequisites.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failed++; };

// ---------------------------------------------------------------------------------------------------------------
// The verdict, over facts given as plain data.

const facts = (over: Partial<Facts> = {}): Facts => ({
  live: new Set(["strategy/problem"]), known: new Set(["strategy/problem", "strategy/icp"]),
  workflows: new Set(["strategy/1.1.1", "products/2.1.1"]), meetings: [], ran: new Set(), decisions: [], unresolved: new Map(), ...over,
});
const req = (kind: Requirement["kind"], ref: string): Requirement => ({ kind, ref });

expect("entries are read in kind order, records then meetings then decisions", requirementsIn({ decisions: ["d"], meetings: ["f/w"], records: ["r"] }).map((r) => r.kind).join() === "record,meeting,decision");
expect("no entries is met", judge([], facts()).met && judge(requirementsIn(undefined), facts()).met);
expect("a live record is met", judge([req("record", "strategy/problem")], facts()).met);

const noIcp = judge([req("record", "strategy/icp")], facts());
expect("a record that is not live blocks, and says to write it", !noIcp.met && noIcp.missing[0].state === "missing" && /no record is live at strategy\/icp/.test(noIcp.missing[0].why), noIcp);
const waits = judge([req("record", "strategy/icp")], facts({ held: new Map([["strategy/icp", "_drafts/strategy__icp.json.draft"]]) }));
expect("a record whose draft waits still blocks, and is said to wait for a person, not to be missing", !waits.met && /strategy\/icp is written and waits for a person: read _drafts\/strategy__icp\.json\.draft/.test(waits.missing[0]!.why) && !/no record is live/.test(waits.missing[0]!.why), waits.missing);
{
  const at = mkdtempSync(join(tmpdir(), "held-")); mkdirSync(join(at, "_drafts"), { recursive: true });
  writeFileSync(join(at, "venture.json"), JSON.stringify({ id: "h", name: "H" }));
  const heldOf = (refs: readonly string[]) => runSync(gatherFacts(at, refs.map((r) => req("record", r)))).held;
  expect("with no drafts nothing is held", heldOf(["strategy/problem", "strategy/goals"])?.size === 0);
  const filesAt = (ref: string): readonly string[] => { const { r } = resolveRoute(ref); return r?.kind === "record" ? r.files : []; };
  const files = ["strategy/problem", "strategy/goals"].map((r) => draftFile(filesAt(r)[0]!.replace("*", "g-1")));
  for (const f of files) writeFileSync(join(at, f), "{}");
  const got = heldOf(["strategy/problem", "strategy/goals", "strategy/icp"]);
  expect("the draft of a single record and of one of many is found, and a record nobody wrote has none", got?.get("strategy/problem") === files[0] && got?.get("strategy/goals") === files[1] && !got?.has("strategy/icp"), [...got ?? []]);
  rmSync(at, { recursive: true, force: true });
}
const unknownRoute = judge([req("record", "strategy/nowhere")], facts());
expect("a record route this install does not serve is unresolved, so it fails closed", !unknownRoute.met && unknownRoute.missing[0].state === "unresolved", unknownRoute);

// An entry that waits for a status: at least one record has it, and none is a step before it.
const NEXT = { draft: ["draft", "registered"], registered: ["registered", "judged"], judged: ["judged"] };
expect("an entry's status is read apart from its route", recordRef("a/b#judged").route === "a/b" && recordRef("a/b#judged").status === "judged" && recordRef("a/b").status === null);
expect("a status is settled by one judged record, whatever is still a draft", settledAt(NEXT, "judged", ["judged", "draft"]));
expect("a plan that was registered stays so when it is judged, and a second draft beside it changes nothing", reachedAt(NEXT, "registered", ["judged"]) && reachedAt(NEXT, "registered", ["registered", "draft"]) && reachedAt({ ...NEXT, judged: ["judged", "superseded"] }, "registered", ["superseded"]));
expect("a draft, a withdrawn draft and nothing at all are no registered plan", !reachedAt(NEXT, "registered", ["draft", "withdrawn", null]) && !reachedAt(NEXT, "registered", []));
expect("nothing there, one still open, and one that cannot be read each settle nothing", !settledAt(NEXT, "judged", []) && !settledAt(NEXT, "judged", ["judged", "registered"]) && !settledAt(NEXT, "judged", ["judged", null]));
const openTest = judge([req("record", "strategy/problem#judged")], facts({ known: new Set(["strategy/problem#judged"]) }));
expect("an unsettled status blocks, and says to finish the open one", !openTest.met && /finish the open one/.test(openTest.missing[0].why), openTest);

const noMeeting = judge([req("meeting", "strategy/1.1.1")], facts());
expect("a meeting nobody held blocks, and says to hold it and close it", !noMeeting.met && /strategy\/1\.1\.1 has not been worked through: run it with naive process 1\.1\.1/.test(noMeeting.missing[0].why), noMeeting);
expect("a meeting still open blocks", !judge([req("meeting", "strategy/1.1.1")], facts({ meetings: [{ workflow: "strategy/1.1.1", status: "open" }] })).met);
expect("a meeting closed without its goal reached blocks", !judge([req("meeting", "strategy/1.1.1")], facts({ meetings: [{ workflow: "strategy/1.1.1", status: "closed", outcome: { reached: "partly" } }] })).met);
expect("a meeting closed with its goal reached is met", judge([req("meeting", "strategy/1.1.1")], facts({ meetings: [{ workflow: "strategy/1.1.1", status: "closed", outcome: { reached: "yes" } }] })).met);
expect("a program that ran to its own end needs no second meeting about it", judge([req("meeting", "strategy/1.1.1")], facts({ ran: new Set(["strategy/1.1.1"]) })).met);
expect("another program's run opens nothing", !judge([req("meeting", "strategy/1.1.1")], facts({ ran: new Set(["products/2.1.1"]) })).met);
{
  const at = mkdtempSync(join(tmpdir(), "ran-")); mkdirSync(join(at, ".naive"), { recursive: true });
  const log = (line: Record<string, unknown>): boolean => { writeFileSync(join(at, ".naive/workflow-runs.jsonl"), `not json\n${JSON.stringify({ workflow: "strategy/1.1.1", at: "2026-12-23T00:00:00.000Z", outcome: "done", by: "strategy-agent", ...line })}\n`); return runSync(gatherFacts(at, [req("meeting", "strategy/1.1.1")])).ran.has("strategy/1.1.1"); };
  expect("a run the engine finished counts", log({ program: { version: "v" } }));
  expect("a run somebody only wrote down does not", !log({}));
  expect("a run that failed does not", !log({ program: { version: "v" }, outcome: "failed" }));
  rmSync(at, { recursive: true, force: true });
}
expect("a meeting entry naming no program is unresolved", judge([req("meeting", "strategy/nothing")], facts()).missing[0].state === "unresolved");
const unread = judge([req("meeting", "strategy/1.1.1")], facts({ unresolved: new Map([["meeting", "a meeting file cannot be read"]]) }));
expect("a meeting this cannot resolve fails closed, whatever the meetings say", !unread.met && unread.missing[0].state === "unresolved", unread);

expect("a decided decision is met", judge([req("decision", "d-1")], facts({ decisions: [{ id: "d-1", status: "decided" }] })).met);
expect("an open decision blocks, and says only a person decides it", /only a person decides it/.test(judge([req("decision", "d-1")], facts({ decisions: [{ id: "d-1", status: "open" }] })).missing[0].why));
expect("a decision the venture does not have blocks", !judge([req("decision", "d-1")], facts()).met);

const off = judge([req("record", "strategy/icp"), req("meeting", "strategy/1.1.1")], facts(), new Set(["strategy/icp", "meeting strategy/1.1.1"]));
expect("an entry a person turned off does not block, by ref or by kind and ref", off.met, off);
expect("the same entry named twice is one entry", judge([req("record", "strategy/icp"), req("record", "strategy/icp")], facts()).missing.length === 1);
expect("every entry that blocks is reported, not just the first", judge([req("record", "strategy/icp"), req("meeting", "strategy/1.1.1")], facts()).missing.length === 2);

// ---------------------------------------------------------------------------------------------------------------
// Who may override.

expect("a person who says who they are and why may override", overrideProblem({ actor: "person", override: { by: "Torian", why: "the meeting is on the calendar" } }) === null);
expect("an agent never overrides", /never overrides/.test(String(overrideProblem({ actor: "agent", override: { by: "strategy-agent", why: "it is fine" } }))));
expect("a person's call made while an agent is acting never overrides", /never overrides/.test(String(overrideProblem({ actor: "person", acting: true, override: { by: "Torian", why: "x" } }))));
expect("an override names the person", /names the person/.test(String(overrideProblem({ actor: "person", override: { why: "x" } }))));
expect("an override says why", /says why/.test(String(overrideProblem({ actor: "person", override: { by: "Torian" } }))));
expect("no override is no override", overrideProblem({ actor: "person" }) === "no override was named");

// ---------------------------------------------------------------------------------------------------------------
// The check the function modules are held to.

const flow = (id: string, over: Partial<Flow> = {}): [string, Flow] => [id, { id: id.split("/")[1], function: id.split("/")[0], ...over }];
const modules = new Map<string, Flow>([
  flow("a/intake", { steps: [{ id: "write", writes: ["strategy/problem"] }] }),
  flow("b/intake", { requires: { records: ["strategy/problem"], meetings: ["a/intake"] }, steps: [{ id: "write", writes: ["product/[id]"] }] }),
]);
const ok = { recordRoute: (ref: string) => ["strategy/problem", "product"].includes(ref), hasWorkflow: (id: string) => modules.has(id) };
expect("a chain that resolves has no findings", requireProblems(modules, ok).length === 0, requireProblems(modules, ok));
expect("a record entry that is no route is a finding", requireProblems(new Map([flow("b/x", { requires: { records: ["nowhere"] } })]), ok).some((p) => /is no record route/.test(p.error)));
expect("a meeting entry that is no workflow is a finding", requireProblems(new Map([flow("b/x", { requires: { meetings: ["a/gone"] } })]), ok).some((p) => /is no function workflow/.test(p.error)));
expect("a shipped workflow naming a decision is a finding", requireProblems(new Map([flow("b/x", { requires: { decisions: ["d-1"] } })]), ok).some((p) => /cannot know a venture's decision ids/.test(p.error)));
expect("a step's requires is checked too", requireProblems(new Map([flow("b/x", { steps: [{ id: "s", requires: { records: ["nowhere"] } }] })]), ok).some((p) => /step s names record nowhere/.test(p.error)));
const cycle = new Map<string, Flow>([
  flow("a/x", { requires: { records: ["product"] }, steps: [{ id: "s", writes: ["strategy/problem"] }] }),
  flow("b/y", { requires: { records: ["strategy/problem"] }, steps: [{ id: "s", writes: ["product/[id]"] }] }),
]);
expect("two workflows waiting on each other is a cycle, which would lock both for good", requireProblems(cycle, ok).some((p) => /requires is a cycle/.test(p.error)), requireProblems(cycle, ok));
expect("a workflow that requires a record it writes itself is not a cycle", requireProblems(new Map([flow("a/x", { requires: { records: ["strategy/problem"] }, steps: [{ id: "s", writes: ["strategy/problem"] }] })]), ok).length === 0);
// Two workflows that each write the record and each stand on it: neither waits on the other, so neither is locked.
const bothWrite = new Map<string, Flow>([
  flow("a/x", { steps: [{ id: "s", writes: ["strategy/problem"], requires: { records: ["strategy/problem"] } }] }),
  flow("a/y", { steps: [{ id: "s", writes: ["strategy/problem"], requires: { records: ["strategy/problem"] } }] }),
]);
expect("two workflows that each write a record they stand on are not a cycle, however many write it", requireProblems(bothWrite, ok).length === 0, requireProblems(bothWrite, ok));
// A workflow-level entry is not exempt: the lock holds the whole run, so writing the record in a step cannot open it.
const bothAtWorkflow = new Map<string, Flow>([
  flow("a/x", { requires: { records: ["strategy/problem"] }, steps: [{ id: "s", writes: ["strategy/problem"], requires: { records: ["product"] } }] }),
  flow("a/y", { requires: { records: ["product"] }, steps: [{ id: "s", writes: ["product/[id]"], requires: { records: ["strategy/problem"] } }] }),
]);
expect("a workflow-level entry on a record the workflow writes is still an edge, so a real deadlock is still a cycle",
  requireProblems(bothAtWorkflow, ok).some((p) => /requires is a cycle/.test(p.error)), requireProblems(bothAtWorkflow, ok));

// A workflow that requires a goal only adds beside one that is there. While another can write the first, nobody waits on it.
const addsGoal = new Map<string, Flow>([
  flow("a/first", { steps: [{ id: "s", writes: ["strategy/problem"] }] }),
  flow("a/review", { requires: { records: ["strategy/problem"] }, steps: [{ id: "s", writes: ["strategy/problem"] }] }),
  flow("b/plan", { requires: { records: ["strategy/problem"] }, steps: [{ id: "s", writes: ["strategy/problem"] }] }),
]);
expect("two workflows that only add to a record another one starts do not wait on each other", requireProblems(addsGoal, ok).length === 0, requireProblems(addsGoal, ok));
expect("with nobody left to write the first one, they do", requireProblems(new Map([...addsGoal].filter(([id]) => id !== "a/first")), ok).some((p) => /requires is a cycle/.test(p.error)));

expect("a collection route and its item route are one place", routeKey("strategy/goals/[id]") === "strategy/goals" && routeKey("product/*") === "product" && routeKey("strategy/problem") === "strategy/problem");

// What waits for the pre-registration (EE-220) is the moment a strategy document goes live (EE-700, live-after.ts), so no
// whole process may wait for it, whoever's it is (EE-714). The rule turns itself on when the route lands.
const writesBrief = new Map([flow("a/intake", { steps: [{ id: "s", writes: ["strategy/goals/[id]"] }] })]);
const noRoute = { ...ok, recordRoute: (ref: string) => ref !== PRE_REGISTRATION && ok.recordRoute(ref) };
const withRoute = { ...ok, recordRoute: (ref: string) => ref === PRE_REGISTRATION || ok.recordRoute(ref) };
expect("while the pre-registration route does not exist, nothing is asked of a workflow that writes a strategy record", requireProblems(writesBrief, noRoute).length === 0);
expect("once it exists, a workflow that writes a strategy record starts without it", requireProblems(writesBrief, withRoute).length === 0, requireProblems(writesBrief, withRoute));
expect("and one that requires it for its whole run is refused", requireProblems(new Map([flow("a/intake", { requires: { records: [PRE_REGISTRATION] }, steps: [{ id: "s", writes: ["strategy/goals/[id]"] }] })]), withRoute).some((p) => /EE-700/.test(p.error)));
expect("one that only adds a goal beside one that must be there need not require it", requireProblems(new Map([flow("a/plan", { requires: { records: ["strategy/goals"] }, steps: [{ id: "s", writes: ["strategy/goals/[id]"] }] })]), withRoute).every((p) => !/pre-registration/.test(p.error)));
expect("and one that also writes another strategy record starts without it too", requireProblems(new Map([flow("a/plan", { requires: { records: ["strategy/goals"] }, steps: [{ id: "s", writes: ["strategy/goals/[id]", "strategy/problem"] }] })]), withRoute).every((p) => !/pre-registration/.test(p.error)));
// A program has no steps (B15 section 9): one that writes the pre-registration itself registers inside its own run.
expect("a program that writes the pre-registration and the strategy brief registers in its own run, so it need not require it", requireProblems(new Map([flow("a/1.1.1", { writes: [`${PRE_REGISTRATION}/[id]`, "strategy/goals/[id]"] })]), withRoute).length === 0);
expect("a program that writes the strategy brief and not the pre-registration starts without it", requireProblems(new Map([flow("a/1.1.2", { writes: ["strategy/goals/[id]"] })]), withRoute).length === 0);
expect("and a program that requires it for its whole run is refused", requireProblems(new Map([flow("it/8.1.1", { requires: { records: [PRE_REGISTRATION] }, writes: ["strategy/goals/[id]"] })]), withRoute).some((p) => /EE-700/.test(p.error)));
expect("the chain Naive ships is clean under the rule the modules are checked by today", requireProblems(allFlows(), { recordRoute: (ref) => resolveRoute(ref).r?.kind === "record", hasWorkflow: (id) => allFlows().has(id) }).length === 0);

// ---------------------------------------------------------------------------------------------------------------
// The chain Naive ships, read from the programs (functions/programs-facts.json).

expect("strategy 1.1.1, which carries the strategy intake, is the root: it requires nothing", Object.keys(allFlows().get("strategy/1.1.1")?.requires ?? { x: 1 }).length === 0);
// EE-604: a process starts as soon as the records it reads are there. The chain EE-217 shipped is gone, and the
// pre-registration holds the moment a strategy document goes live, no process (EE-700).
const waiting = [...allFlows()].filter(([, w]) => requirementsIn(w.requires).length > 0);
expect("no program Naive ships waits for another program", waiting.every(([, w]) => (w.requires?.meetings ?? []).length === 0), waiting.map(([id]) => id));
expect("and none waits for a record as a whole", waiting.length === 0, waiting.map(([id]) => id));
expect("the strategy brief is written by strategy 1.1.2, which waits for no record as a whole, so the lock can always be opened", writersOf("strategy/problem").includes("strategy/1.1.2") && requirementsIn(allFlows().get("strategy/1.1.2")?.requires).length === 0, writersOf("strategy/problem"));

// ---------------------------------------------------------------------------------------------------------------
// A venture folder, end to end.

const repo = new URL("../../../..", import.meta.url).pathname;
// A command's output, both streams: a refusal is printed on stderr and an answer on stdout.
const node = (args: string[], env: Record<string, string> = {}) => { const p = spawnSync("node", args, { encoding: "utf8", env: { ...process.env, ...env } }); return { ...p, out: p.stdout + p.stderr }; };
const ws = mkdtempSync(join(tmpdir(), "naive-prereq-"));
const dir = join(ws, "ventures", "acme");
mkdirSync(join(dir, "strategy"), { recursive: true });
const write = (rel: string, body: unknown) => { mkdirSync(join(dir, rel.split("/").slice(0, -1).join("/")), { recursive: true }); writeFileSync(join(dir, rel), typeof body === "string" ? body : JSON.stringify(body, null, 2) + "\n"); };
write("venture.json", { id: "acme", name: "Acme", type: "software-startup", parent: null, owner: "self", status: "active", layers: {}, phase: "discovery", departments: ["strategy", "products"] });

// The order Naive no longer ships, set by this business for itself: its product work waits on its strategy brief and on the
// meeting that walked it, and the rest of its product work on 2.1.1. The lock below is held to it.
const OWN: Record<string, { records?: string[]; meetings?: string[]; off?: string[] }> = {
  "products/2.1.1": { records: ["strategy/goals", "strategy/icp", "strategy/problem"], meetings: ["strategy/1.1.1"] },
  ...Object.fromEntries([...allFlows().keys()].filter((id) => id.startsWith("products/") && id !== "products/2.1.1").map((id) => [id, { meetings: ["products/2.1.1"], ...(id === "products/2.1.2" ? { records: ["product"] } : {}) }])),
};
const settings = (more: Record<string, { off: string[]; meetings?: string[] }> = {}) => write("naive.config.json", { prerequisites: { set_by: { person: "Torian", at: "2026-11-26T20:20:00Z" }, workflows: { ...OWN, ...Object.fromEntries(Object.entries(more).map(([id, e]) => [id, { ...OWN[id], ...e }])) } } });
const blocked = () => runSync(blockedForEffect(dir));
expect("a business with no order of its own starts its product work at once, before any strategy record", blocked().get("products/2.1.1")?.met === true && blocked().get("products/2.1.2")?.met === true && blockedWrite(dir, { route: "product/kettle", table: "product/[id]" }) === null);
settings();
expect("with no strategy records, every program that waits on one is blocked, and no program of Strategy is", blocked().get("strategy/1.1.1")?.met === true && blocked().get("products/2.1.1")?.met === false && blocked().get("strategy/1.3.6")?.met === true, [...blocked()].map(([k, v]) => [k, v.met]));
expect("prerequisitesOf answers the one shape every caller reads", (() => { const p = prerequisitesOf(dir, "products/2.1.1"); return p.met === false && p.missing.every((m) => m.kind && m.ref && m.why && m.state); })(), prerequisitesOf(dir, "products/2.1.1"));
expect("an activity inherits its program's entries", prerequisitesOf(dir, "products/2.1.1", "2.1.1.1").missing.length === prerequisitesOf(dir, "products/2.1.1").missing.length);
expect("an activity the program does not have cannot be asked about", (() => { try { prerequisitesOf(dir, "products/2.1.1", "nope"); return false; } catch (e) { return /products\/2\.1\.1 has no activity nope/.test(String(e)); } })());
expect("an old workflow key is read as the program it became, its step on the program's ground", JSON.stringify(prerequisitesOf(dir, "products/intake", "ask-products")) === JSON.stringify(prerequisitesOf(dir, "products/2.1.1")));

write("strategy/problem.json", { venture: "acme", problem: "Nobody can tell what is blocked." });
write("strategy/icp/primary.json", { venture: "acme", id: "primary", name: "Solo founder" });
write("strategy/goals/telos.json", { venture: "acme", id: "telos", goal: "Know what is blocked." });
const withBrief = blocked();
expect("the records being live settles the record entries", withBrief.get("products/2.1.1")?.missing.every((m) => m.kind === "meeting") === true, withBrief.get("products/2.1.1"));
expect("the meeting a person must hold still blocks, and says to hold it and close it", withBrief.get("products/2.1.1")?.met === false && /strategy\/1\.1\.1 has not been worked through: run it with naive process 1\.1\.1/.test(withBrief.get("products/2.1.1")?.missing[0].why ?? ""), withBrief.get("products/2.1.1"));

// A meeting (EE-200) that walked the program but is not closed with its goal reached does not settle it. This one was
// written before the programs, so it names the old strategy intake, which is read as strategy/1.1.1.
const meeting = (over: Record<string, unknown>) => write("operations/meetings/founding-strategy.json", {
  venture: "acme", id: "founding-strategy", title: "Founding strategy", goal: "Settle what Acme is for and for whom.",
  outcome_expected: ["a problem record", "a primary customer profile"], workflow: "strategy/intake", called_by: "Torian",
  attendees: [{ id: "Torian", kind: "person" }, { id: "strategy-agent", kind: "agent" }], status: "open", opened_at: "2026-11-26T18:00:00Z",
  agenda: [{ id: "telos", title: "What is Acme for?", status: "done" }], ...over,
});
meeting({});
expect("a meeting still open does not settle the entry", blocked().get("products/2.1.1")?.met === false);
meeting({ status: "closed", closed_at: "2026-11-26T19:00:00Z", outcome: { reached: "partly", summary: "The customer is still open." } });
expect("a meeting closed without its goal reached does not settle it either", blocked().get("products/2.1.1")?.met === false);
meeting({ status: "closed", closed_at: "2026-11-26T19:00:00Z", outcome: { reached: "yes", summary: "Problem and customer settled, and drafted." } });
expect("the meeting closed with its goal reached unblocks the work that waited on it", blocked().get("products/2.1.1")?.met === true, blocked().get("products/2.1.1"));
expect("a program that waits on a record still missing stays blocked", blocked().get("marketing-and-sales/3.1.1") === undefined && blocked().get("products/2.1.2")?.met === false && blocked().get("products/2.1.2")?.missing.some((m) => m.ref === "product") === true, blocked().get("products/2.1.2"));
meeting({ workflow: "strategy/1.1.1", status: "closed", closed_at: "2026-11-26T19:00:00Z", outcome: { reached: "yes", summary: "Settled." } });
expect("a meeting that names the program by its key settles it the same way", blocked().get("products/2.1.1")?.met === true);
rmSync(join(dir, "operations/meetings/founding-strategy.json"));

// The meeting entry is the one a person opens. A venture turns it off under prerequisites, naming the person.
settings({ "products/2.1.1": { off: ["meeting strategy/1.1.1"] } });
expect("a person's naive.config.json entry opens that lock and nothing else", blocked().get("products/2.1.1")?.met === true && blocked().get("products/2.1.2")?.met === false && blocked().get("strategy/1.3.6")?.met === true, [...blocked()].map(([k, v]) => [k, v.met]));
expect("check-config takes an off that names an entry the program has", node([join(repo, "packages/naive/src/checks/check-config.ts"), dir]).status === 0);
// A config written before the programs names the old keys: each is read under the program it became.
settings({ "products/intake": { meetings: ["strategy/intake"], off: ["meeting strategy/intake"] } });
expect("an entry under the old workflow keys opens the same lock", blocked().get("products/2.1.1")?.met === true && blocked().get("products/2.1.2")?.met === false && node([join(repo, "packages/naive/src/checks/check-config.ts"), dir]).status === 0);
settings({ "products/2.1.1": { off: ["strategy/nothing"] } });
const badOff = node([join(repo, "packages/naive/src/checks/check-config.ts"), dir]);
expect("check-config fails an off that names no entry of that program, which would open nothing", badOff.status === 1 && /turns off strategy\/nothing/.test(badOff.out), badOff.out);
expect("prerequisiteProblems fails a program the venture does not have", prerequisiteProblems({ set_by: { person: "T", at: "x" }, workflows: { "finance/9.1.1": {} } }, ["strategy/1.1.1"]).some((p) => /not a program of a function this venture lists/.test(p)));
settings();

// naive blocked: hierarchical order, and what unblocks each one first.
const rows = runSync(blockedList(dir));
expect("naive blocked lists every program of the venture's functions, in phase then function then program order", rows.length === blocked().size && rows.every((r) => ["strategy", "products"].includes(r.function)), rows.map((r) => `${r.phase} ${r.workflow}`));
expect("each row says what unblocks it first", rows.filter((r) => !r.met).every((r) => r.first !== null && r.first.why.length > 0));
const cli = node([join(repo, "packages/naive/src/engine/prerequisites.ts"), dir, "--json"]);
const cliRows = JSON.parse(cli.stdout) as { blocked: number; workflows: { workflow: string; met: boolean }[] };
expect("the command answers the same, and counts what is blocked", cli.status === 0 && cliRows.blocked === rows.filter((r) => !r.met || r.lacks.length > 0).length, cli.stderr);

// What is due, and what the loop would do: blocked, never started.
const flows: DueProgram[] = [{ key: "products/2.1.1", function: "products", title: "Manage product and service portfolio", triggers: [{ kind: "schedule", every: "once" }] }];
const entries = due(flows, [], [], "2026-11-26T00:00:00.000Z", new Set(["products/2.1.1"]), [], blocked());
expect("a blocked program is blocked, not due, whatever its trigger says", entries[0].status === "blocked" && entries[0].missing.length > 0, entries[0]);
const steps = plan(entries, { mode: "auto", set_by: { person: "Torian", at: "x" } }, new Map(), true);
expect("the loop plans a blocked program as blocked and starts nothing, even in auto", steps.length === 1 && steps[0].action === "blocked" && /not met/.test(steps[0].why), steps);
expect("what is due says nothing is startable while it is blocked", due(flows, [], [], "2026-11-26T00:00:00.000Z", new Set(), [], blocked()).every((e) => e.status !== "due"));

// naive agent run refuses a blocked program by name.
const agent = node([join(repo, "packages/naive/src/engine/agents/run.ts"), "run", "products-agent", "Run it", "--venture", dir, "--workflow", "products/2.1.1", "--print"]);
expect("naive agent run refuses a blocked program and says what is missing", agent.status === 1 && /is blocked, so it was not run/.test(agent.stderr), agent.stderr || agent.stdout.slice(0, 200));
const open = node([join(repo, "packages/naive/src/engine/agents/run.ts"), "run", "strategy-agent", "Run it", "--venture", dir, "--workflow", "strategy/1.1.1", "--print"]);
expect("and runs one whose ground is there", open.status === 0, open.stderr);

// The router: a write to a route only blocked programs write is refused, for an agent and for a person alike.
const lock = blockedWrite(dir, { route: "product/kettle", table: "product/[id]" });
expect("the lock on a write names the programs that write the route and what they are missing", lock !== null && lock.workflows.includes("products/2.1.1") && lock.missing.length > 0, lock);
expect("a decision is never locked, so the question that opens a lock always gets through", blockedWrite(dir, { route: "decisions/x", table: "decisions/[id]" }) === null && blockedWrite(dir, { route: "operations/handoff/h1", table: "operations/handoff/[id]" }) === null);
expect("a route no program writes is not locked", blockedWrite(dir, { route: "strategy/alignment", table: "strategy/alignment" }) === null);

const mentura = (args: string[]) => node([join(repo, "packages/naive/src/interfaces/cli/mentura.ts"), ...args], { MENTURA_WORKSPACE: ws });
const card = join(ws, "card.json");
writeFileSync(card, JSON.stringify({ id: "kettle", name: "Kettle", description: "A kettle that knows when the water is right.", status: "idea" }) + "\n");
const asAgent = mentura(["product/kettle", "write", "--venture", "acme", "--input", card, "--json"]);
expect("an agent's write to a locked route is refused, naming the program that writes it and what it waits on", asAgent.status === 1 && /written by [^\n]*products\/2\.1\.1[^\n]* is blocked/.test(asAgent.out) && /strategy\/1\.1\.1 has not been worked through: run it with naive process 1\.1\.1/.test(asAgent.out), asAgent.out.slice(0, 400));
const asPerson = mentura(["product/kettle", "write", "--venture", "acme", "--as", "person", "--input", card, "--json"]);
expect("a person's write is refused too, and told how to pass or open the lock", asPerson.status === 1 && / is blocked/.test(asPerson.out) && /--override --by/.test(asPerson.out) && /naive blocked/.test(asPerson.out), asPerson.out.slice(0, 400));
const agentOverride = mentura(["product/kettle", "write", "--venture", "acme", "--input", card, "--override", "--by", "products-agent", "--why", "it is fine", "--json"]);
expect("an agent's override does not count", agentOverride.status === 1 && /never overrides/.test(agentOverride.out), agentOverride.out.slice(0, 400));
const noWhy = mentura(["product/kettle", "write", "--venture", "acme", "--as", "person", "--input", card, "--override", "--by", "Torian", "--json"]);
expect("a person's override with no reason does not count", noWhy.status === 1 && /says why/.test(noWhy.out), noWhy.out.slice(0, 400));
const passed = mentura(["product/kettle", "write", "--venture", "acme", "--as", "person", "--input", card, "--override", "--by", "Torian", "--why", "the meeting is on the calendar", "--json"]);
expect("a person's override with who and why writes the record", /"ok": true/.test(passed.out), passed.out.slice(0, 400));
const line = readFileSync(join(dir, "provenance.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as { entity: string; override?: { by: string; why: string; missing: string[] } }).at(-1);
expect("the provenance line keeps who overrode what and why", line?.override?.by === "Torian" && /meeting is on the calendar/.test(line?.override?.why ?? "") && (line?.override?.missing ?? []).some((m) => m.startsWith("meeting ")), line);
const again = mentura(["product/kettle", "write", "--venture", "acme", "--as", "person", "--input", card, "--json"]);
expect("the lock stays shut for the next write: an override is one write, not a setting", again.status === 1 && / is blocked/.test(again.out), again.out.slice(0, 300));

// The maker start (EE-270): a venture created with no type. Since EE-604 its product work, and every later function's,
// waits on nothing, as in any other business, so it has nothing to loosen.
const makerDir = join(ws, "ventures", "maker");
mkdirSync(makerDir, { recursive: true });
writeFileSync(join(makerDir, "venture.json"), JSON.stringify({ id: "maker", name: "Maker", parent: null, owner: "self", status: "active", layers: {}, phase: "discovery", departments: ["strategy", "products", "marketing-and-sales"] }, null, 2) + "\n");
const made = runSync(blockedForEffect(makerDir));
expect("in the maker start products 2.1.1 waits on nothing of the strategy intake", made.get("products/2.1.1")?.met === true, made.get("products/2.1.1"));
expect("and strategy 1.1.1, which carries the competitor review, waits on no strategy brief", made.get("strategy/1.1.1")?.met === true, made.get("strategy/1.1.1"));
expect("so a product card and a competitor record are not locked there", blockedWrite(makerDir, { route: "product/kettle", table: "product/[id]" }) === null && blockedWrite(makerDir, { route: "purpose/competitor/acme", table: "purpose/competitor/[id]" }) === null);
expect("nor does the rest of the strategy", made.get("strategy/1.3.6")?.met === true && made.get("strategy/1.1.2")?.met === true);
expect("the other products programs and what follows the market study start there too", ["products/2.1.2", "marketing-and-sales/3.1.2"].every((id) => made.get(id)?.met === true), made.get("products/2.1.2"));
expect("a business that set its own order keeps it: products 2.1.1 still waits there", prerequisitesOf(dir, "products/2.1.1").met === false);
expect("the maker start turns nothing off, because nothing is left to turn off", Object.keys(makerStart().off).length === 0, makerStart().off);
expect("the maker start's loosening is clean against the modules", startOffProblems(makerStart(), allFlows()).length === 0, startOffProblems(makerStart(), allFlows()));
expect("it may not loosen a function the maker start does not list, such as sales", startOffProblems({ departments: ["strategy", "products"], off: { "marketing-and-sales/3.1.1": ["record product"] } }, allFlows()).some((p) => /does not list/.test(p.error)));
expect("it may not name an entry the program does not ship, which would open nothing", startOffProblems({ departments: ["products"], off: { "products/2.1.1": ["record strategy/nowhere"] } }, allFlows()).some((p) => /not one of products\/2\.1\.1's requires/.test(p.error)));
expect("it may not name a program no module has", startOffProblems({ departments: ["products"], off: { "products/nowhere": ["meeting strategy/1.1.1"] } }, allFlows()).some((p) => /no function module has/.test(p.error)));

rmSync(ws, { recursive: true, force: true });

console.log(failed ? `\n${failed} failing` : "\nprerequisites: all pass");
process.exitCode = failed ? 1 : 0;
