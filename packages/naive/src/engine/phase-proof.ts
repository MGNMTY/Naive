#!/usr/bin/env node
// Proof that a phase's work was done (EE-227). A venture leaves a phase only
// when it can prove it may: the records the phase's gate names exist and are the ones the venture recorded, and the
// work the phase runs was done and checks out. This reads the same evidence run-proof.ts reads, the provenance log and
// the blob store, and never a record's own say-so.
//
//   records  each record type the phase module's gate names as evidence (packages/naive/src/phases/<id>/phase.json
//            gate.evidence[].source), and the phase's exit criteria record, must have at least one file whose bytes
//            match the last live provenance line written for it: proven when that line is a write, an accept, a
//            merge, a rollback or a confirm, adopted when it is a person's baseline. Once a person key is active, a
//            person's line counts only when the signature it carries verifies, and otherwise the file is unsigned.
//            A file with no line was written outside the router, and a file whose bytes differ was changed after its
//            last recorded write: neither counts.
//   runs     the latest finished run of each program the phase lists (a key `<function>/<process>`, B15 section 9)
//            must check out, so a run whose claims do not holds the phase until it is run again or a person overrides.
//            A run packages/naive/importers/run-program.ts recorded (it carries `program`) finished on the durable engine with every
//            activity's exit check passed, so it verifies. A run a person recorded by hand under the program's key is
//            checked by run-proof.ts against the program's activities, each allowed the program's writes.
//   once     each program the phase lists that runs once (the old intakes), of a function the venture lists, must
//            have a run that checks out or a meeting closed with its goal reached (EE-200, the same test EE-217's
//            prerequisites apply).
//
// A phase module, a run log line or a meeting written before the programs names an old workflow key; each is read
// under the program it became (programs-facts.json `renamed`). An old run line cannot be checked any more, because
// the workflow whose steps it claims is not read here (row D2 deletes it): it neither proves nor blocks, so a program
// that runs once and has only such a run needs its meeting or a new run.
//
// lifecycle.ts adds every failing item to the gate's blocking list, so `naive phase <next>` refuses until it is
// proven or a person passes --override with a reason, which the phase change keeps.
//
//   node packages/naive/src/engine/phase-proof.ts <venture dir> [--phase <id>] [--json]
//
// judgePhase is pure. Reading the venture is an Effect through VentureFs (EE-125).

import { createHash } from "node:crypto";
import { Effect } from "effect";
import { VentureFs, readJson } from "../core/effect/fs.ts";
import type { NaiveError } from "../core/effect/errors.ts";
import { runMain, runSync } from "../core/effect/run.ts";
import { personLineCounts, readIdentity, type IdentityStamp } from "../core/identity.ts";
import { entriesEffect, type Entry } from "../core/provenance.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { loadPhase } from "../phases/phases.ts";
import { readDataModel, venturePaths } from "../records/index.ts";
import { exitCriteria } from "./canonical.ts";
import { programKey, programsOf, readRuns, underPrograms } from "./due.ts";
import { isOnce, type ProgramFact } from "./program/facts.ts";
import type { DueWorkflow } from "./workflow-files.ts";
import { filesFor } from "./phase-gate.ts";
import { gatherFacts, judge } from "./prerequisites.ts";
import { proofFacts, verifyRun, type ProofFacts, type RunCheck } from "./run-proof.ts";
import type { WorkflowRun } from "./due.ts";

export type RecordState = "proven" | "adopted" | "unrecorded" | "changed" | "missing" | "unsigned";
export type RecordProof = { type: string; file: string | null; state: RecordState; line: string | null; why: string };
export type WorkProof = { workflow: string; subject?: string; /** Whether the program runs once (the old intake). */ intake: boolean; run: string | null; verdict: RunCheck["verdict"] | "none"; meeting: boolean; ok: boolean; why: string };
export type PhaseProof = { phase: string; records: RecordProof[]; work: WorkProof[]; proven: boolean; blocking: string[] };

/** The provenance activities that put a record's current bytes down. A held draft does not: it waits for a person. */
export const SETTLES = new Set(["write", "accept", "merge", "rollback", "confirm", "baseline"]);
const sha = (b: Buffer | string) => createHash("sha256").update(b).digest("hex");

