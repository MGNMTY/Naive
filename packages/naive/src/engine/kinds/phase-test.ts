// Tests the phase kind (EE-264, EE-300, phase.ts): the business's lifecycle phase on the venture graph's one machine.
// The reference is the TLC-checked model docs/master/C1-the-venture-and-the-13-functions/models/phase/Phase.tla: every move is one the person chose
// (an advance through the gate, a skip with an override, a recycle with its decision), every move back has a decided
// recycle decision for exactly that move (BackMovesDecided), and a change decided on a phase the business has since
// left is refused, which is the compare the Fixed config (PhaseLock.cfg, Lock = TRUE) adds.
//
//   node packages/naive/src/engine/kinds/phase-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Deferred, Effect, Exit } from "effect";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import { nodeFs, VentureFs, type VentureFsShape } from "../../core/effect/fs.ts";
import { runPromise, runSync } from "../../core/effect/run.ts";
import { changePhase, PHASE_LOCK } from "../freshness.ts";
import { loadPhases } from "../../phases/phases.ts";
import { PHASE_IDS, REGISTERED, phase, transition, type PhaseId, type PhasePayload } from "./phase.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };

const repo = new URL("../../../../../", import.meta.url).pathname;
const schemaEnum = (JSON.parse(readFileSync(`${repo}packages/naive/src/records/venture.schema.json`, "utf8")) as { properties: { phase: { enum: string[] } } }).properties.phase.enum;
expect("the kind's phases are the phase modules' and venture.json's, in order", PHASE_IDS.join() === runSync(loadPhases()).map((p) => p.id).join() && PHASE_IDS.join() === schemaEnum.join(), [PHASE_IDS, schemaEnum]);
expect("the table breaks no rule every kind is held to", kindProblems(new Map(REGISTERED.map((k) => [k.id, k]))).length === 0, kindProblems(new Map(REGISTERED.map((k) => [k.id, k]))));
expect("no phase is absorbing: a recycle leaves even the last", PHASE_IDS.every((p) => phase.states[p].absorbing !== true));

const ahead = (from: PhaseId, to: PhaseId, extra: Record<string, unknown> = {}) => ({ to, read: from, gate: true, ...extra });
const back = (from: PhaseId, to: PhaseId, extra: Record<string, unknown> = {}) => ({ to, read: from, why: "retention fell", by: "Ada", by_refused: null, items: ["retention"], known_items: ["retention", "revenue"], decision: "recycle-1", ...extra });

// Advance.
expect("a person advances one phase through a passed gate", transition("discovery", "advance", "person", ahead("discovery", "validation")).to === "validation");
const agentAdvance = transition("discovery", "advance", "agent", ahead("discovery", "validation"));
expect("an agent's advance is refused, not held: a phase change is a person's", agentAdvance.to === "discovery" && agentAdvance.refused?.rule === "authority" && agentAdvance.refused.refuse_rule === "person-originates", agentAdvance);
const shut = transition("validation", "advance", "person", ahead("validation", "beachhead", { gate: false }));
expect("the gate refuses an advance while it is not passed, and names the gate guard", shut.to === "validation" && shut.refused?.guard === "gate", shut);
expect("a person's override with a reason passes the gate", transition("validation", "advance", "person", ahead("validation", "beachhead", { gate: false, override: "pilot signed" })).to === "beachhead");
expect("a blank override passes nothing", transition("validation", "advance", "person", ahead("validation", "beachhead", { gate: false, override: "  " })).refused?.guard === "gate");
const skip = transition("discovery", "advance", "person", ahead("discovery", "beachhead"));
expect("skipping a phase needs an override, even through a passed gate", skip.to === "discovery" && skip.refused?.guard === "skip", skip);
expect("with an override a person skips to the phase named", transition("discovery", "advance", "person", ahead("discovery", "scale", { override: "acquired a running business" })).to === "scale");
const earlier = transition("beachhead", "advance", "person", ahead("beachhead", "validation"));
expect("an advance never goes back: no row aims at an earlier phase", earlier.to === "beachhead" && earlier.refused?.guard === null && earlier.refused.rule === "guard", earlier);
expect("an advance to the phase the business is in is refused", transition("beachhead", "advance", "person", ahead("beachhead", "beachhead")).to === "beachhead");
expect("an override does not turn an advance back", transition("beachhead", "advance", "person", ahead("beachhead", "discovery", { override: "go back" })).to === "beachhead");
expect("platform has nowhere to advance", transition("platform", "advance", "person", ahead("platform", "platform", { override: "x" })).refused?.rule === "no-row");

