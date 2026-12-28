// Tests the loop occurrence kind (EE-183, EE-300, loop-occurrence.ts) over every state, event and payload the loop
// can hand it, then the bug path the TLA+ model found (docs/master/B15-programs/models/loop/Loop.cfg): an occurrence the loop
// already acted on is never started again on the same answer. Last, the bound on tries, on the real loop, its real store
// and real processes: a program that never gets to run, one that runs at the second try, one that ran and failed, and a
// loop killed between two tries.
//
//   node packages/naive/src/engine/kinds/loop-occurrence-test.ts

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { NaiveError } from "../../core/effect/errors.ts";
import { runPromise, runSync } from "../../core/effect/run.ts";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import { readRuns } from "../due.ts";
import { readJournal } from "../loop-journal.ts";
import { setMode, tick } from "../loop.ts";
import type { LoopResult } from "../loop.ts";
import { EVENTS, MODES, REGISTERED, STATES, loopOccurrence, nextEvent, occurrenceState, transition } from "./loop-occurrence.ts";
import type { OccurrencePayload } from "./loop-occurrence.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };

const payloads: OccurrencePayload[] = MODES.flatMap((mode) => [false, true].flatMap((failedRun) => [null, "start", "skip", "later"].map((answer) => ({ mode, failed: failedRun, answer, at: "2026-06-15T02:00:00.000Z", lastRun: null }))));
const all = STATES.flatMap((s) => EVENTS.flatMap((e) => payloads.flatMap((p) => (["loop", "evidence"] as const).map((by) => ({ s, e, p, by, r: transition(s, e, p, by) })))));

expect("the table breaks no rule every kind is held to", kindProblems(new Map(REGISTERED.map((k) => [k.id, k]))).length === 0, kindProblems(new Map(REGISTERED.map((k) => [k.id, k]))));
expect("the machine is total: every state, event, payload and actor gives a state", all.every((x) => (STATES as readonly string[]).includes(x.r.to)));
expect("failed and skipped are absorbing", loopOccurrence.states.failed.absorbing === true && loopOccurrence.states.skipped.absorbing === true && all.filter((x) => x.s === "failed" || x.s === "skipped").every((x) => !x.r.moved && x.r.to === x.s));

// Each answer acts once (EachAnswerActsOnce): no event starts or skips an occurrence the loop already acted on.
expect("an occurrence the loop started is never started or skipped again, whatever the answer says", all.filter((x) => x.s === "started" && (x.e === "start" || x.e === "skip")).every((x) => !x.r.moved && x.r.refused?.rule === "no-row"));
expect("only started has a failed run, and only the evidence reader records one", all.filter((x) => x.e === "run-failed" && x.r.moved).every((x) => x.s === "started" && x.by === "evidence" && x.r.to === "failed") && transition("started", "run-failed", payloads[0]!, "loop").refused?.rule === "authority");