/** What one file's provenance says about its current bytes. Pure. `identity` is what the business's keys say; without it a person's line counts as it did before signed identity. */
export function proofOfFile(type: string, file: string, bytesSha: string, lines: readonly Entry[], identity?: IdentityStamp): RecordProof {
  const last = [...lines].reverse().find((l) => l.entity === file && SETTLES.has(l.activity));
  if (!last) return { type, file, state: "unrecorded", line: null, why: `${file} has no line in the provenance log, so it was written outside the router` };
  if (last.sha256 !== bytesSha) return { type, file, state: "changed", line: last.hash ?? null, why: `${file} differs from its last recorded ${last.activity} (${last.at}), so it was changed outside the router since` };
  const signature = personLineCounts(last, identity);
  if (signature) return { type, file, state: "unsigned", line: last.hash ?? null, why: `${file}: ${signature}` };
  return last.activity === "baseline"
    ? { type, file, state: "adopted", line: last.hash ?? null, why: `${file} was adopted by ${last.agent?.id ?? "a person"} with these bytes (baseline)` }
    : { type, file, state: "proven", line: last.hash ?? null, why: `${file} is the bytes of its ${last.activity} at ${last.at} by ${last.agent?.id ?? last.agent?.kind ?? "someone"}` };
}

/** The verdict on a phase from what was gathered. Pure. */
export function judgePhase(phase: string, records: readonly RecordProof[][], work: readonly WorkProof[]): PhaseProof {
  // A type is proven when one of its files is; otherwise its best failure is reported.
  const best = records.map((files) => files.find((f) => f.state === "proven" || f.state === "adopted") ?? files[0]);
  const blocking = [
    ...best.filter((r) => r.state !== "proven" && r.state !== "adopted").map((r) => `${r.type}: ${r.why}`),
    ...work.filter((w) => !w.ok).map((w) => `${w.workflow}${w.subject ? ` for ${w.subject}` : ""}: ${w.why}`),
  ];
  return { phase, records: best, work: [...work], proven: blocking.length === 0, blocking };
}

/**
 * The program as run-proof.ts checks a run of it: each activity a step, allowed the program's writes. Row B6 writes
 * each activity's own writes; until then an activity may write what any task of its program writes. Pure.
 */
export const asWorkflow = (p: ProgramFact): DueWorkflow => ({ id: p.process, function: p.function, title: p.title, trigger: { kind: "request" },
  steps: p.activities.map((a) => ({ id: a.id, do: a.title, engine: "generate" as const, writes: [...p.writes] })) });

/**
 * One finished run of a program, checked. A run packages/naive/importers/run-program.ts recorded finished on the durable engine with
 * every activity met, each exit check passed, so it verifies; any other is checked by run-proof.ts. Pure.
 */
export function programCheck(run: WorkflowRun, p: ProgramFact, facts: ProofFacts): RunCheck {
  const check = verifyRun(run, asWorkflow(p), facts);
  return run.program ? { ...check, verdict: "verified", problems: [], steps: [] } : check;
}

