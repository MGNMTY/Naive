// Tests the workflow run kind (EE-227, EE-300, workflow-run.ts): the table breaks none of the machine's rules, the
// four end states absorb, only a person answers or abandons, a run with a person's step unanswered never finishes,
// the step after a parallel group starts only when every step of the group has settled, a step that calls another
// workflow starts one child and no child is left running under an ended parent, a rerun from a step is a person's
// and carries only what still proves, and a run line with its verdicts folds to the state the design names. Then the
// same rules on the real runners and the real store: a run whose process is killed in a step and started again, a
// person's step answered by a person and by nobody else, and a program run that finds its records missing. The agent
// is a stand-in, a script in the harness's place that writes through the real router.
//
//   node packages/naive/src/engine/kinds/workflow-run-test.ts

import { spawn, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runPromise, runSync } from "../../core/effect/run.ts";
import { approve } from "../decisions.ts";
import { dueFor, readRuns } from "../due.ts";
import { activity, every, has, process as programFor } from "../program/program.ts";
import { codeOf, startRun } from "../program/start.ts";
import type { Actor, EventOf, Instant, NodeState, StepCtx } from "../../../../statechart/src/machine.ts";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import { step } from "../../../../statechart/src/machine.ts";
import type { RunData, RunEvents, RunState } from "./workflow-run.ts";
import { REGISTERED, RUN_STATES, runEvents, runStateOf, workflowRun } from "./workflow-run.ts";

const at = "2026-01-01T00:00:00Z" as Instant;
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };

const PERSON: Actor = { kind: "person", id: "p", verified: true };
const AGENT: Actor = { kind: "agent", id: "strategy-agent", session: null };
const RUNNER: Actor = { kind: "system", id: "runner" };
const ctx = (actor: Actor): StepCtx => ({ actor, at, depends: () => [], override: null, party: () => false, admitted: false });
const state = (s: RunState, data: Partial<RunData> = {}): NodeState<RunState, RunData> => ({ s, data: { ...workflowRun.initial.data, ...data }, causes: [] });
const fire = (st: NodeState<RunState, RunData>, event: EventOf<RunEvents>, actor: Actor) => step(workflowRun, st, event, ctx(actor));

const SAMPLE: readonly EventOf<RunEvents>[] = [
  { kind: "start", payload: { prerequisites: true } },
  { kind: "step-start", payload: { step: "a", after: [] } },
  { kind: "step-done", payload: { step: "a" } },
  { kind: "await-person", payload: { step: "ask" } },
  { kind: "step-fail", payload: { step: "a", why: "unproven" } },
  { kind: "answer", payload: { step: "ask" } },
  { kind: "finish", payload: { steps: [] } },
  { kind: "stop-short", payload: { waits_for: ["support/policy"] } },
  { kind: "abandon", payload: { reason: "no longer needed" } },
];

const described = REGISTERED[0]!;
const problems = kindProblems(new Map([[described.id, described]]));
expect("the kind's table breaks none of the machine's rules", problems.length === 0, problems);
expect("every state reads as a stage: running and waiting open, finished done, failed, abandoned and incomplete gone",
  described.stageOf("absent") === "absent" && described.stageOf("running") === "open" && described.stageOf("waiting") === "open"
  && described.stageOf("finished") === "done" && described.stageOf("failed") === "gone" && described.stageOf("abandoned") === "gone" && described.stageOf("incomplete") === "gone");

const ends: RunState[] = ["finished", "failed", "abandoned", "incomplete"];
const everyMove = ends.flatMap((s) => SAMPLE.flatMap((e) => [PERSON, AGENT, RUNNER].map((a) => fire(state(s, { waiting: ["ask"], settled: ["a"] }), e, a))));
expect("the four end states are absorbing: nothing moves a run out of one", everyMove.every((o, i) => o.to.s === ends[Math.floor(i / (SAMPLE.length * 3))]));

