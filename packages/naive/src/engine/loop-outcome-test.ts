// Tests that no start the loop makes is lost (docs/master/B15-programs/models/loop/Loop.tla, NoneLost): when a start
// returns and the run log holds no line for it, the loop records the run as failed, and the next tick asks a person.
// The first half is real throughout: the loop, the program runner in a process of its own, and a business folder one
// of whose interview files is not JSON, so the program stops part way. The second half hands the tick a stand-in
// starter, for the endings a real program cannot be made to give on demand.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { noteRunWait, openRunEffect } from "../core/effect/durable.ts";
import { runPromise, runSync } from "../core/effect/run.ts";
import { approve } from "./decisions.ts";
import { readRuns, recordRun } from "./due.ts";
import { beginStart, readJournal, recoverStarts } from "./loop-journal.ts";
import { setMode, type Starter, tick } from "./loop.ts";
import { nameOf, PROGRAMS } from "./program/open-runs.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
for (const k of Object.keys(process.env)) if (/^(MENTURA|NAIVE)_/.test(k)) Reflect.deleteProperty(process.env, k);
// A model is named so that the loop may start a program. No program here gets as far as asking it.
Object.assign(process.env, { NAIVE_MODEL: "m", NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9" });

const PROGRAM = "strategy/1.1.1";
const made: string[] = [];
const business = (interview?: string): string => {
  const root = mkdtempSync(join(tmpdir(), "naive-loop-outcome-")), dir = join(root, "v");
  made.push(root);
  mkdirSync(join(dir, "validation/interviews"), { recursive: true });
  mkdirSync(join(dir, "people"));
  writeFileSync(join(dir, "people/people.json"), JSON.stringify({ venture: "v", mode: "solo", updated: "2026-12-07", people: [{ id: "ada", name: "Ada", role: "founder", hats: ["strategy"] }] }));
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "v", name: "V", phase: "discovery", departments: ["strategy"] }));
  if (interview !== undefined) writeFileSync(join(dir, "validation/interviews/a.json"), interview);
  return dir;
};
const once = async (dir: string, start?: Starter, now = new Date().toISOString()) => {
  const s = (await runPromise(tick(dir, now, start ? { start } : {}))).find((x) => x.workflow === PROGRAM);
  return { action: s?.action, did: s?.did, decision: s?.decision ?? null };
};
const linesOf = (dir: string) => runSync(readRuns(dir)).filter((r) => r.workflow === PROGRAM);

try {
  for (const mode of ["auto", "ask"]) {
    const dir = business("{ not json");
    runSync(setMode(dir, mode, { by: "Ada", workflow: PROGRAM }));
    if (mode === "ask") {
      const q = await once(dir);
      expect("in ask mode the loop asks first, and a person says start", q.did === "asked" && approve(dir, q.decision ?? "", { by: "Ada", answer: "start" }).ok, q);
    }
    const first = await once(dir), lines = linesOf(dir);
    expect(`a real program that stops part way is recorded failed, once (${mode})`, first.did === "started-failed" && lines.length === 1 && lines[0]?.outcome === "failed" && lines[0].by === "strategy-agent", { first, lines });
    expect(`and the loop's journal holds nothing (${mode})`, runSync(readJournal(dir)).started.length === 0);
    const second = await once(dir), third = await once(dir);
    expect(`the ticks after it ask a person and start nothing (${mode})`, second.did === "asked" && third.action === "wait" && linesOf(dir).length === 1, { second, third, lines: linesOf(dir) });
  }

  // The endings below come from a stand-in starter that records its own run, as the program runner does.
  const auto = () => { const dir = business(); runSync(setMode(dir, "auto", { by: "Ada", workflow: PROGRAM })); return dir; };
  const starter = (f: (dir: string) => number): Starter => Object.assign(f, { records: true });
  const line = (dir: string, over: { workflow?: string; for?: string; outcome?: "done" | "failed" | "incomplete"; at?: string } = {}) =>
    runSync(recordRun(dir, { workflow: PROGRAM, at: new Date().toISOString(), outcome: "done", by: "strategy-agent", ...over }));

  for (const outcome of ["done", "failed"] as const) {
    const dir = auto(), t = await once(dir, starter((d) => { line(d, { outcome }); return outcome === "done" ? 0 : 1; }));
    expect(`a run that recorded itself ${outcome} is not recorded a second time`, t.did === `started-${outcome}` && linesOf(dir).length === 1, { t, lines: linesOf(dir) });
  }
  {
    // A tick may be given a time ahead of the clock (--at). The run's own line is then older than the tick, and still its line.
    const dir = auto(), t = await once(dir, starter((d) => { line(d); return 0; }), new Date(Date.now() + 86_400_000).toISOString());
    expect("a line written during the start is the run's own, though the tick was given a later time", t.did === "started-done" && linesOf(dir).length === 1, { t, lines: linesOf(dir) });
  }
  {
    const dir = auto();
    line(dir, { outcome: "done", at: "2026-01-01T00:00:00.000Z" });
    const t = await once(dir, starter(() => 1));
    expect("a line from an earlier run does not stand for this one", t.did === "started-failed" && linesOf(dir).length === 2 && linesOf(dir).at(-1)?.outcome === "failed", { t, lines: linesOf(dir) });
  }
  {
    const dir = auto(), t = await once(dir, starter(() => 0));
    expect("a start that says done and left no line is recorded failed, because nothing shows that it ran", t.did === "started-failed" && linesOf(dir).length === 1 && linesOf(dir)[0]?.outcome === "failed", { t, lines: linesOf(dir) });
  }
  {
    const dir = auto(), t = await once(dir, starter(() => 5));
    expect("a start that found the run under way in another process records nothing", t.did === "started-elsewhere" && linesOf(dir).length === 0, { t, lines: linesOf(dir) });
  }
  {
    const dir = auto(), name = nameOf("1.1.1", "");
    const t = await once(dir, starter((d) => {
      runSync(openRunEffect(d, PROGRAMS, name));
      runSync(noteRunWait(d, PROGRAMS, name, { wait: "confirm/1.1.1.1.2/1", since: new Date().toISOString(), lines: [] }));
      return 1;
    }));
    expect("a run that waits on a person is under way whatever its process said as it ended, so nothing is recorded", t.did === "started-elsewhere" && linesOf(dir).length === 0, { t, lines: linesOf(dir) });
  }
  {
    // The intake and the run for one record are two occurrences of one program, so one's line never settles the other.
    const dir = auto(), at = "2026-06-01T00:00:00.000Z";
    runSync(beginStart(dir, { workflow: PROGRAM, occurrence: "run-strategy-1-1-1-first", at, role: "strategy-agent" }));
    line(dir, { for: "m1", at: "2026-06-01T00:00:01.000Z" });
    const [r] = runSync(recoverStarts(dir, "2026-06-01T01:00:00.000Z"));
    expect("after a restart, a run for one record does not stand for the start that was for none", r?.recorded === true && linesOf(dir).filter((l) => l.for === undefined && l.outcome === "failed").length === 1, { r, lines: linesOf(dir) });
  }
} finally {
  for (const d of made) rmSync(d, { recursive: true, force: true });
}

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("loop outcome tests passed");