// Manual: the loop moves nothing.
expect("in manual mode the loop asks nothing, starts nothing and skips nothing, even on an answer", all.filter((x) => x.p.mode === "manual" && x.by === "loop" && x.e !== "run-failed").every((x) => !x.r.moved));
// Ask and auto.
const ask = (o: Partial<OccurrencePayload> = {}): OccurrencePayload => ({ mode: "ask", failed: false, answer: null, at: "2026-06-15T02:00:00.000Z", lastRun: null, ...o });
expect("ask mode asks about a due occurrence", transition("due", "ask", ask()).to === "asked" && transition("due", "start", ask()).refused?.rule === "guard");
expect("auto starts a due occurrence whose last run did not fail", transition("due", "start", ask({ mode: "auto" })).to === "started");
expect("auto asks first when the last run failed, and does not start", transition("due", "ask", ask({ mode: "auto", failed: true })).to === "asked" && transition("due", "start", ask({ mode: "auto", failed: true })).refused?.rule === "guard");
expect("an asked occurrence waits until a person answers", nextEvent("asked", ask()) === null && nextEvent("asked", ask({ answer: "later" })) === null && transition("asked", "ask", ask()).refused?.rule === "no-row");
expect("a person's start starts it and a person's skip skips it", transition("asked", "start", ask({ answer: "start" })).to === "started" && transition("asked", "skip", ask({ answer: "skip" })).to === "skipped" && transition("asked", "skip", ask({ answer: "start" })).refused?.rule === "guard");
expect("a skip comes only after a question", transition("due", "skip", ask({ answer: "skip" })).refused?.rule === "no-row");
expect("the first move the table allows is the loop's next action", nextEvent("due", ask())?.event === "ask" && nextEvent("due", ask({ mode: "auto" }))?.event === "start" && nextEvent("asked", ask({ answer: "start" }))?.event === "start" && nextEvent("asked", ask({ answer: "skip" }))?.event === "skip" && nextEvent("due", ask({ mode: "manual" })) === null);
expect("an occurrence with no question is due, and one with a question is asked", occurrenceState(undefined) === "due" && occurrenceState({ status: "open", answer: null }) === "asked" && occurrenceState({ status: "withdrawn", answer: null }) === "asked");
expect("its run log lines settle it across ticks: the latest is skipped, failed, or a finished run that leaves it started", occurrenceState({ status: "decided", answer: "skip" }, [{ outcome: "skipped", at: "2026-06-15T03:00:00.000Z" }]) === "skipped" && occurrenceState({ status: "decided", answer: "start" }, [{ outcome: "done", at: "2026-06-15T03:00:00.000Z" }]) === "started" && occurrenceState(undefined, [{ outcome: "done", at: "2026-06-15T03:00:00.000Z" }, { outcome: "failed", at: "2026-06-15T04:00:00.000Z" }]) === "failed");
// A decided answer wins over the mode: auto does not start an occurrence a person answered skip on.
expect("a decided skip wins over auto: the loop skips and does not start", transition("asked", "start", ask({ mode: "auto", answer: "skip" })).refused?.rule === "guard" && nextEvent("asked", ask({ mode: "auto", answer: "skip" }))?.event === "skip" && transition("due", "start", ask({ mode: "auto", answer: "skip" })).refused?.rule === "guard" && transition("asked", "start", ask({ mode: "auto", answer: "start" })).to === "started");
// The model's TheLoopSkips: a skip lands only after the last run.
const last = "2026-06-15T02:00:00.000Z";
expect("a skip at or before the last run is refused, and one after it lands", transition("asked", "skip", ask({ answer: "skip", lastRun: last, at: last })).refused?.rule === "guard" && transition("asked", "skip", ask({ answer: "skip", lastRun: last, at: "2026-06-15T01:00:00.000Z" })).refused?.rule === "guard" && transition("asked", "skip", ask({ answer: "skip", lastRun: last, at: "2026-06-15T03:00:00.000Z" })).to === "skipped" && nextEvent("asked", ask({ answer: "skip", lastRun: last, at: last })) === null);

// The model's bug path, as the kind now meets it. A run fails, a person answers start on the question about it,
// the restart fails again; if the second failure fell under the same occurrence, the loop would start it again on
// the old answer. The kind holds that occurrence at failed, where start has no row.
let s = occurrenceState({ status: "decided", answer: "start" });
const first = transition(s, "start", ask({ mode: "auto", failed: true, answer: "start" }));
s = first.to;
const fails = transition(s, "run-failed", ask(), "evidence");
s = fails.to;
const again = transition(s, "start", ask({ mode: "auto", failed: true, answer: "start" }));
expect("the model's bug path is refused: a failed occurrence is not started again on the answer that started it", first.to === "started" && fails.to === "failed" && !again.moved && again.refused?.rule === "no-row", { first, fails, again });

