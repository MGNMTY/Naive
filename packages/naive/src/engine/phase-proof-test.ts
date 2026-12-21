// Tests the proof a phase needs before a venture leaves it (EE-227): a gate record is proven only when its bytes are the
// ones the provenance log last recorded, a record written or changed outside the router does not count, the phase's
// latest runs must verify, and a program that runs once (the old intake) needs a run that checks out or a meeting closed
// with its goal reached. Phase lists, run lines and meetings name programs (B15 section 9), and an old workflow key is
// read under the program it became. Runs on a copy of the Tandem example venture, which is in Validation.
//
//   node packages/naive/src/engine/phase-proof-test.ts

import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { actOf, keyIdOf, newKeyPair, signAct } from "../core/signing.ts";
import type { Entry } from "../core/provenance.ts";
import type { IdentityStamp } from "../core/identity.ts";
import type { SigningKey } from "../records/types/records.d.ts";
import { meet } from "./lifecycle.ts";
import { judgePhase, phaseProofSync, proofOfFile } from "./phase-proof.ts";

const repo = new URL("../../../../", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };

// ---- Pure.
const line = (over: Partial<Entry>): Entry => ({ at: "2026-11-27T10:00:00.000Z", entity: "a.json", activity: "write", agent: { kind: "person", via: "cli", id: "maya" }, sha256: "s1", prev: "genesis", hash: "h", ...over } as Entry);
expect("a file whose bytes match its last recorded write is proven", proofOfFile("t", "a.json", "s1", [line({})]).state === "proven");
expect("a file a person adopted with these bytes is adopted", proofOfFile("t", "a.json", "s1", [line({ activity: "baseline" })]).state === "adopted");
expect("a file with no line was written outside the router", proofOfFile("t", "a.json", "s1", []).state === "unrecorded");
expect("a file changed since its last recorded write does not count", proofOfFile("t", "a.json", "s2", [line({})]).state === "changed");
expect("a held draft does not settle a file's bytes", proofOfFile("t", "a.json", "s1", [line({ activity: "draft" })]).state === "unrecorded");
expect("the last settling line decides", proofOfFile("t", "a.json", "s2", [line({}), line({ sha256: "s2", hash: "h2" })]).state === "proven");
const phasePair = newKeyPair();
const phaseKey = keyIdOf(phasePair.publicKey);
const phaseStamp = (at: string): IdentityStamp => ({ business: "v", keys: [{ id: phaseKey, holder: { kind: "person", id: "maya" }, alg: "ed25519", public_key: phasePair.publicKey, status: "active", proposed_at: at, activated: { by: "bootstrap", person: "maya", at } } satisfies SigningKey] });
const signedFile = (): Entry => {
  const act = actOf({ business: "v", route: "a", action: "write", holder: { kind: "person", id: "maya" }, at: "2026-11-27T10:00:00.000Z", nonce: "0123456789abcdef" });
  return line({ route: "a", signature: signAct(act, phasePair.privateKeyPem, phasePair.publicKey) as NonNullable<Entry["signature"]> });
};
expect("a file a person wrote still counts when no person key was activated", proofOfFile("t", "a.json", "s1", [line({})], { keys: [], business: "v" }).state === "proven");
expect("once a person key is active, an unsigned person line does not prove the file", proofOfFile("t", "a.json", "s1", [line({})], phaseStamp("2026-11-01T00:00:00.000Z")).state === "unsigned");
expect("a person's line whose signature verifies proves the file", proofOfFile("t", "a.json", "s1", [signedFile()], phaseStamp("2026-11-01T00:00:00.000Z")).state === "proven");
expect("a person's line written before the key was activated still proves the file", proofOfFile("t", "a.json", "s1", [line({})], phaseStamp("2026-12-01T00:00:00.000Z")).state === "proven");
expect("a baseline a person adopted unsigned, after a person key is active, does not count", proofOfFile("t", "a.json", "s1", [line({ activity: "baseline" })], phaseStamp("2026-11-01T00:00:00.000Z")).state === "unsigned");
const judged = judgePhase("validation", [[proofOfFile("t", "a.json", "s2", [line({})]), proofOfFile("t", "b.json", "s1", [line({ entity: "b.json" })])]], [{ workflow: "f/intake", intake: true, run: null, verdict: "none", meeting: false, ok: false, why: "no meeting" }]);
expect("a record type is proven when one of its files is, and a failing intake blocks", judged.records[0].file === "b.json" && !judged.proven && judged.blocking.length === 1 && /f\/intake/.test(judged.blocking[0]), judged);

