// The recipe's budgets hold when a process dies or two race (BudgetsHold in B15's Recipe.tla and Landing.tla).
// Everything is real (the router, the evaluator, the log, the processes) but the modules node loads first, which stop a
// process with SIGKILL at a chosen write, or hold one for a moment as it takes over the lock of a process that died.
// Run: node packages/naive/src/interfaces/tests/recipe-budgets-test.ts
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { signalId } from "../../core/signal-id.ts";
import { planRecipe } from "../../engine/recipes/eval-set.ts";
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}  ${JSON.stringify(detail)}`); if (!ok) failed++; };
type Answer = { ok: boolean; error?: string; result?: Record<string, unknown> | string; retried?: boolean };
type Line = { id: string; kind: string; candidate: string; verdict?: string; result?: string; over_holdout?: boolean };
const src = join(dirname(fileURLToPath(import.meta.url)), "../..");
const { call } = (await import("../../router/router.ts")) as unknown as { call: (req: Record<string, unknown>) => Promise<Answer> };
for (const k of Object.keys(process.env)) if (/^(MENTURA|NAIVE)_/.test(k)) delete process.env[k];
const PATTERN = "competitors/[id]/signals", ROUTE = `recipes/${PATTERN}`, DAY = 86_400_000;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const tmp = mkdtempSync(join(tmpdir(), "recipe-budgets-"));
const example = readFileSync(join(src, "records/examples/signals", `${PATTERN}.recipe.ts`), "utf8");
const perMonth = (n: string) => example.replace("raise_per_month: 0.02", `raise_per_month: ${n}`);
const tuned = perMonth("0.06");
// Each competitor's rounds, each reported by two producers, so the claims settle and the dev rows have labels.
const ROUNDS: Record<string, [string, string][]> = {
  "alpha-robotics": [["seed", "2024-02-05"], ["series-a", "2024-11-11"], ["series-b", "2025-09-01"]],
  "beta-labs": [["seed", "2024-03-18"], ["series-a", "2025-02-10"]],
  "gamma-ai": [["seed", "2024-01-22"], ["series-a", "2024-08-19"], ["series-b", "2025-05-05"]],
  "delta-works": [["seed", "2024-04-15"], ["series-a", "2025-07-14"]],
};
const put = (dir: string, file: string, text: string) => { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), text); };
/** Two producers report each round in the shared libraries, and each library's log says so. */
function publish(dir: string, rounds: Record<string, [string, string][]>, day: string): void {
  for (const [l, lag] of [["a", 2], ["b", 20]] as const) {
    const log = Object.entries(rounds).flatMap(([subject, all]) => all.map(([series, time]) => {
      const body = { type: "competitor-funding@1.0", producer: `lib-${l}/desk`, subject, time, observed: new Date(Date.parse(time) + lag * DAY).toISOString().replace(".000", ""),
        props: { org: { name: subject }, round: { series, amount: 1000000, currency: "USD" } }, rating: { reliability: "B", credibility: 2 }, cites: [] };
      const id = signalId(body), path = `signals/competitor-funding/${subject}/${time}-${id}.json`;
      put(dir, `libs/${l}/${path}`, JSON.stringify({ ...body, id }));
      return JSON.stringify({ id, subject, path, published: body.observed });
    }));
    put(dir, `libs/${l}/log/competitor-funding/${day}.jsonl`, `${log.join("\n")}\n`);
  }
}
/** A business with a live recipe a person wrote, its signals, and an eval plan with these budgets. */
async function business(venture: string, budgets: { dev_evaluations: number; holdout_checks: number }, live = example): Promise<string> {
  const dir = join(tmp, venture);
  put(dir, "venture.json", JSON.stringify({ id: venture, name: "Lab", parent: null, phase: "discovery", owner: "self", status: "active", layers: { purpose: false, knowledge: { location: "knowledge/" }, operations: false, evidence: false } }));
  put(dir, "knowledge/sources.json", JSON.stringify({ sources: ["a", "b"].map((l) => ({ id: `lib-${l}`, connector: "filesystem", root: `libs/${l}`, writes: "none", carries: "signals" })), records: {} }));
  publish(dir, ROUNDS, "2026-05-01");
  put(dir, `${PATTERN}.recipe.ts`, live);
  const plan = await planRecipe(dir, PATTERN, { by: "founder", made: "2026-06-01T00:00:00Z", budgets });
  if (!plan.ok) throw new Error(plan.errors.join("; "));
  return dir;
}
const req = (dir: string, action: string, input: unknown, who: "agent" | "person") => ({ venture: dir.slice(tmp.length + 1), workspace: tmp, route: ROUTE, action, input, actor: who, actor_id: who === "agent" ? "strategy-researcher" : "founder", via: "cli" });
const write = (dir: string, source: string, base: string, who: "agent" | "person" = "agent") => call(req(dir, "write", { source, base: sha(base) }, who));
const accept = (dir: string, over = false) => call(req(dir, "accept", { over_holdout: over }, "person"));
const logged = (dir: string): Line[] => { const f = join(dir, `${PATTERN}.experiments.jsonl`); return existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Line) : []; };
const spent = (dir: string) => logged(dir).filter((l) => l.verdict === "keep" || l.verdict === "discard").length;
const checked = (dir: string) => new Set(logged(dir).filter((l) => l.kind === "holdout").map((l) => l.candidate)).size;
const liveNow = (dir: string) => sha(readFileSync(join(dir, `${PATTERN}.recipe.ts`), "utf8"));
const NOW = "2026-06-02T00:00:00Z";
process.env.NAIVE_NOW = NOW;

try {
  // Each of these scores worse than the live recipe and is no smaller, so an agent's write of it is a discard: it
  // spends one dev evaluation and leaves the tip where it is, and the next one can start from the same base.
  const worse = ["0.010", "0.011", "0.012", "0.013", "0.014", "0.015"].map(perMonth);
  // One call in a process of its own, optionally with a module that node loads first.
  writeFileSync(join(tmp, "one-call.mjs"), `const { call } = await import(${JSON.stringify(join(src, "router/router.ts"))});\nprocess.stdout.write("\\nANSWER " + JSON.stringify(await call(JSON.parse(process.argv[2]))) + "\\n");\n`);
  const apart = (r: ReturnType<typeof req>, preload?: string, env: Record<string, string> = {}) => new Promise<{ signal: string | null; answer: Answer | null }>((done) => {
    const p = spawn(process.execPath, [...(preload ? [`--import=file://${preload}`] : []), join(tmp, "one-call.mjs"), JSON.stringify(r)], { stdio: ["ignore", "pipe", "inherit"], env: { ...process.env, ...env } });
    let out = "";
    p.stdout.on("data", (d) => { out += String(d); });
    p.on("close", (_, signal) => { const a = /^ANSWER (.*)$/m.exec(out); done({ signal, answer: a ? JSON.parse(a[1]!) as Answer : null }); });
  });
  const writes = (dir: string, sources: readonly string[], base: string) => Promise.all(sources.map((source) => apart(req(dir, "write", { source, base: sha(base) }, "agent"))));
  const overBudget = (a: Answer | null) => a?.ok === false && /has spent its \d+ (dev evaluations|holdout checks)/.test(a.error ?? "");

  const old = new Date(Date.now() - 11 * 60_000), lockOf = (dir: string) => join(dir, `.naive/recipes/${sha(PATTERN).slice(0, 16)}.lock`);
  // 1. One holdout check in the plan. The accept is killed after the candidate went live and before its line is logged.
  const cut = await business("cut", { dev_evaluations: 6, holdout_checks: 1 });
  const leaner = example.replace(" || input.id === null", "");
  await write(cut, leaner, example);
  writeFileSync(join(tmp, "die.mjs"), `import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module";\nconst w = fs.writeFileSync; fs.writeFileSync = (f, ...a) => { w(f, ...a); if (String(f).endsWith("[id]/signals.recipe.ts")) process.kill(process.pid, "SIGKILL"); };\nsyncBuiltinESMExports();\n`);
  const dead = await apart(req(cut, "accept", {}, "person"), join(tmp, "die.mjs"));
  utimesSync(lockOf(cut), old, old);
  const at = (await call(req(cut, "read", null, "person"))).result as Record<string, unknown>;
  expect("a recipe that went live has its holdout check in the log", checked(cut) === 1, { killed: dead.signal, wentLive: liveNow(cut) === sha(leaner), holdoutLines: checked(cut), state: at.state, draft: at.draft });
  await write(cut, tuned.replace(" || input.id === null", ""), leaner);
  const second = await accept(cut);
  expect("BudgetsHold: with one holdout check in the plan, a second candidate is not checked after the first went live", overBudget(second), { result: (second as { result?: string }).result, error: second.error });
  // 2. One dev evaluation in the plan. Two processes meet a dead process's lock; the second is held after it judged it old.
  writeFileSync(join(tmp, "slow.mjs"), `import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module";\nconst rm = fs.rmSync; let held = false; fs.rmSync = (f, ...a) => { if (!held && String(f).endsWith(".lock")) { held = true; const from = Date.now(); while (fs.statSync(f, { throwIfNoEntry: false })?.mtimeMs < from - 60000 && Date.now() - from < 20000); } rm(f, ...a); };\nsyncBuiltinESMExports();\n`);
  const stale = await business("stale", { dev_evaluations: 1, holdout_checks: 1 }, tuned);
  mkdirSync(dirname(lockOf(stale)), { recursive: true }); writeFileSync(lockOf(stale), ""); utimesSync(lockOf(stale), old, old);
  const slow = apart(req(stale, "write", { source: worse[0]!, base: sha(tuned) }, "agent"), join(tmp, "slow.mjs"));
  await new Promise((ok) => setTimeout(ok, 6000));
  const quick = apart(req(stale, "write", { source: worse[1]!, base: sha(tuned) }, "agent"));
  const answers = (await Promise.all([slow, quick])).map((r) => r.answer?.error?.slice(0, 60));
  expect("BudgetsHold: two processes that take over a dead process's lock spend the one evaluation left once", spent(stale) === 1, { spent: spent(stale), answers });

  // 3. A landing killed at each of its writes in turn, then the same call made again. Whatever step died, the second
  //    call leaves one line, one provenance line for the landing, the budget counted once and nothing left over.
  writeFileSync(join(tmp, "die-at.mjs"), `import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module";
let left = Number(process.env.DIE_AT), on = false;
for (const name of ["writeFileSync", "appendFileSync", "renameSync", "rmSync"]) { const real = fs[name]; fs[name] = (...a) => {
  const out = real(...a); if (String(a[0]).includes(".landing.json")) on = true; if (on && --left === 0) process.kill(process.pid, "SIGKILL"); return out; }; }
syncBuiltinESMExports();\n`);
  const seedAccept = await business("sweep-accept", { dev_evaluations: 6, holdout_checks: 1 });
  await write(seedAccept, leaner, example);
  const seedWrite = await business("sweep-write", { dev_evaluations: 1, holdout_checks: 1 });
  const provenance = (dir: string) => readFileSync(join(dir, "provenance.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as { hash: string; route?: string; activity: string; entity: string });
  const inState = (dir: string) => readdirSync(join(dir, ".naive/recipes"));
  const sweep = async (name: string, seed: string, action: "accept" | "write", activity: string, input: unknown, who: "agent" | "person", good: (dir: string) => boolean) => {
    let kills = 0; const wrong: unknown[] = [];
    const one = async (at: number): Promise<boolean> => {
      const dir = join(tmp, `${name}-${at}`);
      cpSync(seed, dir, { recursive: true });
      const before = logged(dir).length;
      const first = await apart(req(dir, action, input, who), join(tmp, "die-at.mjs"), { DIE_AT: String(at) });
      if (first.signal !== "SIGKILL") return false;
      kills++;
      const again = await call(req(dir, action, input, who));
      const lines = logged(dir), landings = provenance(dir).filter((e) => e.route === ROUTE && e.activity === activity && /recipe\.ts/.test(e.entity));
      const last = lines.at(-1) as Line & { provenance?: string };
      // An accept killed after its last write had landed whole, so made again there is nothing left to accept.
      const answered = again.ok || (action === "accept" && /the tip is live already$/.test(again.error ?? ""));
      const ok = answered && lines.length === before + 1 && landings.length === 1 && last.provenance === landings[0]!.hash && !inState(dir).length && good(dir);
      if (!ok) wrong.push({ at, again: again.error ?? again.ok, lines: lines.length - before, landings: landings.length, left: inState(dir) });
      return true;
    };
    for (let at = 1; (await Promise.all([at, at + 1, at + 2, at + 3].map(one))).every(Boolean); at += 4);
    expect(`BudgetsHold: ${name} killed at any of its writes is finished once by the next call`, kills >= 6 && !wrong.length, { kills, wrong });
  };
  const leanerHeld = (dir: string) => readFileSync(join(dir, `_drafts/${PATTERN.replace(/\//g, "__")}.recipe.ts.draft`), "utf8") === leaner;
  await sweep("an accept", seedAccept, "accept", "accept", {}, "person", (dir) => liveNow(dir) === sha(leaner) && checked(dir) === 1 && !existsSync(join(dir, `_drafts/${PATTERN.replace(/\//g, "__")}.recipe.ts.draft`)));
  await sweep("an agent's keep", seedWrite, "write", "draft", { source: leaner, base: sha(example) }, "agent", (dir) => liveNow(dir) === sha(example) && spent(dir) === 1 && leanerHeld(dir));
  await sweep("a person's write", seedWrite, "write", "write", { source: leaner, base: sha(example) }, "person", (dir) => liveNow(dir) === sha(leaner) && spent(dir) === 1);
} finally { rmSync(tmp, { recursive: true, force: true }); }
process.exit(failed ? 1 : 0);
