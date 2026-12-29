#!/usr/bin/env node
// A generated kind's lifecycle through the router (EE-305, EE-300) on a venture made with init-venture. No record
// type is named in the router: each of these doors comes from its schema's transitions block, so what is tested
// here is the one generic path, with a bug and a support case (the shared case lifecycle), a meeting (its own status and each agenda
// item's, which is a list item) and a goal (the plan lifecycle that replaced the hand-written table in goals.ts).
//
//   node packages/naive/src/interfaces/tests/record-door-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { batch } from "../../router/context.ts";
import { wrap } from "../../router/kit-boundary.ts";
import { call } from "../../router/router.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 600)}`}`); if (!ok) failed++; };
const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "record-door-"));
const dir = join(ws, "v");

const env = (): NodeJS.ProcessEnv => {
  const e: NodeJS.ProcessEnv = { ...process.env };
  for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(e, k);
  return e;
};

type Result = { ok: boolean; error?: string; gate_rule?: string; refused_by?: string; result?: { draft?: boolean; note?: string } };
const write = (route: string, input: unknown, agent?: string): Promise<Result> =>
  call({ venture: "v", workspace: ws, route, action: "write", ...(agent ? { actor_id: agent } : { actor: "person" as const }), input }) as Promise<Result>;
const stored = (path: string): Record<string, unknown> => JSON.parse(readFileSync(join(dir, path), "utf8")) as Record<string, unknown>;

const bug = (status: string): Record<string, unknown> => ({ id: "b1", title: "The page does not load", severity: "P1", status, found_in: "0.1.0" });
const meeting = (status: string, agenda: Record<string, unknown>[]): Record<string, unknown> => ({
  id: "m1", title: "Weekly review", goal: "Agree what ships", outcome_expected: ["A list of what ships"],
  called_by: "founder", attendees: [{ id: "founder", kind: "person" }], status, agenda,
  ...(status === "open" || status === "closed" || status === "abandoned" ? { opened_at: "2026-12-08T09:00:00Z" } : {}),
  ...(status === "closed" ? { outcome: { reached: "yes", summary: "We agreed what ships" }, closed_at: "2026-12-08T10:00:00Z" } : {}),
});
const goal = (status: string): Record<string, unknown> => ({
  id: "g1", kind: "venture", statement: "Ten paying customers by March", owner: "founder", status,
  measures: [{ id: "customers", statement: "paying customers", target: "10" }],
  ...(status === "proposed" ? {} : { status_by: "Torian", status_at: "2026-12-08T09:00:00Z" }),
});

