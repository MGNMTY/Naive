// Tests that a run whose person has answered carries on, and that one nobody has answered says so
// (docs/master/B15-programs/models/workflow-run/WorkflowWait.tla, NeverWaitsOnAnAnsweredPerson). On the sqlite engine the
// reply "suspended" outlives the process that suspended, so the next process reads it before its own replay of the run
// has begun. The runner once took that old reply for the run's present state and gave up on it.
//
// Every run here is a process of its own on the real sqlite engine. The agent is a stand-in script that says each step
// is done and does no work, because what is tested is where the run stops and whether it goes on.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { approve } from "./decisions.ts";
import type { WorkflowRun } from "./due.ts";
import { runWorkflow } from "./workflow-run.ts";
import type { Waiting } from "./workflow-wait.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
for (const k of Object.keys(process.env)) if (/^(MENTURA|NAIVE)_/.test(k)) Reflect.deleteProperty(process.env, k);

const RUNNER = join(import.meta.dirname, "workflow-run.ts");
const ws = mkdtempSync(join(tmpdir(), "naive-workflow-answered-"));
process.env.NAIVE_WORKFLOWS_DIR = join(ws, "workflows");
const put = (file: string, value: unknown): void => { mkdirSync(join(file, ".."), { recursive: true }); writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value)); };
const step = (id: string, engine: "generate" | "person") => ({ id, do: `Write down ${id}.`, engine, writes: ["strategy/pre-registration/[id]"] });
put(join(ws, "workflows/strategy/workflows/intake.json"), {
  id: "intake", function: "strategy", title: "Two questions", goal: "Two answers", measures: ["answers"], trigger: { kind: "request" },
  steps: [step("before", "generate"), step("first", "person"), step("second", "person"), step("after", "generate")], done_criteria: ["both are answered"],
});
put(join(ws, "agent.ts"), `
import { appendFileSync, writeFileSync } from "node:fs";
appendFileSync(process.cwd() + ".starts", process.env.NAIVE_STEP + "\\n");
writeFileSync(process.env.NAIVE_STEP_RESULT, JSON.stringify({ status: "done" }));
`);
const agent = `${process.execPath} ${join(ws, "agent.ts")}`;
const business = (name: string, engine: "memory" | "sqlite"): string => {
  const dir = join(ws, name);
  put(join(dir, "venture.json"), { id: name, name: "V", type: "software-startup", parent: null, owner: "self", status: "active", layers: {}, phase: "discovery", departments: ["strategy"] });
  put(join(dir, "people/people.json"), { venture: name, mode: "solo", updated: "2026-12-07", people: [{ id: "ada", name: "Ada", role: "founder", hats: ["strategy"] }] });
  put(join(dir, "naive.config.json"), { durable: { engine } });
  return dir;
};
type Ran = { readonly status: number | null; readonly out: string; readonly err: string };
/** One process of the runner, started and waited for. One that never ends is killed, by its own handle, after a minute. */
const go = (dir: string, args: readonly string[]): Promise<Ran> => new Promise((ok) => {
  const p = spawn(process.execPath, [RUNNER, dir, ...args, "--json"], { env: { ...process.env, NAIVE_AGENT_CMD: agent }, timeout: 60_000 });
  let out = "", err = "";
  p.stdout.on("data", (b: Buffer) => { out += b.toString(); });
  p.stderr.on("data", (b: Buffer) => { err += b.toString(); });
  p.on("close", (status) => { ok({ status, out, err }); });
});
const waitingOf = (r: Ran): Waiting => JSON.parse(r.out.slice(Math.max(r.out.indexOf("{"), 0))) as Waiting;
const yes = (dir: string, w: Waiting): void => { const r = approve(dir, w.decision, { by: "Ada", answer: "done" }); if (!r.ok) throw new Error(r.error); };
const kept = (dir: string): WorkflowRun[] => { const f = join(dir, ".naive/workflow-runs.jsonl"); return existsSync(f) ? readFileSync(f, "utf8").trim().split("\n").map((l) => JSON.parse(l) as WorkflowRun) : []; };
const starts = (dir: string): string => readFileSync(`${dir}.starts`, "utf8").trim().split("\n").join();

/** One run over five processes: it asks, is started again unanswered, is answered, asks again, is answered, and ends. */
const walked = async (i: number) => {
  const dir = business(`sqlite-${i}`, "sqlite");
  const one = await go(dir, ["strategy/intake", "--wait"]), asked = waitingOf(one);
  const again = await go(dir, ["strategy/intake", "--wait"]);
  yes(dir, asked);
  const two = await go(dir, ["resume", asked.run]);
  const next = two.status === 4 ? waitingOf(two) : null;
  if (next) yes(dir, next);
  const three = await go(dir, ["resume", asked.run]);
  return { dir, asked, again, two, next, three };
};

try {
  // Three runs side by side: whether the old reply was read before the replay began was a matter of timing.
  const runs = await Promise.all([1, 2, 3].map(walked));
  for (const [i, r] of runs.entries()) {
    const n = `run ${i + 1}`;
    expect(`${n}: started again before anybody answered, it says it waits on the same question`, r.again.status === 4 && waitingOf(r.again).decision === r.asked.decision, r.again);
    expect(`${n}: once its person has answered, the next process carries it on to the second question`, r.next?.step === "second" && r.next.run === r.asked.run, r.two);
    expect(`${n}: and once that is answered the run ends, one line in the run log and no step run twice`, kept(r.dir).length === 1 && kept(r.dir)[0]?.run === r.asked.run && kept(r.dir)[0]?.outcome === "done" && starts(r.dir) === "before,after", { three: r.three, lines: kept(r.dir).length, starts: starts(r.dir) });
  }

  // An answer may land in the moment between the run stopping at its question and the runner looking at it. The runner
  // reads the answer then, and it has to hand it to the run, because nobody else will.
  for (const engine of ["memory", "sqlite"] as const) {
    const dir = business(`moment-${engine}`, engine);
    let hung: NodeJS.Timeout | undefined;
    const ended = await Promise.race([
      runWorkflow(dir, "strategy/intake", {
        harness: agent, wait: true,
        log: (l) => { const at = /waiting on a person, who answers (\S+)/.exec(l)?.[1]; if (at) approve(dir, at, { by: "Ada", answer: "done" }); },
      }).then((r) => r.run?.outcome ?? `waiting on ${r.waiting?.step}`, (e: unknown) => String(e)),
      new Promise<string>((ok) => { hung = setTimeout(() => { ok("still running after 20 seconds"); }, 20_000); }),
    ]);
    clearTimeout(hung);
    expect(`an answer given the moment the run asks is taken up, and the run ends (${engine})`, ended === "done" && kept(dir).length === 1, ended);
  }
} finally {
  rmSync(ws, { recursive: true, force: true });
}

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("workflow answered tests passed");
// A run that hangs keeps this process alive, so it ends itself.
process.exit(0);