// Recycle.
expect("a person recycles back one phase with a reason and the decision", transition("beachhead", "recycle", "person", back("beachhead", "validation")).to === "validation");
expect("a recycle may go back more than one phase", transition("scale", "recycle", "person", back("scale", "discovery")).to === "discovery");
expect("a recycle leaves the last phase", transition("platform", "recycle", "person", back("platform", "scale")).to === "scale");
expect("a recycle with no reason is refused", transition("beachhead", "recycle", "person", back("beachhead", "validation", { why: "" })).refused?.guard === "reason");
expect("a recycle with no decided decision for the move is refused (BackMovesDecided)", transition("beachhead", "recycle", "person", back("beachhead", "validation", { decision: undefined })).refused?.guard === "decided");
expect("a recycle names the person who decided it", transition("beachhead", "recycle", "person", back("beachhead", "validation", { by: "" })).refused?.guard === "named");
const stranger = transition("beachhead", "recycle", "person", back("beachhead", "validation", { by_refused: "Bob is no person of this venture" }));
expect("a recycle in the name of someone who is no person of the venture is refused, with the door's reason", stranger.refused?.guard === "named" && stranger.refused.why.includes("Bob is no person"), stranger);
const unknownItem = transition("beachhead", "recycle", "person", back("beachhead", "validation", { items: ["retention", "churn"] }));
expect("a recycle naming a gate item the phase lacks is refused, naming it", unknownItem.refused?.guard === "items" && unknownItem.refused.why.includes("churn"), unknownItem);
expect("a recycle that names no gate item passes the items guard", transition("beachhead", "recycle", "person", back("beachhead", "validation", { items: [] })).to === "validation");
expect("an agent's recycle is refused", transition("beachhead", "recycle", "agent", back("beachhead", "validation")).refused?.rule === "authority");
expect("a recycle never goes on", transition("validation", "recycle", "person", back("validation", "beachhead")).to === "validation");
expect("discovery has nowhere to recycle to", transition("discovery", "recycle", "person", back("discovery", "discovery")).refused?.rule === "no-row");

// Freshness, the model's bug path: two people read validation; one recycles to discovery, then the other's advance
// (decided from validation, so to beachhead) lands. Without the compare it moved discovery to beachhead, two phases
// at once and with no gate read in discovery. Now the change is judged against the phase it was decided on.
const stale = transition("discovery", "advance", "person", ahead("validation", "beachhead"));
expect("a change decided on a phase the business has since left is refused, and names freshness", stale.to === "discovery" && stale.refused?.guard === "fresh", stale);
expect("an override does not pass a stale read", transition("discovery", "advance", "person", ahead("validation", "beachhead", { override: "go" })).refused?.guard === "fresh");
const lateRecycle = transition("discovery", "recycle", "person", back("validation", "discovery"));
expect("the second of two recycles read on the same phase is refused", lateRecycle.to === "discovery" && lateRecycle.refused !== null, lateRecycle);
expect("an advance read two phases back cannot move the business back", transition("beachhead", "advance", "person", ahead("discovery", "validation")).refused?.guard === "fresh");

// The record.
expect("venture.json's phase is the machine's state", phase.stored?.read({ phase: "scale" })?.s === "scale" && phase.stored?.read({ phase: "launch" }) === null);
expect("an event the kind does not have is refused", transition("discovery", "skip" as "advance", "person", ahead("discovery", "validation")).refused?.rule === "no-event");

// The rule at the write (OneStepMoves in the contract docs/master/C1-the-venture-and-the-13-functions/kinds/phase.json):
// a phase change moves from the phase the person read. The five phases are written out here, not read from the table.
const FIVE = ["discovery", "validation", "beachhead", "scale", "platform"] as const;
/** A change nothing but a stale read can refuse: the gate passed, an override, and a recycle's reason, person and decision. */
const allowed = (to: PhaseId, read: PhaseId): PhasePayload => ({ to, read, gate: true, override: "a signed pilot", why: "retention fell", by: "Ada", by_refused: null, decision: "recycle-1" });
const wrong: string[] = [];
for (const now of FIVE) for (const read of FIVE) for (const to of FIVE) for (const event of ["advance", "recycle"] as const) {
  const r = transition(now, event, "person", allowed(to, read));
  const ahead = FIVE.indexOf(to) - FIVE.indexOf(now);
  const moves = read === now && (event === "advance" ? ahead > 0 : ahead < 0);
  if (r.to !== (moves ? to : now) || (r.refused === null) !== moves) wrong.push(`${event} read ${read}, now ${now}, to ${to}: ${r.to}`);
}
expect("OneStepMoves: from every phase, a change lands only when the phase the person read is the one the business is in", wrong.length === 0, wrong);

for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);
const tmp = mkdtempSync(join(tmpdir(), "phase-"));
const ada = { kind: "person", via: "cli", id: "ada" };
const business = (name: string, at: PhaseId) => {
  const dir = join(tmp, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: name, name, parent: null, phase: at, owner: "self", status: "active", layers: Object.fromEntries(["purpose", "knowledge", "operations", "evidence"].map((l) => [l, { location: `${l}/` }])) }));
  const log = join(dir, "knowledge/freshness.jsonl");
  return {
    dir,
    phase: (): string => (JSON.parse(readFileSync(join(dir, "venture.json"), "utf8")) as { phase: string }).phase,
    logged: (): string[] => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").map((l) => JSON.parse(l) as { event: string; from: string; to: string }).filter((e) => e.event === "phase").map((e) => `${e.from} to ${e.to}`) : []),
    change: (payload: PhasePayload) => Effect.exit(changePhase(dir, "advance", payload, { by: ada })),
  };
};
const ruleOf = (e: Exit.Exit<unknown, { readonly _tag: string }>): string => {
  const f = Exit.isFailure(e) ? Exit.findErrorOption(e) : null;
  return f === null ? "landed" : f._tag === "Some" ? `${f.value._tag} ${"rule" in f.value ? String(f.value.rule) : ""}` : "died";
};

