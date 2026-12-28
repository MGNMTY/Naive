#!/usr/bin/env node
// A changed target carries the person's reason (EE-269, TargetChangedHasReason in the gap kind's contract). Every case
// starts from one business made with init-venture, with one accepted part, its gap open and its decision filed. A
// person changes the target, and the gap closes only when the reason is their own: one they gave when they decided,
// the agent's claim said again as theirs, or one they put on the record before. A reason an agent drafted, a reason in
// an agent's draft a person accepted and another person's reason all leave it open and blocking. A decision made before
// an approval's line said which reasons the person gave reads the same from the versions the log names, and with those
// gone the gap is open and says how to clear it. The first three cases run the commands, as a person and an agent do.
//
//   node packages/naive/src/interfaces/tests/gap-reason-test.ts

import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runSync } from "../../core/effect/run.ts";
import { approve, propose, reopen, rollback, type ReasonInput } from "../../engine/decisions.ts";
import { gateGaps, gapReport } from "../../engine/gap.ts";
import { call } from "../../router/router.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failed++; };
const src = new URL("../../", import.meta.url).pathname;
const root = mkdtempSync(join(tmpdir(), "gap-reason-"));
for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k);

type Gap = { state: string; blocking: boolean };
const D = "gap-business-buyer-type", QUESTION = "Change the thing, or change the target?";
const reason = (claim: string): ReasonInput[] => [{ kind: "for", claim }];
const AGENTS = reason("an agent's own claim"), MINE = reason("we sell to consumers now");

/** The business in one workspace: its commands, run as a person or as an agent, and its decision doors. */
const businessIn = (ws: string) => {
  const dir = join(ws, "v");
  const node = (file: string, args: string[], agent?: string, cwd = dir) => {
    const r = spawnSync(process.execPath, [join(src, file), ...args], { cwd, encoding: "utf8", env: { ...process.env, ...(agent ? { MENTURA_ACTOR_ID: agent } : {}) } });
    return { status: r.status, out: r.stdout + r.stderr };
  };
  const given = (name: string, value: unknown): string => { const f = join(ws, name); writeFileSync(f, JSON.stringify(value)); return f; };
  const mentura = (args: string[], agent?: string) => node("interfaces/cli/mentura.ts", [...args, "--venture", "v", "--workspace", ws], agent, ws);
  const file = (folder: string) => join(dir, folder, `decisions/${D}.decision.json`);
  return {
    dir, node, given, mentura,
    /** What naive target gap says of the one part, and what the module says, for the cases that call the doors. */
    printed: (): Gap | undefined => { const r = node("interfaces/cli/naive.ts", ["target", "gap", "--json"]); return (JSON.parse(r.out.slice(r.out.indexOf("{"))) as { targets: { parts: Gap[] }[] }).targets[0]?.parts[0]; },
    gap: (): Gap | undefined => runSync(gapReport(dir)).targets[0]?.parts[0],
    decide: (...more: string[]) => mentura(["decide", D, "--by", "Torian", "--confirm", D, "--answer", "change-the-target", ...more]),
    /** An agent words the open decision again and adds a reason of its own. */
    reword: () => propose(dir, { id: D, question: QUESTION, reasons: AGENTS }, { agentId: "strategy-agent" }),
    approve: (reasons?: ReasonInput[]) => approve(dir, D, { by: "Torian", answer: "change-the-target", ...(reasons ? { reasons } : {}) }),
    reopen: () => reopen(dir, D, { by: "Torian" }),
    rollback: (to: number) => rollback(dir, D, to, { by: "Torian" }),
    record: (folder = "strategy/target") => JSON.parse(readFileSync(file(folder), "utf8")) as Record<string, unknown>,
    /** One write of the decision through the router, by a named person or by an agent. */
    write: (input: unknown, who: { person?: string }, provenance: Record<string, unknown> = {}) => call({ venture: "v", workspace: ws, route: `decisions/${D}`, action: "write", input,
      ...(who.person ? { actor: "person", provenance: { agent: { id: who.person }, ...provenance } } : { actor: "agent", actor_id: "strategy-agent" }) }),
    /** The log as it was before an approval's line said which reasons the person gave. */
    older: () => { const f = join(dir, "provenance.jsonl"); writeFileSync(f, readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => { const e = JSON.parse(l) as Record<string, unknown>; delete e.reasons_given; return `${JSON.stringify(e)}\n`; }).join("")); },
    withoutVersions: () => rmSync(join(dir, ".naive/blobs"), { recursive: true }),
  };
};
const copyOf = (from: string, id: string) => { cpSync(join(root, from), join(root, id), { recursive: true }); return businessIn(join(root, id)); };
const business = (id: string) => copyOf("filed", id);