// ---- The bound on tries (BoundedTries in Loop.tla), on the real loop.
// What stands in for a machine that will not run a program: a module that every node process loads first, which counts
// each start of the program runner and ends the first few before a line of Naive has run. It ends them with exit code 3,
// which is how a start says that nothing ran, or with a signal, which says nothing. Everything else is real.
const ws = mkdtempSync(join(tmpdir(), "loop-occurrence-"));
const SRC = new URL("../../", import.meta.url).pathname;
const PROGRAM = "products/2.1.1";
writeFileSync(join(ws, "machine.mjs"), `
import { appendFileSync, readFileSync } from "node:fs";
if (process.argv[1]?.endsWith("/run-program.ts")) {
  appendFileSync(process.env.TRIES, "try\\n");
  if (readFileSync(process.env.TRIES, "utf8").split("\\n").length - 1 <= Number(process.env.REFUSES)) { if (process.env.HOW === "killed") process.kill(process.pid, "SIGKILL"); process.exit(3); }
}`);
for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_SESSION", "NAIVE_NOW"]) Reflect.deleteProperty(process.env, k);
// The program asks no model before it ends. The loop only wants one to be named.
Object.assign(process.env, { NAIVE_MODEL: "m", NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9", NODE_OPTIONS: `--import=file://${join(ws, "machine.mjs")}` });

/** A business whose one due program the loop may start by itself, on a machine that refuses its first starts. */
function business(name: string, refuses: number, retry: { attempts: number; first: string; cap: string }, how: "refused" | "killed" = "refused") {
  const dir = join(ws, name), tries = join(ws, `${name}.tries`);
  mkdirSync(dir);
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: name, name, phase: "discovery", departments: ["products"] }));
  runSync(setMode(dir, "auto", { by: "Ada", workflow: PROGRAM }));
  const waits = (r: typeof retry): void => {
    const config = join(dir, "naive.config.json"), was = JSON.parse(readFileSync(config, "utf8")) as { loops: object };
    writeFileSync(config, JSON.stringify({ ...was, loops: { ...was.loops, retry: r } }));
  };
  waits(retry);
  const machine = { TRIES: tries, REFUSES: String(refuses), HOW: how };
  return {
    dir, machine, waits,
    tries: () => (existsSync(tries) ? readFileSync(tries, "utf8").split("\n").length - 1 : 0),
    runs: () => runSync(readRuns(dir)).filter((r) => r.workflow === PROGRAM),
    unsettled: () => runSync(readJournal(dir)).started.length,
    /** One tick of the loop in this process, which starts the program in a process of its own. */
    tick: (): Promise<LoopResult | undefined> => {
      Object.assign(process.env, machine);
      return runPromise(tick(dir, new Date().toISOString())).then((r) => r.find((x) => x.workflow === PROGRAM));
    },
  };
}
const quick = { first: "1 millis", cap: "1 millis" };
try {
  const never = business("never", 99, { attempts: 3, ...quick });
  const gaveUp = await never.tick();
  expect("BoundedTries: with 3 attempts allowed, a program that never starts is tried 3 times, then recorded failed once",
    never.tries() === 3 && gaveUp?.attempts === 3 && gaveUp.did === "started-failed" && never.runs().map((r) => r.outcome).join() === "failed" && never.unsettled() === 0,
    { tries: never.tries(), gaveUp, runs: never.runs() });
  const next = await never.tick();
  const after = await never.tick();
  expect("BoundedTries: the ticks after that ask a person and then wait, and try nothing",
    next?.did === "asked" && after?.action === "wait" && never.tries() === 3 && never.runs().length === 1, { next, after, tries: never.tries() });

  const killed = business("killed", 99, { attempts: 3, ...quick }, "killed");
  const cut = await killed.tick();
  expect("BoundedTries: a program that a signal ends may have run, so it is tried once, however many attempts are allowed",
    killed.tries() === 1 && cut?.attempts === 1 && cut.did === "started-failed" && killed.runs().map((r) => r.outcome).join() === "failed", { tries: killed.tries(), cut, runs: killed.runs() });

  const single = business("single", 99, { attempts: 1, ...quick });
  const once = await single.tick();
  expect("BoundedTries: with 1 attempt allowed there is no second try", single.tries() === 1 && once?.attempts === 1 && once.did === "started-failed", { tries: single.tries(), once });

  const flaky = business("flaky", 1, { attempts: 3, ...quick });
  const ran = await flaky.tick();
  const own = flaky.runs();
  expect("BoundedTries: a try is allowed while the program has not run, and the first one that runs is the last: the run that ran and failed is not tried again",
    flaky.tries() === 2 && ran?.attempts === 2 && own.length === 1 && typeof own[0]?.run === "string", { tries: flaky.tries(), ran, own });

  // A loop killed while it waits for its second try. The process is really stopped, so nothing it holds is let go.
  const stopped = business("stopped", 99, { attempts: 3, first: "10 minutes", cap: "10 minutes" });
  const loop = spawn(process.execPath, [join(SRC, "engine/loop.ts"), stopped.dir, "tick"], { env: { ...process.env, ...stopped.machine }, stdio: "ignore" });
  const gone = new Promise<string | null>((done) => loop.on("close", (_code, signal) => done(signal)));
  for (let i = 0; i < 1200 && stopped.tries() === 0; i++) await new Promise((ok) => setTimeout(ok, 50));
  const beside = await stopped.tick().then(() => null, (e: NaiveError) => e);
  expect("BoundedTries: a second tick beside one that is still trying is refused, so the two never add up to more tries",
    beside?._tag === "Refused" && beside.rule === "one-loop" && stopped.tries() === 1 && loop.exitCode === null, { beside, tries: stopped.tries() });
  loop.kill("SIGKILL");
  const signal = await gone;
  expect("the killed loop leaves its start in the journal, with nothing in the run log", signal === "SIGKILL" && stopped.unsettled() === 1 && stopped.runs().length === 0, { signal, runs: stopped.runs() });
  stopped.waits({ attempts: 3, ...quick });
  const back = await stopped.tick();
  expect("BoundedTries: the loop that starts after it was killed does not count its tries from the start again: it records the run failed and asks a person",
    stopped.tries() === 1 && back?.did === "asked" && stopped.runs().map((r) => r.outcome).join() === "failed" && stopped.unsettled() === 0, { tries: stopped.tries(), back, runs: stopped.runs() });
} finally {
  rmSync(ws, { recursive: true, force: true });
}

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("loop occurrence kind tests passed");