expect("a run whose records are missing ends incomplete, not failed, and says what it waits for", (() => { const o = fire(state("running"), { kind: "stop-short", payload: { waits_for: ["support/policy"] } }, RUNNER); return o.to.s === "incomplete" && o.to.data.failed === null && /support\/policy/.test(o.to.data.reason ?? ""); })());
expect("and one that names nothing it waits for is refused, because nothing could start it again", fire(state("running"), { kind: "stop-short", payload: { waits_for: [] } }, RUNNER).refused !== null);
expect("a run line that says incomplete reads as that state", runStateOf({ outcome: "incomplete", waits_for: ["support/policy"], steps: [], at: "2026-06-10T00:00:00.000Z" as Instant }).s === "incomplete");

const waiting = state("waiting", { waiting: ["ask"], settled: ["a"] });
expect("only a person answers a person's step: an agent is refused, not held", fire(waiting, { kind: "answer", payload: { step: "ask" } }, AGENT).refused !== null && !fire(waiting, { kind: "answer", payload: { step: "ask" } }, AGENT).held);
expect("a person's answer to the last waiting step moves the run back to running and settles the step", (() => { const o = fire(waiting, { kind: "answer", payload: { step: "ask" } }, PERSON); return o.to.s === "running" && o.to.data.waiting.length === 0 && o.to.data.settled.includes("ask"); })());
expect("an answer to one of two waiting steps keeps the run waiting", fire(state("waiting", { waiting: ["ask", "sign"] }), { kind: "answer", payload: { step: "ask" } }, PERSON).to.s === "waiting");
expect("an answer naming no waiting step is refused", fire(waiting, { kind: "answer", payload: { step: "other" } }, PERSON).refused !== null);
expect("only a person abandons, and only with a reason", fire(waiting, { kind: "abandon", payload: { reason: "dropped" } }, AGENT).refused !== null
  && fire(waiting, { kind: "abandon", payload: { reason: " " } }, PERSON).to.s === "waiting"
  && fire(waiting, { kind: "abandon", payload: { reason: "dropped" } }, PERSON).to.s === "abandoned");
expect("a waiting run never finishes", fire(waiting, { kind: "finish", payload: { steps: ["a"] } }, RUNNER).to.s === "waiting");
expect("finish needs every named step settled", fire(state("running", { settled: ["a"] }), { kind: "finish", payload: { steps: ["a", "b"] } }, RUNNER).to.s === "running"
  && fire(state("running", { settled: ["a", "b"] }), { kind: "finish", payload: { steps: ["a", "b"] } }, RUNNER).to.s === "finished");
expect("start is refused while the prerequisites are not met", fire(state("absent"), { kind: "start", payload: { prerequisites: false } }, PERSON).to.s === "absent");
expect("the runner's verdicts are reactions nobody refuses: an agent firing one is refused as the wrong party", fire(state("running"), { kind: "step-done", payload: { step: "a" } }, AGENT).refused !== null && fire(state("running"), { kind: "step-done", payload: { step: "a" } }, RUNNER).refused === null);

// The fold from a run line and run-proof's verdicts.
const s1 = runStateOf({ outcome: "done", steps: [{ step: "a", verdict: "proven", person: false }, { step: "b", verdict: "considered", person: false }], at });
expect("a run whose every step settled is finished", s1.s === "finished" && s1.data.settled.join() === "a,b", s1);
const s2 = runStateOf({ outcome: "done", steps: [{ step: "a", verdict: "proven", person: false }, { step: "ask", verdict: "skipped", person: true }, { step: "c", verdict: "proven", person: false }], at });
expect("a run with a person's step skipped for a person waits, and the later steps still settle", s2.s === "waiting" && s2.data.waiting.join() === "ask" && s2.data.settled.join() === "a,c", s2);
const s3 = runStateOf({ outcome: "done", steps: [{ step: "a", verdict: "unproven", person: false }, { step: "b", verdict: "proven", person: false }], at });
expect("a step that is not a person's and did not settle fails the run on that step", s3.s === "failed" && s3.data.failed === "a", s3);
const s4 = runStateOf({ outcome: "failed", steps: [{ step: "a", verdict: "proven", person: false }], at });
expect("a run the runner stopped fails on its last result", s4.s === "failed" && s4.data.failed === "a", s4);
const s5 = runStateOf({ outcome: "skipped", steps: [], why: "not this week", at });
expect("an occurrence a person skipped is abandoned with the reason", s5.s === "abandoned" && s5.data.reason === "not this week", s5);
expect("a skipped occurrence with no reason gets one, because abandoning needs a reason", runStateOf({ outcome: "skipped", steps: [], at }).s === "abandoned");
expect("runEvents starts every run and stops at the first failed step", (() => { const ev = runEvents({ outcome: "done", steps: [{ step: "a", verdict: "missing", person: false }, { step: "b", verdict: "proven", person: false }] }); return ev.map((e) => e.event.kind).join() === "start,step-start,step-fail"; })());
expect("RUN_STATES lists the kind's states", RUN_STATES.every((s) => s in workflowRun.states) && Object.keys(workflowRun.states).length === RUN_STATES.length);