// ---- On Tandem.
const tmp = mkdtempSync(join(tmpdir(), "phase-proof-"));
const dir = join(tmp, "tandem");
cpSync(join(repo, "packages/naive/src/records/examples/workspace/ventures/tandem"), dir, { recursive: true });
try {
  let p = phaseProofSync(dir);
  // The shipped example's telos was edited after its baseline, which this catches; a person meeting a criterion
  // through the lifecycle writes it through provenance again.
  expect("a telos changed after its recorded baseline does not count", p.records.find((r) => r.type === "exit-criteria")?.state === "changed", p.records);
  meet(dir, "retention", { evidence: "cohort", by: { kind: "person", via: "cli", id: "maya" } });
  p = phaseProofSync(dir);
  expect("Tandem's adopted validation records and its telos, confirmed by a person, count", p.records.every((r) => r.state === "adopted" || r.state === "proven"), p.records);
  // Validation lists the program that runs once of every function whose work it lists, so each of a function Tandem
  // runs (marketing and sales 3.1.1, finance 9.1.1) holds the phase until it is walked.
  const held = (key: string) => p.blocking.some((b) => b.startsWith(`${key}: it runs once and has no run that checks out and no meeting`));
  expect("each program that runs once, of a function Tandem lists, holds the phase until it is walked", !p.proven && held("finance/9.1.1") && held("marketing-and-sales/3.1.1") && p.work.filter((w) => w.intake).length === 2, p.blocking);
  mkdirSync(join(dir, "operations/meetings"), { recursive: true });
  const walk = (fn: string, key: string) => writeFileSync(join(dir, `operations/meetings/${fn}-intake.json`), JSON.stringify({ id: `${fn}-intake`, title: `${fn} intake`, goal: "g", outcome_expected: ["x"], workflow: key, called_by: "maya", attendees: [{ id: "maya", kind: "person" }], status: "closed", agenda: [{ id: "a", title: "a", status: "done" }], outcome: { reached: "yes", summary: "done" } }));
  // A meeting written before the programs names the old intake: it walked the program the intake became.
  walk("finance", "finance/intake");
  p = phaseProofSync(dir);
  expect("one walked, by a meeting under the old intake key, leaves the other holding the phase", !p.proven && !held("finance/9.1.1") && held("marketing-and-sales/3.1.1"), p.blocking);
  walk("marketing-and-sales", "marketing-and-sales/3.1.1");
  p = phaseProofSync(dir);
  expect("a meeting closed with its goal reached settles each intake, and the phase is proven", p.proven, p.blocking);

  const pricing = join(dir, "purpose/validation/pricing.json");
  writeFileSync(pricing, readFileSync(pricing, "utf8").replace(/\}\s*$/, ', "note": "edited by hand"}\n'));
  p = phaseProofSync(dir);
  expect("a gate record edited by hand after it was recorded holds the phase", !p.proven && p.blocking.some((b) => /^validation-pricing: .*changed outside the router/.test(b)), p.blocking);
  cpSync(join(repo, "packages/naive/src/records/examples/workspace/ventures/tandem/purpose/validation/pricing.json"), pricing);

  // A run line written before the programs names the old intake. Its steps cannot be checked against a workflow that
  // is no longer read, so it neither proves nor blocks: the meeting still settles the program.
  const facts = JSON.parse(readFileSync(join(repo, "packages/naive/src/functions/programs-facts.json"), "utf8")) as { programs: { key: string; activities: { id: string }[] }[] };
  const finance = facts.programs.find((x) => x.key === "finance/9.1.1");
  mkdirSync(join(dir, ".naive"), { recursive: true });
  const runLog = join(dir, ".naive/workflow-runs.jsonl");
  appendFileSync(runLog, JSON.stringify({ workflow: "finance/intake", at: "2026-11-27T08:00:00.000Z", outcome: "done", by: "finance-agent", run: "r8", started: "2026-11-27T07:00:00.000Z", results: [{ step: "s1", status: "done", evidence: [] }] }) + "\n");
  p = phaseProofSync(dir);
  const fin = p.work.find((w) => w.workflow === "finance/9.1.1");
  expect("an old run line of the intake neither proves nor blocks, and says so", p.proven && fin?.run === null && /its meeting closed with its goal reached\. Its run under finance\/intake was recorded before the programs and cannot be checked\./.test(fin.why), fin);
  // A run of a phase program, recorded by hand under its key, whose claim the log does not bear out holds the phase.
  appendFileSync(runLog, JSON.stringify({ workflow: "finance/9.1.1", at: "2026-11-27T10:00:00.000Z", outcome: "done", by: "finance-agent", run: "r9", started: "2026-11-27T09:00:00.000Z", results: (finance?.activities ?? []).map((a) => ({ step: a.id, status: "done", evidence: [] })) }) + "\n");
  p = phaseProofSync(dir);
  expect("a finished run of the program that proves nothing holds the phase even with the meeting", (finance?.activities.length ?? 0) > 0 && !p.proven && p.blocking.some((b) => /^finance\/9\.1\.1: its latest run \(r9\) does not verify/.test(b)), p.blocking);
  const cli = spawnSync(process.execPath, [join(repo, "packages/naive/src/engine/phase-proof.ts"), dir], { encoding: "utf8" });
  expect("the CLI says NOT PROVEN and exits 1", cli.status === 1 && /NOT PROVEN/.test(cli.stdout), cli.stdout + cli.stderr);
  const check = spawnSync(process.execPath, [join(repo, "packages/naive/src/checks/check-runs.ts"), dir], { encoding: "utf8" });
  expect("check-runs fails on the latest run that does not verify", check.status === 1 && /do not prove what they claim/.test(check.stdout), check.stdout + check.stderr);
  // A run packages/naive/importers/run-program.ts recorded finished on the durable engine with every activity's exit check passed.
  appendFileSync(runLog, JSON.stringify({ workflow: "finance/9.1.1", at: "2026-11-27T12:00:00.000Z", outcome: "done", by: "finance-agent", steps: (finance?.activities ?? []).map((a) => a.id), program: { version: "v1" } }) + "\n");
  p = phaseProofSync(dir);
  expect("a later run the program runner recorded verifies, and the phase is proven again", p.proven && p.work.find((w) => w.workflow === "finance/9.1.1")?.verdict === "verified", p.blocking);
  // A program run for one thing at a time is proven per subject: one row each, naming its own run.
  const runFor = (subject: string, at: string) => appendFileSync(runLog, JSON.stringify({ workflow: "marketing-and-sales/3.1.1", at, outcome: "done", by: "marketing-and-sales-agent", for: subject, steps: [], program: { version: "v1" } }) + "\n");
  runFor("spring", "2026-11-27T13:00:00.000Z");
  runFor("autumn", "2026-11-27T14:00:00.000Z");
  const rows = phaseProofSync(dir).work.filter((w) => w.workflow === "marketing-and-sales/3.1.1");
  expect("runs for two subjects are proven each on its own", rows.length === 2 && rows.map((w) => w.subject).join() === "spring,autumn" && rows.every((w) => w.ok && w.run?.includes(`#${w.subject}@`)), rows);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("phase-proof: all passed");