/** Gathers and judges the proof of a venture's phase (its current phase unless named). */
export const phaseProof = Effect.fn("phaseProof")(function* (dir: string, phaseId?: string): Effect.fn.Return<PhaseProof, NaiveError, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const venture = (yield* readJson(ventureFile(dir, "venture.json"))) as { phase?: string };
  const phase = phaseId ?? venture.phase ?? "discovery";
  const def = yield* loadPhase(phase);
  const lines = yield* entriesEffect(dir);
  const ident = yield* readIdentity(dir);
  const identity: IdentityStamp = { keys: ident.keys, business: ident.business };
  const model = readDataModel() as { records: { id: string; paths?: string[] }[] };
  const globsOf = (type: string) => venturePaths(model.records.find((x) => x.id === type));
  const records: RecordProof[][] = [];
  const types = [...new Set([...def.gate.evidence.map((e) => e.source), "exit-criteria"])];
  for (const type of types) {
    // The exit criteria are the canonical record, or the telos before telos-to-goals migrated it (canonical.ts).
    const ec = type === "exit-criteria" ? exitCriteria(dir, phase).file : null;
    const files = type === "exit-criteria" ? (ec ? [ec] : []) : yield* filesFor(dir, globsOf(type));
    const out: RecordProof[] = [];
    for (const f of files) {
      if (!(yield* fs.exists(ventureFile(dir, f)))) continue;
      out.push(proofOfFile(type, f, sha(yield* fs.readBytes(ventureFile(dir, f))), lines, identity));
    }
    records.push(out.length ? out : [{ type, file: null, state: "missing", line: null, why: type === "exit-criteria" ? `the venture states no exit criteria for ${phase} (strategy/exit-criteria/${phase}.json)` : `no ${type} record exists, and the ${def.gate.name} gate needs one` }]);
  }
  const programs = new Map((yield* programsOf(dir)).map((p) => [p.key, p]));
  const raw = yield* readRuns(dir);
  const runs = underPrograms(raw);
  const facts = yield* proofFacts(dir);
  const work: WorkProof[] = [];
  for (const key of [...new Set(def.workflows.map(programKey))]) {
    const program = programs.get(key);
    if (!program) continue; // a program of a function the venture does not list
    const intake = isOnce(program);
    // An old run line is read under its program but cannot be checked against the workflow it claims steps of.
    const mine = runs.flatMap((r, i) => (r.workflow === key && r.outcome === "done" ? [{ r, was: raw[i].workflow }] : []));
    const done = mine.filter((x) => x.was === key).map((x) => x.r);
    const oldKey = mine.filter((x) => x.was !== key).at(-1)?.was;
    // A program run for one thing (`--subject`, the line's `for`) is proven per subject, as check-runs counts it: one
    // experiment's run neither stands for another's nor blocks the phase in its place.
    const subjects = [...new Set(done.map((r) => r.for ?? undefined))];
    for (const subject of (subjects.length ? subjects : [undefined])) {
      const latest = done.filter((r) => (r.for ?? undefined) === subject).at(-1);
      const check = latest ? programCheck(latest, program, facts) : null;
      const met = intake ? judge([{ kind: "meeting", ref: key }], yield* gatherFacts(dir, [{ kind: "meeting", ref: key }])).met : false;
      const verified = check?.verdict === "verified";
      // A run whose claims do not check out blocks whatever else holds: it is a false record of work until rerun.
      const ok = check ? verified : !intake || met;
      const again = `node packages/naive/importers/run-program.ts <business> ${program.process}${subject ? ` --subject ${subject}` : ""}`;
      const before = oldKey && !check ? ` Its run under ${oldKey} was recorded before the programs and cannot be checked.` : "";
      const why = check && !verified
        ? `its latest run (${check.run}) does not verify: ${check.problems.slice(0, 3).join("; ")}${check.problems.length > 3 ? "; and more" : ""}. Run it again with ${again}`
        : !check && intake && !met ? `it runs once and has no run that checks out and no meeting closed with its goal reached: hold the meeting or run ${again}.${before}`
        : check ? `its latest run (${check.run}) verifies` : intake ? `its meeting closed with its goal reached.${before}` : `it has not run in this phase, and nothing claims it did.${before}`;
      work.push({ workflow: key, ...(subject ? { subject } : {}), intake, run: check?.run ?? null, verdict: check?.verdict ?? "none", meeting: met, ok, why });
    }
  }
  return judgePhase(phase, records, work);
});

export const phaseProofSync = (dir: string, phaseId?: string): PhaseProof => runSync(phaseProof(dir, phaseId));

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const dir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--phase");
  if (!dir) { console.error("usage: node packages/naive/src/engine/phase-proof.ts <venture dir> [--phase <id>] [--json]"); process.exit(2); }
  const phaseId = args.includes("--phase") ? args[args.indexOf("--phase") + 1] : undefined;
  await runMain(Effect.map(phaseProof(dir, phaseId), (p) => {
    if (args.includes("--json")) console.log(JSON.stringify(p, null, 2));
    else {
      console.log(`${p.phase}: ${p.proven ? "proven" : "NOT PROVEN"}`);
      for (const r of p.records) console.log(`  ${r.state === "proven" || r.state === "adopted" ? "✓" : "✗"} ${r.type}: ${r.why}`);
      for (const w of p.work) console.log(`  ${w.ok ? "✓" : "✗"} ${w.workflow}${w.subject ? ` for ${w.subject}` : ""}: ${w.why}`);
    }
    if (!p.proven) process.exitCode = 1;
  }));
}