// ---- Parallel step groups: the join (JoinHolds in docs/master/D3-models-and-ai/models/workflows-as-effect/RunPlus.tla).
const joining: EventOf<RunEvents> = { kind: "step-start", payload: { step: "c", after: ["p", "q"] } };
const halfDone = fire(state("running", { settled: ["p"] }), joining, RUNNER);
expect("the step after a group does not start while a step of the group has not settled",
  halfDone.refused?.rule === "guard" && /q has not/.test(halfDone.refused?.why ?? ""), halfDone.refused);
expect("it starts once every step of the group has settled", fire(state("running", { settled: ["p", "q"] }), joining, RUNNER).moved);
expect("a step after no group names no join and starts whatever has settled", fire(state("running"), { kind: "step-start", payload: { step: "a", after: [] } }, RUNNER).moved);
expect("a group's step considered or reasoned counts as settled, because settled is run proof's own verdict",
  runStateOf({ outcome: "done", steps: [{ step: "p", verdict: "considered", person: false }, { step: "q", verdict: "reasoned", person: false }, { step: "c", verdict: "proven", person: false, after: ["p", "q"] }], at }).s === "finished");
expect("starting a step is the runner's: an agent firing it is refused as the wrong party", fire(state("running", { settled: ["p", "q"] }), joining, AGENT).refused !== null);

// ---- Child runs: OneChildPerStep, NoOrphanChild and FinishedMeansChildFinished in RunPlus.tla.
const started: EventOf<RunEvents> = { kind: "child-started", payload: { step: "c", child: "r1/c" } };
const running = fire(state("running"), started, RUNNER);
expect("a step that calls another workflow starts one child, named by the id its run and step derive",
  running.moved && running.to.data.children.length === 1 && running.to.data.children[0]?.child === "r1/c" && running.to.data.children[0]?.end === "running", running.to.data.children);
const twice = fire(running.to, { kind: "child-started", payload: { step: "c", child: "r1/c-again" } }, RUNNER);
expect("a second child for one step is refused: the child's id is derived, so a step picked up again finds the one it started",
  twice.refused?.rule === "guard" && /already started the child run r1\/c/.test(twice.refused?.why ?? ""), twice.refused);
expect("a child-ended for a step that started none is refused", fire(state("running"), { kind: "child-ended", payload: { step: "c", child: "r1/c", end: "finished" } }, RUNNER).refused !== null);
const ended = fire(running.to, { kind: "child-ended", payload: { step: "c", child: "r1/c", end: "finished" } }, RUNNER);
expect("the parent reads the child's end state", ended.moved && ended.to.data.children[0]?.end === "finished");
expect("the child's end is read once: a second reading is refused", fire(ended.to, { kind: "child-ended", payload: { step: "c", child: "r1/c", end: "failed" } }, RUNNER).refused !== null);
expect("a run whose child is still running cannot finish, so no child is left running under a finished parent",
  !fire({ ...running.to, data: { ...running.to.data, settled: ["c"] } }, { kind: "finish", payload: { steps: ["c"] } }, RUNNER).moved);
expect("a run finishes once its child finished, which is what a finished parent claims",
  fire({ ...ended.to, data: { ...ended.to.data, settled: ["c"] } }, { kind: "finish", payload: { steps: ["c"] } }, RUNNER).to.s === "finished");
