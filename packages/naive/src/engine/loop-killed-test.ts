// Tests that a program killed by a signal is never started again inside the tick
// (docs/master/B15-programs/models/loop/Loop.tla, NoDoubleRun). A killed process has no exit code, and the loop once read
// that as "it did not start" and asked again, so a program killed as it ended ran up to `loops.retry.attempts` times.
//
// The first half is real but for the killer: a module that node loads first kills the program runner's own process, as
// it ends or before it begins. The second half hands the tick a stand-in starter that answers as a killed one does.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { noteRunWait, openRunEffect } from "../core/effect/durable.ts";
import { runPromise, runSync } from "../core/effect/run.ts";
import { readRuns, recordRun } from "./due.ts";
import { readJournal } from "./loop-journal.ts";
import { type LoopConfig, setMode, type Starter, startAgent, tick } from "./loop.ts";
import * as loop from "./loop.ts";
import { nameOf, PROGRAMS } from "./program/open-runs.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
for (const k of Object.keys(process.env)) if (/^(MENTURA|NAIVE)_/.test(k)) Reflect.deleteProperty(process.env, k);
// A model is named so that the loop may start a program. The programs here do not get as far as asking it.
Object.assign(process.env, { NAIVE_MODEL: "m", NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9" });

const PROGRAM = "products/2.1.1";
const root = mkdtempSync(join(tmpdir(), "naive-loop-killed-"));
let n = 0;
/** A business whose loop starts one program by itself, and asks three times when a start did not run. */
const business = (): string => {
  const dir = join(root, `v${++n}`);
  mkdirSync(dir);
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "v", name: "V", phase: "discovery", departments: ["products"] }));
  runSync(setMode(dir, "auto", { by: "Ada", workflow: PROGRAM }));
  const file = join(dir, "naive.config.json"), c = JSON.parse(readFileSync(file, "utf8")) as { loops: LoopConfig };
  writeFileSync(file, JSON.stringify({ ...c, loops: { ...c.loops, retry: { attempts: 3, first: "1 millis", cap: "1 millis" } } }));
  return dir;
};
const once = async (dir: string, start?: Starter) => {
  const s = (await runPromise(tick(dir, new Date().toISOString(), start ? { start } : {}))).find((x) => x.workflow === PROGRAM);
  return { did: s?.did, attempts: s?.attempts };
};
const linesOf = (dir: string) => runSync(readRuns(dir)).filter((r) => r.workflow === PROGRAM).map((r) => ({ run: r.run ?? null, outcome: r.outcome, by: r.by }));
/** Kills the program runner's process, and no other, at the moment `when` names. */
const killer = (when: string): void => {
  const file = join(root, `kill-${n}.mjs`);
  writeFileSync(file, `if (process.argv[1]?.endsWith("/run-program.ts")) { const die = () => process.kill(process.pid, "SIGKILL"); ${when} }`);
  process.env.NODE_OPTIONS = `--import=file://${file}`;
};

try {
  {
    const dir = business();
    killer(`process.on("exit", die);`);
    const t = await once(dir), lines = linesOf(dir);
    expect("a real program killed after it recorded itself ran once, and its own line is the only one", t.attempts === 1 && lines.length === 1 && lines[0]?.run !== null, { t, lines });
    expect("and the loop's journal holds nothing", runSync(readJournal(dir)).started.length === 0);
  }
  {
    const dir = business();
    killer("die();");
    const t = await once(dir), lines = linesOf(dir);
    expect("a real program killed before it recorded anything is recorded failed by the loop, and is not started again", t.did === "started-failed" && t.attempts === 1 && lines.length === 1 && lines[0]?.outcome === "failed" && lines[0].run === null, { t, lines });
    Reflect.deleteProperty(process.env, "NODE_OPTIONS");
    const next = await once(dir);
    expect("the next tick asks a person before it starts the program again", next.did === "asked" && linesOf(dir).length === 1, { next, lines: linesOf(dir) });
  }
  Reflect.deleteProperty(process.env, "NODE_OPTIONS");

  // What the default starter answers for a killed process, read by name so that this file loads where it is not there yet.
  const STOPPED = (loop as { readonly STOPPED?: number }).STOPPED ?? loop.DID_NOT_START;
  expect("a killed process has an answer of its own, which is no exit code of the runner's", STOPPED > loop.ELSEWHERE && startAgent.records === true, STOPPED);
  const starter = (f: (dir: string) => void): Starter => Object.assign((dir: string) => { f(dir); return STOPPED; }, { records: true });
  for (const [outcome, did] of [["done", "started-done"], ["failed", "started-failed"], ["incomplete", "started-waiting"]] as const) {
    const dir = business();
    const t = await once(dir, starter((d) => { runSync(recordRun(d, { workflow: PROGRAM, at: new Date().toISOString(), outcome, by: "products-agent" })); }));
    expect(`a killed program ended the way its own line says: ${outcome}`, t.did === did && t.attempts === 1 && linesOf(dir).length === 1, { t, lines: linesOf(dir) });
  }
  {
    const dir = business(), name = nameOf("2.1.1", "");
    const t = await once(dir, starter((d) => {
      runSync(openRunEffect(d, PROGRAMS, name));
      runSync(noteRunWait(d, PROGRAMS, name, { wait: "confirm/2.1.1.1.2/1", since: new Date().toISOString(), lines: [] }));
    }));
    expect("a program killed after it asked a person is under way, so nothing is recorded and nobody else is asked", t.did === "started-elsewhere" && t.attempts === 1 && linesOf(dir).length === 0, { t, lines: linesOf(dir) });
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("loop killed tests passed");