const again = business("again", "discovery");
const go: PhasePayload = { to: "validation", read: "discovery", gate: true };
const one = ruleOf(await runPromise(again.change(go))), two = ruleOf(await runPromise(again.change(go)));
expect("OneStepMoves: the same advance sent twice moves the business once, and the second is refused by fresh", one === "landed" && two === "Refused phase-fresh" && again.phase() === "validation" && again.logged().join() === "discovery to validation", { one, two, phase: again.phase(), logged: again.logged() });
const behind = ruleOf(await runPromise(again.change({ to: "scale", read: "discovery", override: "go" })));
expect("OneStepMoves: a skip decided on a phase already left writes nothing, and the same skip read again lands", behind === "Refused phase-fresh" && again.phase() === "validation"
  && ruleOf(await runPromise(again.change({ to: "scale", read: "validation", override: "go" }))) === "landed" && again.phase() === "scale", { behind, phase: again.phase() });

// Two people at once, the bug path of Phase.cfg: both read discovery, and the first is held at its first write until
// the second has reached the file system. With the lock the second waits, then reads the moved phase.
type Op = (...args: unknown[]) => Effect.Effect<unknown, unknown>;
const around = (wrap: (op: string, args: unknown[], run: Effect.Effect<unknown, unknown>) => Effect.Effect<unknown, unknown>): VentureFsShape =>
  Object.fromEntries(Object.entries(nodeFs).map(([op, f]) => [op, (...args: unknown[]) => wrap(op, args, (f as Op)(...args))])) as unknown as VentureFsShape;
const WRITES = ["writeText", "append", "createExclusive", "rename", "remove", "link"];
const race = business("race", "discovery");
const both = await runPromise(Effect.gen(function* () {
  const firstRead = yield* Deferred.make<void>(), secondStarted = yield* Deferred.make<void>();
  let read = false;
  const first = around((op, args, run) => (op === "readText" && args[0] === join(race.dir, "venture.json")
    ? Effect.tap(run, () => { read = true; return Deferred.succeed(firstRead, undefined); })
    : read && WRITES.includes(op) ? Effect.andThen(Deferred.await(secondStarted), run) : run));
  const second = around((_op, _args, run) => Effect.tap(run, () => Deferred.succeed(secondStarted, undefined)));
  return yield* Effect.all([
    race.change(go).pipe(Effect.provideService(VentureFs, first)),
    Deferred.await(firstRead).pipe(Effect.andThen(race.change({ to: "scale", read: "discovery", override: "go" }).pipe(Effect.provideService(VentureFs, second)))),
  ], { concurrency: "unbounded" });
}));
expect("OneStepMoves: of two people who read the same phase at once, one moves the business and the other is refused by fresh", both.map(ruleOf).sort().join() === "Refused phase-fresh,landed" && race.logged().length === 1 && race.logged()[0] === `discovery to ${race.phase()}`, { both: both.map(ruleOf), logged: race.logged(), phase: race.phase() });

// A process killed with the lock in its hand, as it is about to write the new phase.
const killed = business("killed", "discovery");
const at = (rel: string): string => JSON.stringify(new URL(rel, import.meta.url).href);
const child = spawnSync(process.execPath, ["--input-type=module", "-e", `
  import { Effect } from "effect";
  const { nodeFs, VentureFs } = await import(${at("../../core/effect/fs.ts")});
  const { runPromise } = await import(${at("../../core/effect/run.ts")});
  const { changePhase } = await import(${at("../freshness.ts")});
  const dies = Object.fromEntries(Object.entries(nodeFs).map(([op, f]) => [op, (...args) => {
    if (${JSON.stringify(WRITES)}.includes(op) && args.some((a) => typeof a === "string" && a.startsWith(${JSON.stringify(join(killed.dir, "venture.json"))}))) process.kill(process.pid, "SIGKILL");
    return f(...args);
  }]));
  await runPromise(changePhase(${JSON.stringify(killed.dir)}, "advance", ${JSON.stringify(go)}, { by: ${JSON.stringify(ada)} }).pipe(Effect.provideService(VentureFs, dies)));
`], { encoding: "utf8", cwd: repo });
const left = { signal: child.signal, lock: existsSync(join(killed.dir, PHASE_LOCK)), phase: killed.phase() };
const retried = ruleOf(await runPromise(killed.change(go)));
expect("OneStepMoves: a change killed before its write leaves the phase the person read, and sending it again moves the business once", left.signal === "SIGKILL" && left.lock && left.phase === "discovery" && retried === "landed" && killed.phase() === "validation"
  && ruleOf(await runPromise(killed.change(go))) === "Refused phase-fresh", { left, retried, stderr: child.stderr });
rmSync(tmp, { recursive: true, force: true });

console.log(failed ? `\n${failed} failing` : "\nall passing");
process.exit(failed ? 1 : 0);