const abandonedParent = fire(running.to, { kind: "abandon", payload: { reason: "no longer needed" } }, PERSON);
expect("abandoning a parent abandons its running child", abandonedParent.to.s === "abandoned" && abandonedParent.to.data.children[0]?.end === "abandoned", abandonedParent.to.data.children);
const failedParent = fire(running.to, { kind: "step-fail", payload: { step: "x", why: "unproven" } }, RUNNER);
expect("a parent that fails leaves no child running either", failedParent.to.s === "failed" && failedParent.to.data.children[0]?.end === "abandoned");
expect("starting a child is the runner's: an agent firing it is refused", fire(state("running"), started, AGENT).refused !== null);
const callRun = runStateOf({ outcome: "done", steps: [{ step: "c", verdict: "reasoned", person: false, child: { run: "r1/c", end: "finished" } }], at });
expect("a run whose calling step's child finished folds to finished, with the child on the run's data",
  callRun.s === "finished" && callRun.data.children.length === 1 && callRun.data.children[0]?.end === "finished", callRun);
const failedChild = runStateOf({ outcome: "failed", steps: [{ step: "c", verdict: "unproven", person: false, child: { run: "r1/c", end: "failed" } }], at });
expect("a run whose child failed fails on that step", failedChild.s === "failed" && failedChild.data.failed === "c", failedChild);

// ---- A run still open, with no line of its own (WaitingRunIsFindable in docs/master/B15-programs/models/workflow-run/WorkflowWait.tla).
const inFlight = runStateOf({ outcome: "done", open: true, steps: [{ step: "a", verdict: "proven", person: false }, { step: "ask", verdict: "skipped", person: true }], at });
expect("a run still open that waits on a person reads as waiting, not as a run that never started",
  inFlight.s === "waiting" && inFlight.data.waiting.join() === "ask", inFlight);
expect("a run still open that waits on nobody reads as running",
  runStateOf({ outcome: "done", open: true, steps: [{ step: "a", verdict: "proven", person: false }], at }).s === "running");
expect("an open run fires no finish, because a run line is written only once every step has a result",
  !runEvents({ outcome: "done", open: true, steps: [{ step: "a", verdict: "proven", person: false }] }).some((e) => e.event.kind === "finish"));

// ---- A rerun from a step: RerunCarriesOnlyProven in RunPlus.tla.
const reran: EventOf<RunEvents> = { kind: "rerun", payload: { from: "9f1e", step: "q", carried: ["a", "p"], proven: ["a", "p"] } };
const begun = fire(state("absent"), reran, PERSON);
expect("a rerun begins a new run and settles the steps it carried, in place of a start",
  begun.to.s === "running" && begun.to.data.settled.join() === "a,p", begun.to);
const carriedUnproven = fire(state("absent"), { kind: "rerun", payload: { from: "9f1e", step: "q", carried: ["a", "p"], proven: ["a"] } }, PERSON);
expect("a rerun that carries a step the new run cannot prove is refused, naming it",
  carriedUnproven.refused?.rule === "guard" && /carries only the steps that still prove, and p does not/.test(carriedUnproven.refused?.why ?? ""), carriedUnproven.refused);
expect("a rerun that carries nothing is a run of every step, which is always allowed",
  fire(state("absent"), { kind: "rerun", payload: { from: "9f1e", step: "a", carried: [], proven: [] } }, PERSON).to.s === "running");
expect("only a person reruns a run: an agent is refused, not held",
  fire(state("absent"), reran, AGENT).refused?.refuse_rule === "person-originates" && !fire(state("absent"), reran, AGENT).held);
expect("a rerun of a run that already ended moves nothing, because an end state absorbs",
  ends.every((s) => fire(state(s), reran, PERSON).to.s === s));
const rerunFold = runStateOf({
  outcome: "done",
  rerun: { from: "9f1e", step: "q" },
  steps: [{ step: "a", verdict: "proven", person: false, carried: true }, { step: "q", verdict: "proven", person: false }],
  at,
});
expect("a rerun's run line folds to finished, with the carried step settled by the rerun and no step of its own",
  rerunFold.s === "finished" && rerunFold.data.settled.join() === "a,q", rerunFold);