try {
  mkdirSync(join(root, "start"));
  const start = businessIn(join(root, "start"));
  start.node("engine/init-venture.ts", [start.dir, "v"], undefined, root);
  writeFileSync(join(start.dir, "people/people.json"), JSON.stringify({ venture: "v", mode: "team", people: [{ id: "founder", name: "Torian", role: "founder" }, { id: "ana", name: "Ana", role: "co-founder" }] }));
  const part = start.given("part.json", { id: "buyer-type", slot: { anatomy: "customer", cell: "customer_type" }, value: "business", origin: { kind: "original" } });
  start.node("interfaces/cli/naive.ts", ["target", "propose", "--part", part], "strategy-agent");
  start.node("interfaces/cli/naive.ts", ["target", "accept", "buyer-type", "--by", "Torian"]);
  copyOf("start", "filed").node("interfaces/cli/naive.ts", ["target", "gap", "--propose"], "strategy-agent");

  // The person's reason, none, and an agent's, by the commands.
  const plain = business("plain");
  const d0 = plain.decide();
  expect("TargetChangedHasReason: a person who changes the target and gives no reason leaves the gap open", d0.status === 0 && plain.printed()?.state === "open" && plain.printed()?.blocking === true, { d0, gap: plain.printed() });
  const own = business("own");
  const d1 = own.decide("--reason", "we sell to consumers now");
  expect("TargetChangedHasReason: a person who gives a reason changes the target", d1.status === 0 && own.printed()?.state === "target_changed", { d1, gap: own.printed() });
  const borrowed = business("borrowed");
  const words = borrowed.given("words.json", { id: D, question: QUESTION, reasons: AGENTS });
  const reworded = borrowed.mentura(["propose", "--input", words, "--as", "strategy-agent"], "strategy-agent");
  const d2 = borrowed.decide();
  expect("TargetChangedHasReason: an agent's reason on the decision is not the person's, so with none of their own the gap stays open",
    reworded.status === 0 && d2.status === 0 && borrowed.printed()?.state === "open" && borrowed.printed()?.blocking === true, { reworded: reworded.status, decided: d2.out, gap: borrowed.printed() });
  expect("the approval still keeps the agent's reason on the record", JSON.stringify(borrowed.record().reasons).includes("an agent's own claim"), borrowed.record());

  // The person's own beside the agent's, and the agent's claim said again as theirs.
  const beside = business("beside");
  const r3 = beside.reword(), d3 = beside.approve(MINE);
  expect("a person's reason beside an agent's changes the target", r3.ok && d3.ok && beside.gap()?.state === "target_changed", { r3, d3, gap: beside.gap() });
  const restated = business("restated");
  const r4 = restated.reword(), d4 = restated.approve(AGENTS);
  expect("a person who says the agent's exact claim as their own reason has given a reason", r4.ok && d4.ok && restated.gap()?.state === "target_changed", { r4, d4, gap: restated.gap() });

  // Written through the router before deciding. Only the business's own decisions/ folder has a route, so the decision
  // is proposed there first, and naive target gap reads it by its id.
  const routed = (id: string) => { const b = copyOf("start", id); return { ...b, filed: propose(b.dir, { id: D, question: QUESTION }, { agentId: "strategy-agent" }) }; };
  const earlier = routed("earlier");
  const wrote = await earlier.write({ ...earlier.record(""), reasons: MINE }, { person: "Torian" });
  const d5 = earlier.approve();
  expect("a reason the person put on the record before deciding is theirs", wrote.ok && d5.ok && earlier.gap()?.state === "target_changed", { wrote, d5, gap: earlier.gap() });
  const byId = routed("by-id");
  const wroteById = await byId.write({ ...byId.record(""), reasons: MINE }, { person: "founder" });
  const d6 = byId.approve();
  expect("a person written once by their id and once by their name is one person", wroteById.ok && d6.ok && byId.gap()?.state === "target_changed", { wroteById, d6, gap: byId.gap() });
  const anas = routed("anas");
  const wroteAna = await anas.write({ ...anas.record(""), reasons: reason("Ana's reason") }, { person: "Ana" });
  const d7 = anas.approve();
  expect("another person's reason is not the reason of the person who changes the target", wroteAna.ok && d7.ok && anas.gap()?.state === "open", { wroteAna, d7, gap: anas.gap() });
  const accepted = routed("accepted");
  const held = await accepted.write({ ...accepted.record(""), status: "decided", answer: "change-the-target", reasons: AGENTS,
    provenance: { drafted_by: { kind: "agent", id: "strategy-agent" }, approved_by: "Torian", approved_at: "2026-12-26T00:00:00Z", phase: "discovery" } }, {});
  const yes = accepted.mentura(["accept", `decisions/${D}`, "--by", "Torian", "--confirm", `decisions/${D}`]);
  expect("a reason in an agent's draft stays the agent's when a person accepts the draft", held.ok && yes.status === 0 && accepted.record("").status === "decided" && accepted.gap()?.state === "open", { held, yes, gap: accepted.gap() });

  // Reopened and rolled back: a reason stays whose it was.
  const o1 = own.reopen(), back = own.rollback(1);
  expect("a rollback to the version a person gave their reason for changes the target again", o1.ok && back.ok && own.gap()?.state === "target_changed", { o1, back, gap: own.gap() });
  const o2 = borrowed.reopen(), backToAgents = borrowed.rollback(1);
  expect("a rollback does not turn the agent's reason into the person's", o2.ok && backToAgents.ok && borrowed.gap()?.state === "open", { o2, backToAgents, gap: borrowed.gap() });
  const o3 = borrowed.reopen(), cleared = borrowed.approve(MINE);
  expect("the gap an agent's reason left open clears once the person decides again with their own", o3.ok && cleared.ok && borrowed.gap()?.state === "target_changed", { o3, cleared, gap: borrowed.gap() });

  // Decided before an approval's line said which reasons the person gave.
  const oldOwn = business("old-own");
  const r8 = oldOwn.reword(), d8 = oldOwn.approve(MINE);
  oldOwn.older();
  expect("an older decision: a reason that came onto the record when the person decided is theirs, so the gap does not open again", r8.ok && d8.ok && oldOwn.gap()?.state === "target_changed", oldOwn.gap());
  const oldAgents = business("old-agents");
  const r9 = oldAgents.reword(), d9 = oldAgents.approve();
  oldAgents.older();
  expect("an older decision: a reason an agent put on the record before the person decided is the agent's, so the gap is open", r9.ok && d9.ok && oldAgents.gap()?.state === "open", oldAgents.gap());
  oldOwn.withoutVersions();
  const blocking = runSync(gateGaps(oldOwn.dir)).blocking;
  expect("an older decision whose earlier versions are gone: nothing says whose the reason is, so the gap is open and says how to clear it",
    oldOwn.gap()?.state === "open" && blocking.length === 1 && !!blocking[0]?.clears.includes(`mentura reopen ${D}`), { gap: oldOwn.gap(), blocking });
  const copy = business("copy");
  const r10 = copy.reword(), d10 = copy.approve(AGENTS);
  copy.withoutVersions();
  expect("a reason the person gave when they decided is theirs in a copy of the business that has no earlier versions", r10.ok && d10.ok && copy.gap()?.state === "target_changed", copy.gap());
} finally { rmSync(root, { recursive: true, force: true }); }
if (failed) { console.error(`\n${failed} failing`); process.exit(1); }
console.log("\nall passing");