try {
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8", env: env() });
  expect("init-venture makes the venture", init.status === 0, init.stderr);
  writeFileSync(join(dir, "people/people.json"), JSON.stringify({ venture: "v", mode: "solo", people: [{ id: "founder", name: "Torian", role: "founder" }] }, null, 2));

  // A bug: the shared case lifecycle, where every move is a person's, so an agent's is held as a draft (EE-628).
  const agentFiles = await write("product/bugs/b1", bug("open"), "products-agent");
  expect("an agent filing a bug is held as a draft, and no bug is written",
    agentFiles.ok === true && agentFiles.result?.draft === true && /only a person/.test(agentFiles.result?.note ?? "") && !existsSync(join(dir, "product/bugs/b1.json")), agentFiles);
  const filed = await write("product/bugs/b1", bug("open"));
  expect("a person files it, which the table's first row allows from absent", filed.ok === true && filed.result?.draft !== true, filed);
  expect("the record says open", stored("product/bugs/b1.json").status === "open", stored("product/bugs/b1.json"));

  const agentStarts = await write("product/bugs/b1", bug("in-progress"), "products-agent");
  expect("an agent starting it is held as a draft, and it stays open",
    agentStarts.ok === true && agentStarts.result?.draft === true && stored("product/bugs/b1.json").status === "open", agentStarts);
  const started = await write("product/bugs/b1", bug("in-progress"));
  expect("a person starts it", started.ok === true && stored("product/bugs/b1.json").status === "in-progress", started);

  for (const agent of [undefined, "products-agent"]) {
    const unfixed = await write("product/bugs/b1", bug("open"), agent);
    expect(`a move no row carries is refused for ${agent ? "an agent" : "a person"}, naming where it is and where it does not go`,
      unfixed.ok === false && /b1 is in-progress: a bug does not go from in-progress to open/.test(unfixed.error ?? "")
      && unfixed.gate_rule === "record-lifecycle" && unfixed.refused_by === "bug", unfixed);
  }
  expect("the refusal wrote nothing", stored("product/bugs/b1.json").status === "in-progress", stored("product/bugs/b1.json"));

  const agentFixes = await write("product/bugs/b1", bug("fixed"), "products-agent");
  expect("an agent calling it fixed is held as a draft",
    agentFixes.ok === true && agentFixes.result?.draft === true && stored("product/bugs/b1.json").status === "in-progress", agentFixes);
  const fixed = await write("product/bugs/b1", bug("fixed"));
  expect("a person calling it fixed passes", fixed.ok === true && stored("product/bugs/b1.json").status === "fixed", fixed);
  const dup = await write("product/bugs/b1", bug("duplicate"));
  expect("a fixed bug does not become a duplicate: mark-duplicate comes from open or in-progress",
    dup.ok === false && /does not go from fixed to duplicate/.test(dup.error ?? ""), dup);

  const phone = { ...bug("fixed"), title: "The page does not load on a phone" };
  const agentEdits = await write("product/bugs/b1", phone, "products-agent");
  expect("an agent's change to a bug a person calls fixed is held too, though the status stays",
    agentEdits.ok === true && agentEdits.result?.draft === true && stored("product/bugs/b1.json").title === "The page does not load", agentEdits);
  const edited = await write("product/bugs/b1", phone);
  expect("a person's write that keeps the status is a plain write", edited.ok === true && stored("product/bugs/b1.json").title === "The page does not load on a phone", edited);

  const agentWhole = await write("product/bugs/b2", { ...bug("fixed"), id: "b2" }, "products-agent");
  expect("an agent writing a bug whole as already fixed is held as a draft",
    agentWhole.ok === true && agentWhole.result?.draft === true && !existsSync(join(dir, "product/bugs/b2.json")), agentWhole);
  const b2 = await write("product/bugs/b2", { ...bug("fixed"), id: "b2" });
  expect("a person may write a bug that is already fixed whole, because every hop from absent is a person's", b2.ok === true && b2.result?.draft !== true, b2);

  // A support case: only a person moves it, and Naive's own triage (6.2.2.2) still fills in what a new one is about.
  const supportCase = (more: Record<string, unknown>): Record<string, unknown> => ({ id: "c1", opened: "2026-12-08T10:00:00Z", channel: "email", kind: "problem", customer: "test-cafe", summary: "The draft is empty", status: "new", ...more });
  const triaging = (input: unknown): Promise<Result> =>
    call({ venture: "v", workspace: ws, route: "support/cases/c1", action: "write", actor: "agent", actor_id: "customer-service-agent", via: "program", input }) as Promise<Result>;
  const programFiles = await triaging(supportCase({}));
  expect("a program filing a case is held as a draft", programFiles.ok === true && programFiles.result?.draft === true && !existsSync(join(dir, "support/cases/c1.json")), programFiles);
  const caseFiled = await write("support/cases/c1", supportCase({}));
  expect("a person files a case", caseFiled.ok === true && caseFiled.result?.draft !== true, caseFiled);
  const labels = { reason: "billing", severity: "P2" };
  const agentLabels = await write("support/cases/c1", supportCase(labels), "customer-service-agent");
  expect("an agent labelling a new case is held as a draft", agentLabels.ok === true && agentLabels.result?.draft === true && stored("support/cases/c1.json").reason === undefined, agentLabels);
  const labelled = await triaging(supportCase(labels));
  expect("Naive's own triage labels a new case", labelled.ok === true && labelled.result?.draft === false && stored("support/cases/c1.json").reason === "billing" && stored("support/cases/c1.json").severity === "P2", labelled);
  const reworded = await triaging(supportCase({ ...labels, summary: "All is well" }));
  expect("a program changing what the customer said is held", reworded.ok === true && reworded.result?.draft === true && stored("support/cases/c1.json").summary === "The draft is empty", reworded);
  const programTakes = await triaging(supportCase({ ...labels, status: "open" }));
  expect("a program taking the case on is held, because that is a person's", programTakes.ok === true && programTakes.result?.draft === true && stored("support/cases/c1.json").status === "new", programTakes);
  const taken = await write("support/cases/c1", supportCase({ ...labels, status: "open" }));
  expect("a person takes it on", taken.ok === true && stored("support/cases/c1.json").status === "open", taken);
  const relabelled = await triaging(supportCase({ status: "open", reason: "billing", severity: "P3" }));
  expect("once a person has taken it on, a program's change to its severity is held", relabelled.ok === true && relabelled.result?.draft === true && stored("support/cases/c1.json").severity === "P2", relabelled);

  // A meeting: only a person ends one, so an agent's close is held as a draft rather than refused.
  const called = await write("operations/meeting/m1", meeting("planned", [{ id: "a1", title: "What ships", status: "pending" }]), "operations-agent");
  expect("an agent calls a meeting", called.ok === true, called);
  const opened = await write("operations/meeting/m1", meeting("open", [{ id: "a1", title: "What ships", status: "pending" }]), "operations-agent");
  expect("an agent opens it", opened.ok === true && stored("operations/meetings/m1.json").status === "open", opened);

  const agentCloses = await write("operations/meeting/m1", meeting("closed", [{ id: "a1", title: "What ships", status: "done" }]), "operations-agent");
  expect("an agent closing it is held as a draft, because only a person ends a meeting",
    agentCloses.ok === true && agentCloses.result?.draft === true && /only a person moves a meeting that way/.test(agentCloses.result?.note ?? ""), agentCloses);
  expect("the held draft left the record open", stored("operations/meetings/m1.json").status === "open", stored("operations/meetings/m1.json"));

  const agendaMoved = await write("operations/meeting/m1", meeting("open", [{ id: "a1", title: "What ships", status: "skipped" }]), "operations-agent");
  expect("an agent skips an agenda item, which is anyone's", agendaMoved.ok === true, agendaMoved);
  const itemBack = await write("operations/meeting/m1", meeting("open", [{ id: "a1", title: "What ships", status: "done" }]), "operations-agent");
  expect("a skipped item is worked", itemBack.ok === true, itemBack);
  const itemAgain = await write("operations/meeting/m1", meeting("open", [{ id: "a1", title: "What ships", status: "pending" }]), "operations-agent");
  expect("an item that is done does not go back to pending: done absorbs",
    itemAgain.ok === false && /item a1 is done/.test(itemAgain.error ?? "") && itemAgain.refused_by === "meeting", itemAgain);

  const added = await write("operations/meeting/m1", meeting("open", [{ id: "a1", title: "What ships", status: "done" }, { id: "a2", title: "What waits", status: "pending" }]), "operations-agent");
  expect("an item added while the meeting is open passes, because each item is its own node", added.ok === true, added);

  const personCloses = await write("operations/meeting/m1", meeting("closed", [{ id: "a1", title: "What ships", status: "done" }, { id: "a2", title: "What waits", status: "done" }]));
  expect("a person closes it", personCloses.ok === true && stored("operations/meetings/m1.json").status === "closed", personCloses);
  const reopen = await write("operations/meeting/m1", meeting("open", [{ id: "a1", title: "What ships", status: "done" }, { id: "a2", title: "What waits", status: "done" }]));
  expect("a closed meeting stays closed for a person too", reopen.ok === false && /does not go from closed to open/.test(reopen.error ?? ""), reopen);

  // ClosedLeavesNoPendingItem (MeetingWalk.tla): the schema's allOf holds it on every write of the record, whoever writes.
  const items = (...statuses: string[]): Record<string, unknown>[] => statuses.map((status, i) => ({ id: `i${i + 1}`, title: `Item ${i + 1}`, status }));
  const put = (id: string, status: string, agenda: Record<string, unknown>[], agent?: string): Promise<Result> => write(`operations/meeting/${id}`, { ...meeting(status, agenda), id }, agent);
  const held = (id: string): Record<string, unknown> => stored(`operations/meetings/${id}.json`);
  const pendingIn = (id: string): number => (held(id).agenda as { status: string }[]).filter((i) => i.status === "pending").length;
  await put("m2", "planned", items("pending", "pending"));
  await put("m2", "open", items("done", "pending"));
  const left = await put("m2", "closed", items("done", "pending"));
  expect("ClosedLeavesNoPendingItem: a person closing a meeting with one item still pending is refused, and it stays open",
    left.ok === false && /does not match .*meeting\.schema\.json/.test(left.error ?? "") && /agenda/.test(left.error ?? "") && held("m2").status === "open", left);
  const leftByAgent = await put("m2", "closed", items("done", "pending"), "operations-agent");
  expect("ClosedLeavesNoPendingItem: an agent's close with an item pending is refused, not kept as a draft a person could accept", leftByAgent.ok === false && held("m2").status === "open", leftByAgent);
  const whole = { ...meeting("closed", items("done", "done")), id: "m2" };
  const { outcome: _outcome, ...noOutcome } = whole as Record<string, unknown>;
  const { closed_at: _closedAt, ...noTime } = whole as Record<string, unknown>;
  const [bare, timeless] = [await write("operations/meeting/m2", noOutcome), await write("operations/meeting/m2", noTime)];
  expect("ClosedLeavesNoPendingItem: a close with no outcome, or no time it closed, is refused too", bare.ok === false && timeless.ok === false && held("m2").status === "open", { bare, timeless });
  const worked = await put("m2", "closed", items("done", "skipped"));
  expect("ClosedLeavesNoPendingItem: the same meeting closes once no item is pending, a skipped one included", worked.ok === true && held("m2").status === "closed", worked);
  const added2 = await put("m2", "closed", items("done", "skipped", "pending"));
  const revisited = await put("m2", "closed", items("done", "pending"));
  expect("ClosedLeavesNoPendingItem: a closed meeting takes no new pending item, and a skipped one does not go back to pending", added2.ok === false && revisited.ok === false && pendingIn("m2") === 0, { added2, revisited });
  const bornClosed = await put("m3", "closed", items("pending"));
  expect("ClosedLeavesNoPendingItem: a meeting written down after it ended is refused with an item pending", bornClosed.ok === false && !existsSync(join(dir, "operations/meetings/m3.json")), bornClosed);
  await put("m4", "planned", items("pending"));
  await put("m4", "open", items("pending"));
  const dropped = await put("m4", "abandoned", items("pending"));
  expect("ClosedLeavesNoPendingItem: a meeting ended without an outcome keeps its pending item, because the rule is about a closed one", dropped.ok === true && held("m4").status === "abandoned" && pendingIn("m4") === 1, dropped);
  await put("m5", "planned", items("done"));
  await put("m5", "open", items("done"));
  await Promise.all([put("m5", "closed", items("done")), put("m5", "open", items("done", "pending"), "operations-agent")]);
  expect("ClosedLeavesNoPendingItem: a close and a new pending item written at once never leave a closed meeting with an item pending", held("m5").status !== "closed" || pendingIn("m5") === 0, held("m5"));

  // A goal: the plan lifecycle, which is what the hand-written LIFECYCLE in engine/goals.ts used to say.
  const proposed = await write("strategy/goals/g1", goal("proposed"), "strategy-agent");
  expect("an agent proposing a goal is held as a draft",
    proposed.ok === true && proposed.result?.draft === true && !existsSync(join(dir, "strategy/goals/g1.json")), proposed);
  const planned = await write("strategy/goals/g1", goal("proposed"));
  expect("a person proposes it", planned.ok === true && planned.result?.draft !== true && stored("strategy/goals/g1.json").status === "proposed", planned);
  const activated = await write("strategy/goals/g1", goal("active"));
  expect("a person activates it", activated.ok === true && stored("strategy/goals/g1.json").status === "active", activated);
  const agentMeets = await write("strategy/goals/g1", { ...goal("met"), result: { note: "eleven of them" } }, "strategy-agent");
  expect("an agent settling it is held as a draft, because only a person settles a goal",
    agentMeets.ok === true && agentMeets.result?.draft === true, agentMeets);
  const met = await write("strategy/goals/g1", { ...goal("met"), result: { note: "eleven of them" } });
  expect("a person settles it", met.ok === true && stored("strategy/goals/g1.json").status === "met", met);
  const missed = await write("strategy/goals/g1", { ...goal("missed"), result: { note: "nine" } });
  expect("a met goal does not become missed: a settled goal reopens only to active",
    missed.ok === false && /a met goal does not become missed/.test(missed.error ?? "")
    && /reopens only to active/.test(missed.error ?? ""), missed);
  const reopened = await write("strategy/goals/g1", goal("active"));
  expect("a settled goal reopens to active", reopened.ok === true && stored("strategy/goals/g1.json").status === "active", reopened);

  // A service: a catalog type on a shared shape, whose create is a draft Naive's own code or a person writes.
  const service = (id: string): Record<string, unknown> => ({ id, name: "Booking", description: "Takes a booking.", status: "proposed" });
  const byAgent = await write("it/services/d1", service("d1"), "it-agent");
  expect("an agent creating one is held as a draft", byAgent.ok === true && byAgent.result?.draft === true && !existsSync(join(dir, "it/services/d1.json")), byAgent);
  const byProgram = await call({ venture: "v", workspace: ws, route: "it/services/d2", action: "write", actor: "agent", actor_id: "it-agent", via: "program", input: service("d2") }) as Result;
  expect("a program creating one lands", byProgram.ok === true && byProgram.result?.draft === false && stored("it/services/d2.json").status === "proposed", byProgram);
  const putInForce = await call({ venture: "v", workspace: ws, route: "it/services/d2", action: "write", actor: "agent", actor_id: "it-agent", via: "program", input: { ...service("d2"), status: "active" } }) as Result;
  expect("a program putting it in force is held, because that is a person's", putInForce.ok === true && putInForce.result?.draft === true && stored("it/services/d2.json").status === "proposed", putInForce);
  const kit = wrap({ name: "desk", package: "it", boundary: { reads: [], writes: ["it/services/*"], use_model: [] } });
  const byKit = await kit({ venture: "v", workspace: ws, route: "it/services/d3", action: "write", via: "program", input: service("d3") }) as Result;
  expect("a kit that says it is a program is still an agent", byKit.ok === true && byKit.result?.draft === true && !existsSync(join(dir, "it/services/d3.json")), byKit);
  const listed = { route: "it/services/d5", action: "write", actor: "agent", actor_id: "it-agent", via: "program", input: service("d5") };
  const byBatch = await batch({ venture: "v", workspace: ws, via: "cli", calls: [listed] }) as { result: { ok: boolean; result?: { draft?: boolean } }[] };
  expect("a call in a batch that says it is a program is still an agent", byBatch.result[0]?.ok === true && byBatch.result[0]?.result?.draft === true && !existsSync(join(dir, "it/services/d5.json")), byBatch);
  const byPerson = await write("it/services/d4", service("d4"));
  expect("a person creating one lands", byPerson.ok === true && stored("it/services/d4.json").status === "proposed", byPerson);
} finally {
  rmSync(ws, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exitCode = failed ? 1 : 0;