expect("a carried step fires no step-start, because this run never reached it",
  runEvents({ outcome: "done", rerun: { from: "9f1e", step: "q" }, steps: [{ step: "a", verdict: "proven", person: false, carried: true }, { step: "q", verdict: "proven", person: false }] })
    .map((e) => e.event.kind).join() === "rerun,step-start,step-done,finish");

// ---- A run is pinned to its program version (B1 R5, B15 8.1, RunVersion.tla). Build spec b1-run-pin, tests 1 to 5.
const pinnedStart = fire(state("absent"), { kind: "start", payload: { prerequisites: true, version: "v1" } }, AGENT);
expect("pin 1: a start records the program version", pinnedStart.to.data.version === "v1", pinnedStart.to.data);
const onV1 = state("waiting", { waiting: ["ask"], settled: ["a"], version: "v1" });
const sameVersion = fire(onV1, { kind: "answer", payload: { step: "ask", version: "v1" } }, PERSON);
expect("pin 2: an event carrying the pinned version moves the run", !sameVersion.refused && sameVersion.to.s === "running", sameVersion);
const otherVersion = fire(onV1, { kind: "answer", payload: { step: "ask", version: "v2" } }, PERSON);
expect("pin 3: an answer under another version is refused, naming both versions (rv-nopin)",
  otherVersion.refused?.rule === "guard" && /pinned to v1/.test(otherVersion.refused?.why ?? "") && /v2/.test(otherVersion.refused?.why ?? ""), otherVersion.refused);
const runnerOther = fire(state("running", { version: "v1" }), { kind: "step-done", payload: { step: "b", version: "v2" } }, RUNNER);
expect("pin 3b: a runner event under another version is refused too", runnerOther.refused?.rule === "guard", runnerOther.refused);
const stuckEnds = fire(onV1, { kind: "abandon", payload: { reason: "the program changed under it; starting a new run" } }, PERSON);
expect("pin 4: a person can always end a pinned run: abandon is never refused for its version", stuckEnds.to.s === "abandoned", stuckEnds);
const reranPinned = fire(state("absent"), { kind: "rerun", payload: { from: "9f1e", step: "q", carried: ["a"], proven: ["a"], version: "v2" } }, PERSON);
expect("pin 5: a rerun pins the version in its own payload", reranPinned.to.data.version === "v2", reranPinned.to.data);

// ---- The real runner, in processes of its own that are really killed, on both engines it can keep a run on.
const src = fileURLToPath(new URL("../../", import.meta.url)), CLI = join(src, "engine/workflow-run.ts");
for (const k of Object.keys(process.env)) if (/^(MENTURA|NAIVE)_/.test(k)) delete process.env[k];
const ws = mkdtempSync(join(tmpdir(), "workflow-run-kind-"));
process.env.NAIVE_WORKFLOWS_DIR = join(ws, "workflows");
const put = (file: string, value: unknown) => { mkdirSync(join(file, ".."), { recursive: true }); writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value)); };
const work = (id: string) => ({ id, do: `Write down ${id}.`, engine: "generate", writes: ["strategy/pre-registration/[id]"] });
const flow = (id: string, steps: unknown[]) => put(join(ws, `workflows/strategy/workflows/${id}.json`), { id, function: "strategy", title: id, goal: "Two notes", measures: ["notes"], trigger: { kind: "request" }, steps, done_criteria: ["both are written"] });
flow("intake", [work("a"), work("b")]);
// The stand-in agent counts its start, writes one record for its step and says it is done. A step started again after a
// crash finds the record it wrote and does not write it a second time, which is what its prompt tells it.
put(join(ws, "agent.ts"), `
import { appendFileSync, existsSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
const { NAIVE_STEP: step, NAIVE_RUN: run, NAIVE_STEP_RESULT: result, AGENT_IS: is, AGENT_HANGS: hangs } = process.env;
const dir = process.cwd(), id = step + "-" + run.slice(0, 8);
appendFileSync(dir + ".starts", run + " " + step + "\\n");
if (is === "elsewhere") process.env.MENTURA_SESSION = "another-session";
if (is !== "idle" && !existsSync(join(dir, "strategy/pre-registration", id + ".json"))) {
  const { call } = await import(${JSON.stringify(join(src, "router/router.ts"))});
  const r = await call({ workspace: dirname(dir), venture: basename(dir), route: "strategy/pre-registration/" + id, action: "write", actor: "agent", actor_id: process.env.MENTURA_ACTOR_ID, input: { id, status: "draft", thesis: { statement: "Founders pay for " + step, falsified_if: "Fewer than two of ten pay" } } });
  if (!r.ok) { console.error(r.error); process.exit(3); }
}
if (hangs === step && !existsSync(dir + ".hung")) { writeFileSync(dir + ".hung", ""); await new Promise((ok) => setTimeout(ok, 120000)); }
writeFileSync(result, JSON.stringify({ status: "done" }));
`);
type Kept = { run: string; outcome: string; results?: { step: string; status: string; engine?: { by?: string } }[] };
const kept = (dir: string): Kept[] => { const f = join(dir, ".naive/workflow-runs.jsonl"); return existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Kept) : []; };
/** How many times each step's agent was started, over every process of the business: "a a b" is a twice and b once. */
const starts = (dir: string): string => (existsSync(`${dir}.starts`) ? readFileSync(`${dir}.starts`, "utf8").split("\n").filter(Boolean).map((l) => l.split(" ")[1]).toSorted().join(" ") : "");
const business = (name: string, engine: "memory" | "sqlite" = "memory"): string => {
  const dir = join(ws, name);
  put(join(dir, "venture.json"), { id: name, name: "V", type: "software-startup", parent: null, owner: "self", status: "active", layers: {}, phase: "discovery", departments: ["strategy"] });
  put(join(dir, "people/people.json"), { venture: name, mode: "solo", updated: "2026-12-07", people: [{ id: "ada", name: "Ada", role: "founder", hats: ["strategy"] }] });
  if (engine === "sqlite") put(join(dir, "naive.config.json"), { durable: { engine } });
  return dir;
};
const envOf = (extra: Record<string, string>) => ({ ...process.env, NAIVE_AGENT_CMD: `${process.execPath} ${join(ws, "agent.ts")}`, ...extra });
const go = (dir: string, args: string[], extra: Record<string, string> = {}) => spawnSync(process.execPath, [CLI, dir, ...args, "--json"], { encoding: "utf8", env: envOf(extra) });
const shown = (p: { status: number | null; signal: string | null; stdout: string; stderr: string }) => ({ status: p.status, signal: p.signal, out: (p.stdout + p.stderr).slice(-500) });
/** Starts a run, waits until its agent for a step hangs, and kills the runner and the agent together. */
async function killedInside(dir: string, args: string[], step: string): Promise<void> {
  const p = spawn(process.execPath, [CLI, dir, ...args], { env: envOf({ AGENT_HANGS: step }), stdio: "ignore", detached: true });
  const closed = new Promise((ok) => p.on("close", ok));
  while (!existsSync(`${dir}.hung`)) { if (p.exitCode !== null) throw new Error(`the run ended before ${step} hung`); await new Promise((ok) => setTimeout(ok, 50)); }
  process.kill(-(p.pid as number), "SIGKILL");
  await closed;
}

try {
  const plain = business("plain");
  const whole = go(plain, ["strategy/intake"]);
  expect("HonestRunVerifies: a run whose agent wrote each step's record is verified", whole.status === 0 && kept(plain).length === 1 && kept(plain)[0]?.outcome === "done", shown(whole));
  const twice = go(plain, ["strategy/intake"]);
  expect("a run started after that one is a new run, and does every step again", twice.status === 0 && starts(plain) === "a a b b" && new Set(kept(plain).map((l) => l.run)).size === 2, { starts: starts(plain), ...shown(twice) });
  for (const is of ["idle", "elsewhere"]) {
    const dir = business(is), r = go(dir, ["strategy/intake"], { AGENT_IS: is });
    expect(`a run whose agent ${is === "idle" ? "wrote nothing and said it was done" : "wrote its records outside the step's session"} is not verified`, r.status === 1 && kept(dir).length === 1, shown(r));
  }

  for (const engine of ["memory", "sqlite"] as const) {
    // Killed once the agent of step b has finished, before the runner kept b's result.
    const after = business(`after-${engine}`, engine);
    const died = go(after, ["strategy/intake"], { NAIVE_DURABLE_KILL: `step/b:${join(ws, `after-${engine}.mark`)}` });
    const open = kept(after).length;
    const back = go(after, ["strategy/intake"]);
    expect(`HonestRunVerifies: a run killed after its agent wrote and before the result was kept is verified once it is started again (${engine})`, died.signal === "SIGKILL" && open === 0 && back.status === 0 && kept(after).length === 1, { died: shown(died), back: shown(back) });
    expect(`NoRerunOfStored: neither step's agent is started again (${engine})`, starts(after) === "a b", starts(after));

    // Killed while the agent of step b is at work, with its record written and its result not.
    const inside = business(`inside-${engine}`, engine);
    await killedInside(inside, ["strategy/intake"], "b");
    // The sqlite engine keeps a's result itself, so it needs no file of the agent's to answer from.
    if (engine === "sqlite") for (const run of readdirSync(join(inside, ".naive/runs"))) rmSync(join(inside, ".naive/runs", run, "a.json"), { force: true });
    const again = go(inside, ["strategy/intake"]);
    expect(`HonestRunVerifies: so is a run killed while its agent was at work, with the record it wrote before the crash (${engine})`, again.status === 0 && kept(inside).length === 1, shown(again));
    expect(`NoRerunOfStored: the step that had a result is not run again, and the one that had none is (${engine})`, starts(inside) === "a b b", starts(inside));
  }

  // ---- A person's step between the two.
  flow("intake", [work("a"), { id: "ask", do: "Say which one.", engine: "person", writes: ["strategy/pre-registration/[id]"] }, work("b")]);
  type Waits = { run: string; step: string; decision: string };
  const waitsOf = (p: { stdout: string }): Waits => JSON.parse(p.stdout.slice(p.stdout.indexOf("{"))) as Waits;
  const questions = (dir: string) => readdirSync(join(dir, "decisions")).filter((f) => f.startsWith("step-")).length;
  const { call } = (await import(join(src, "router/router.ts"))) as { call: (req: Record<string, unknown>) => Promise<{ ok: boolean; error?: string }> };
  for (const engine of ["memory", "sqlite"] as const) {
    const dir = business(`person-${engine}`, engine);
    const one = go(dir, ["strategy/intake", "--wait"]);
    expect(`a run that waits stops at the person's step with exit 4 (${engine})`, one.status === 4 && waitsOf(one).step === "ask", shown(one));
    const { run, decision } = waitsOf(one);
    if (engine === "memory") {
      const file = join(dir, `decisions/${decision}.decision.json`), before = readFileSync(file, "utf8");
      const asAgent = approve(dir, decision, { by: "strategy-agent", answer: "done" });
      const written = await call({ workspace: ws, venture: `person-${engine}`, route: `decisions/${decision}`, action: "write", actor: "agent", actor_id: "strategy-agent", input: { ...JSON.parse(before) as object, status: "decided", answer: "done" } });
      expect("PersonSettlesTheirStep: an agent's answer is refused, and its write of the decision as decided leaves the question open", !asAgent.ok && readFileSync(file, "utf8") === before, { asAgent, written });
      const byAgent = go(dir, ["resume", run], { MENTURA_ACTOR_ID: "strategy-agent" });
      expect("PersonSettlesTheirStep: an agent cannot carry the waiting run on", byAgent.status === 3 && /only a person's answer moves a waiting run/.test(byAgent.stderr), shown(byAgent));
      const early = go(dir, ["resume", run]);
      expect("PersonSettlesTheirStep: nor can anyone before the question is answered", early.status === 3 && /is open\)/.test(early.stderr), shown(early));
    }
    // The file an agent's step reports by, written for the person's step.
    put(join(dir, `.naive/runs/${run}/ask.json`), { status: "done" });
    const still = go(dir, ["strategy/intake", "--wait"]);
    expect(`PersonSettlesTheirStep: with no answer from a person nothing after the step runs, and no second question is asked (${engine})`, still.status !== 0 && questions(dir) === 1 && starts(dir) === "a" && kept(dir).length === 0, { starts: starts(dir), ...shown(still) });
    if (engine === "sqlite") continue;
    const yes = approve(dir, decision, { by: "Ada", answer: "done" });
    // The process that takes the answer is killed before it keeps the step's result.
    const died = go(dir, ["resume", run], { NAIVE_DURABLE_KILL: `step/ask:${join(ws, "person.mark")}` });
    const back = go(dir, ["resume", run]);
    expect("on the memory engine a run whose person answered while nothing ran goes on, also after the process that read the answer was killed", yes.ok && died.signal === "SIGKILL" && !/waiting on a person/.test(died.stdout + back.stdout) && questions(dir) === 1 && kept(dir).length === 1, { yes, died: shown(died), back: shown(back) });
    const settled = kept(dir)[0]?.results?.find((r) => r.step === "ask");
    expect("PersonSettlesTheirStep: the person's answer settles the step, and the step after it runs", settled?.engine?.by === "person" && settled.status === "done" && starts(dir) === "a b", { settled, starts: starts(dir) });
  }

  // ---- A program run that finds its records missing. It is a small program of the test's own in the place of finance
  // 9.1.1, started as a person or the loop starts one, on a copy of the coaching example, where strategy 1.1.1 makes the
  // record it waits for.
  const shop = join(ws, "steadfast"), element = { id: "9.1.1", level: 3, apqc: { name: "Perform planning, budgeting and forecasting" } };
  cpSync(join(src, "records/examples/coaching/ventures/steadfast"), shop, { recursive: true });
  const NEEDS = "validation/research-syntheses";
  const reads = programFor(element, { activities: { "9.1.1.1": activity({ title: "Read it", entry: has(NEEDS), exit: every(NEEDS, "is read", () => null), tasks: {} }) } });
  const runs = () => runSync(readRuns(shop)).map((r) => r.outcome).join(" ");
  const lane = () => runSync(dueFor(shop, new Date().toISOString())).find((e) => e.workflow === "finance/9.1.1");
  const short = [await runPromise(startRun(reads, shop)), await runPromise(startRun(reads, shop))];
  expect("NothingFailed: a run that found its records missing, and the same run again, are on record as incomplete and naming them", runs() === "incomplete incomplete" && short.every((r) => codeOf(r) === 4 && r.kind === "ran" && r.recorded?.waits_for?.join() === NEEDS), { runs: runs(), short });
  expect("NothingFailed: the business is told that nothing failed, and that the program waits for the record", lane()?.status === "waiting" && lane()?.last_failed === null && /^Nothing failed/.test(lane()?.why ?? ""), lane());
  const wrote = await call({ workspace: ws, venture: "steadfast", route: `${NEEDS}/plans`, action: "write", actor: "person", actor_id: "ada", input: { id: "plans", question: "Do coaches pay?", findings: [{ id: "one", statement: "Seven of ten coaches pay today" }], conclusion: "Some do" } });
  expect("once a person writes the record the run is due again", wrote.ok && lane()?.status === "due" && lane()?.last_failed === null, { wrote, lane: lane() });
  const full = await runPromise(startRun(reads, shop));
  expect("and it is done", codeOf(full) === 0 && runs() === "incomplete incomplete done", { runs: runs(), full });
  const empty = await runPromise(startRun(programFor(element, { activities: {} }), shop));
  expect("a run that waits on work nobody has written is on record as failed, so incomplete is not every ending", codeOf(empty) === 1 && runs().endsWith("done failed"), { runs: runs(), empty });
} finally { rmSync(ws, { recursive: true, force: true }); }

console.log(failed ? `\n${failed} failed` : "\nworkflow run kind: all passed");
process.exit(failed ? 1 : 0);
