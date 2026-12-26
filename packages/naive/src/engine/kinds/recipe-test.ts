// Tests the recipe kind (EE-300, recipe.ts) against the rules its TLA+ model checks
// (docs/master/B15-programs/models/recipe/Recipe.tla): the table breaks none of the machine's rules, only a person makes a recipe
// live, an agent's keep is held for a person, an agent never accepts, a failed holdout goes live only over it, the
// monitor changes neither the live recipe nor the tip and files one question per live recipe, and the experiment log
// folds to the state the route reads. Then the same rules on the real recipe route, signal pull and experiment log in a
// temporary business: what a pull renders while a candidate is held, and the eval plan's two budgets at their edge, with
// several processes writing at once.
//
//   node packages/naive/src/engine/kinds/recipe-test.ts

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { signalId } from "../../core/signal-id.ts";
import { planRecipe } from "../recipes/eval-set.ts";
import type { Actor, EventOf, Instant, NodeState, StepCtx } from "../../../../statechart/src/machine.ts";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import { step } from "../../../../statechart/src/machine.ts";
import type { RecipeData, RecipeEvents, RecipeState } from "./recipe.ts";
import { askRecipe, mayAct, recipe, RECIPE_STATES, recipeEvents, recipeStateOf, REGISTERED } from "./recipe.ts";

const at = "2026-01-01T00:00:00Z" as Instant;
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };

const PERSON: Actor = { kind: "person", id: "p", verified: true };
const AGENT: Actor = { kind: "agent", id: "strategy-researcher", session: null };
const EVALUATOR: Actor = { kind: "system", id: "naive:evaluator" };
const MONITOR: Actor = { kind: "system", id: "naive:monitor" };
const ACTORS = [PERSON, AGENT, EVALUATOR, MONITOR];
const ctx = (actor: Actor): StepCtx => ({ actor, at, depends: () => [], override: null, party: () => false, admitted: false });
const state = (s: RecipeState, data: Partial<RecipeData> = {}): NodeState<RecipeState, RecipeData> => ({ s, data: { ...recipe.initial.data, ...data }, causes: [] });
const fire = (st: NodeState<RecipeState, RecipeData>, event: EventOf<RecipeEvents>, actor: Actor) => step(recipe, st, event, ctx(actor));

const described = REGISTERED[0]!;
const problems = kindProblems(new Map([[described.id, described]]));
expect("the kind's table breaks none of the machine's rules", problems.length === 0, problems);
expect("every state reads as a stage: none absent, held proposed, live and rollback-proposed open, and none absorbs",
  described.stageOf("none") === "absent" && described.stageOf("held") === "proposed" && described.stageOf("live") === "open"
  && described.stageOf("rollback-proposed") === "open" && RECIPE_STATES.every((s) => recipe.states[s].absorbing !== true));

// Every state the route can be in, each with the data that state carries.
const STATES: readonly NodeState<RecipeState, RecipeData>[] = [
  state("none"),
  state("held", { held: "b" }),
  state("held", { live: "a", held: "b" }),
  state("held", { live: "a", held: "b", rollback: "r1" }),
  state("live", { live: "a" }),
  state("rollback-proposed", { live: "a", rollback: "r1" }),
];
const EVENTS: readonly EventOf<RecipeEvents>[] = [
  { kind: "keep", payload: { candidate: "c" } },
  { kind: "keep", payload: { candidate: "a" } },
  { kind: "keep", payload: { candidate: "b" } },
  { kind: "own-write", payload: { candidate: "c" } },
  { kind: "own-write", payload: { candidate: "a" } },
  { kind: "accept", payload: { candidate: "b", result: "pass", over: false } },
  { kind: "accept", payload: { candidate: "b", result: "fail", over: false } },
  { kind: "accept", payload: { candidate: "b", result: "fail", over: true } },
  { kind: "propose-rollback", payload: { decision: "r2" } },
  { kind: "decide-rollback", payload: { decision: "r1" } },
];
const everything = STATES.flatMap((st) => EVENTS.flatMap((e) => ACTORS.map((a) => ({ st, e, a, out: fire(st, e, a) }))));

// OnlyAPersonMakesLive: a move that changes the live recipe was fired by a person.
const madeLive = everything.filter(({ st, out }) => out.moved && out.to.data.live !== st.data.live);
expect("only a person makes a recipe live, by their own write or their accept", madeLive.length > 0 && madeLive.every(({ a }) => a.kind === "person"),
  madeLive.filter(({ a }) => a.kind !== "person").map(({ st, e, a }) => [st.s, e.kind, a.kind]));
// HeldIsNotLive and the status order: a held state always holds a tip that is not live; no other state holds one.
const reached = everything.filter(({ out }) => out.moved).map(({ out }) => out.to);
expect("a held recipe holds a tip that is not the live recipe, and no other state holds a tip",
  reached.every((t) => (t.s === "held") === (t.data.held !== null) && (t.data.held === null || t.data.held !== t.data.live)), reached.filter((t) => (t.s === "held") !== (t.data.held !== null)));
expect("rollback-proposed always names an open question on a live recipe", reached.filter((t) => t.s === "rollback-proposed").every((t) => t.data.rollback !== null && t.data.live !== null));
// MonitorNeverChangesLive.
const proposals = everything.filter(({ e, out }) => e.kind === "propose-rollback" && out.moved);
expect("the monitor's question changes neither the live recipe nor the held tip", proposals.length > 0 && proposals.every(({ st, out }) => out.to.data.live === st.data.live && out.to.data.held === st.data.held));
// OneOpenRollbackPerLive.
expect("a second rollback question on a live recipe that has one open has no row", fire(state("rollback-proposed", { live: "a", rollback: "r1" }), { kind: "propose-rollback", payload: { decision: "r2" } }, MONITOR).refused?.rule === "no-row");
expect("nor while a tip is held over a live recipe that has one open", (() => { const o = fire(state("held", { live: "a", held: "b", rollback: "r1" }), { kind: "propose-rollback", payload: { decision: "r2" } }, MONITOR); return o.refused?.rule === "guard" && /open already: r1/.test(o.refused.why); })());
expect("and none with no live recipe to roll back", fire(state("held", { held: "b" }), { kind: "propose-rollback", payload: { decision: "r2" } }, MONITOR).refused?.rule === "guard"
  && fire(state("none"), { kind: "propose-rollback", payload: { decision: "r2" } }, MONITOR).refused?.rule === "no-row");

// Authority.
const live = state("live", { live: "a" });
const held = state("held", { live: "a", held: "b" });
expect("an agent's own write is held for a person, never landed", (() => { const o = fire(live, { kind: "own-write", payload: { candidate: "c" } }, AGENT); return o.held && !o.moved && o.to.s === "live"; })());
expect("an agent claiming the evaluator's keep is refused as the wrong party", fire(live, { kind: "keep", payload: { candidate: "c" } }, AGENT).refused?.refuse_rule === "wrong-party");
expect("the evaluator's keep holds the agent's candidate for a person", (() => { const o = fire(live, { kind: "keep", payload: { candidate: "c" } }, EVALUATOR); return o.to.s === "held" && o.to.data.held === "c" && o.to.data.live === "a"; })());
expect("an agent's accept is refused as one that only a person originates", fire(held, { kind: "accept", payload: { candidate: "b", result: "pass", over: false } }, AGENT).refused?.refuse_rule === "person-originates");
expect("mayAct reads the authority column before any guard: a person accepts, an agent does not", mayAct("accept", "person") && !mayAct("accept", "agent") && !mayAct("keep", "person"));
expect("an agent claiming the monitor's question is refused as the wrong party", fire(live, { kind: "propose-rollback", payload: { decision: "r1" } }, AGENT).refused?.refuse_rule === "wrong-party");

// FailedHoldoutNeedsOverride.
expect("a person accepts the held tip once its holdout passed", (() => { const o = fire(held, { kind: "accept", payload: { candidate: "b", result: "pass", over: false } }, PERSON); return o.to.s === "live" && o.to.data.live === "b" && o.to.data.previous === "a" && o.to.data.held === null; })());
expect("a failed holdout with no override leaves the tip held and says how to accept over it", (() => { const o = fire(held, { kind: "accept", payload: { candidate: "b", result: "fail", over: false } }, PERSON); return o.to.s === "held" && o.refused?.rule === "guard" && /--over-holdout/.test(o.refused.why); })());
expect("a person accepts over a failed holdout", fire(held, { kind: "accept", payload: { candidate: "b", result: "fail", over: true } }, PERSON).to.s === "live");
expect("an accept of anything but the held tip is refused", fire(held, { kind: "accept", payload: { candidate: "c", result: "pass", over: false } }, PERSON).refused?.rule === "guard");
expect("with no held tip there is nothing to accept", fire(live, { kind: "accept", payload: { candidate: "a", result: "pass", over: false } }, PERSON).refused?.rule === "no-row");

// Writes against the tip.
expect("a person's own write lands live and clears the held tip", (() => { const o = fire(held, { kind: "own-write", payload: { candidate: "c" } }, PERSON); return o.to.s === "live" && o.to.data.live === "c" && o.to.data.held === null; })());
expect("a person writing the live recipe back over a held tip keeps its open question", fire(state("held", { live: "a", held: "b", rollback: "r1" }), { kind: "own-write", payload: { candidate: "a" } }, PERSON).to.s === "rollback-proposed");
expect("a write of the live recipe with no tip held is refused: it is the tip", fire(live, { kind: "own-write", payload: { candidate: "a" } }, PERSON).refused?.rule === "guard");
expect("a person's write over an open question settles it by going live", (() => { const o = fire(state("rollback-proposed", { live: "a", rollback: "r1" }), { kind: "own-write", payload: { candidate: "p" } }, PERSON); return o.to.s === "live" && o.to.data.rollback === null && o.to.data.previous === "a"; })());
expect("a keep of the live recipe while a tip is held makes the live recipe the tip again", fire(held, { kind: "keep", payload: { candidate: "a" } }, EVALUATOR).to.s === "live");
expect("only a person answers a rollback question: an agent is held", fire(state("rollback-proposed", { live: "a", rollback: "r1" }), { kind: "decide-rollback", payload: { decision: "r1" } }, AGENT).held
  && fire(state("rollback-proposed", { live: "a", rollback: "r1" }), { kind: "decide-rollback", payload: { decision: "r1" } }, PERSON).to.s === "live");

// askRecipe is the route's question.
expect("askRecipe answers the route: an agent's own write is held, a person's lands", askRecipe(live, "own-write", { candidate: "c" }, "agent", at).held && askRecipe(live, "own-write", { candidate: "c" }, "person", at).moved);
expect("askRecipe gives the monitor's refusal with its rule", askRecipe(state("rollback-proposed", { live: "a", rollback: "r1" }), "propose-rollback", { decision: "r2" }, "monitor", at).refused?.rule === "no-row");

// The fold from the experiment log.
expect("a log line becomes the event it says: a person's discard is their own write, an agent's discard is nothing",
  recipeEvents({ before: "a", lines: [{ kind: "experiment", candidate: "b", verdict: "discard", person: true }, { kind: "experiment", candidate: "c", verdict: "discard", person: false }, { kind: "experiment", candidate: "d", verdict: "fail", person: true }] })
    .map((f) => `${f.event.kind}:${f.actor.kind}`).join() === "own-write:person,own-write:person");
const s1 = recipeStateOf({ before: "a", lines: [{ kind: "experiment", candidate: "b", verdict: "keep", person: false }], open: [], at });
expect("an agent's keep over a live recipe folds to held", s1.state.s === "held" && s1.state.data.held === "b" && s1.state.data.live === "a" && s1.refused.length === 0, s1);
const s2 = recipeStateOf({ before: "a", lines: [
  { kind: "experiment", candidate: "b", verdict: "keep", person: false },
  { kind: "holdout", candidate: "b", result: "fail", over: false, person: true },
], open: [], at });
expect("a failed holdout with no override folds to held", s2.state.s === "held" && s2.state.data.held === "b", s2);
const s3 = recipeStateOf({ before: "a", lines: [
  { kind: "experiment", candidate: "b", verdict: "keep", person: false },
  { kind: "holdout", candidate: "b", result: "fail", over: true, person: true },
], open: [{ decision: "r1", live: "b" }], at });
expect("an accept over a failed holdout, then an open question on the new live recipe, folds to rollback-proposed", s3.state.s === "rollback-proposed" && s3.state.data.live === "b" && s3.state.data.rollback === "r1", s3);
const s4 = recipeStateOf({ before: "a", lines: [], open: [{ decision: "r1", live: "a" }, { decision: "r2", live: "a" }], at });
expect("a second open question on one live recipe is reported refused, never counted", s4.state.data.rollback === "r1" && s4.refused.length === 1 && s4.refused[0]!.event === "propose-rollback", s4);
const s5 = recipeStateOf({ before: null, lines: [], open: [{ decision: "r1", live: "a" }], at });
expect("a question naming a recipe that is not live is not read", s5.state.s === "none" && s5.refused.length === 0, s5);

// The real route. The engine never imports the router, so both are reached by path, as workflow-wait-test.ts does.
type Answer = { ok: boolean; error?: string; result?: Record<string, unknown> | string; retried?: boolean };
type Line = { kind: string; candidate: string; verdict?: string; result?: string; over_holdout?: boolean };
const src = fileURLToPath(new URL("../../", import.meta.url));
const { call } = (await import(join(src, "router/router.ts"))) as { call: (req: Record<string, unknown>) => Promise<Answer> };
const { pull } = (await import(join(src, "router/orchestration/signals.ts"))) as { pull: (dir: string, o: { now: string }) => Promise<{ ok: boolean; written: string[] }> };
for (const k of Object.keys(process.env)) if (/^(MENTURA|NAIVE)_/.test(k)) delete process.env[k];
const PATTERN = "competitors/[id]/signals", ROUTE = `recipes/${PATTERN}`, DAY = 86_400_000;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const tmp = mkdtempSync(join(tmpdir(), "recipe-kind-"));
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
  const dir = await business("render", { dev_evaluations: 4, holdout_checks: 2 });
  // Each pull hears one new competitor with the same round as the last, so two records differ only by the recipe that
  // rendered them. The receptions beside a record name that recipe.
  let day = 0;
  const pulled = async (competitor: string) => {
    publish(dir, { [competitor]: [["seed", "2025-09-01"]] }, `2026-05-0${++day + 1}`);
    const p = await pull(dir, { now: NOW }), at = join(dir, `competitors/${competitor}/signals`);
    return { written: p.written.includes(`competitors/${competitor}/signals.json`), recipe: (JSON.parse(readFileSync(`${at}.reception.json`, "utf8")) as { recipe: string }).recipe,
      chance: (JSON.parse(readFileSync(`${at}.json`, "utf8")) as { p_raise_90d: number }).p_raise_90d };
  };
  const before = await pulled("one");
  expect("before anything is held, a pull renders through the live recipe", before.written && before.recipe === sha(example) && before.chance > 0, before);
  // The gate passes recipes for agents here, so nothing but the recipe kind holds the agent's keep.
  put(dir, "naive.config.json", JSON.stringify({ gate: { packages: { evidence: false } } }));
  const kept = await write(dir, tuned, example);
  expect("the agent's better recipe is kept and held for a person", kept.ok && (kept.result as { draft?: boolean }).draft === true, kept);
  const under = await pulled("two");
  expect("HeldTipNeverRenders: a pull while the agent's candidate is held renders through the live recipe", JSON.stringify(under) === JSON.stringify(before), { before, under });
  process.env.MENTURA_MODEL = "a-model";
  const masked = await write(dir, tuned.replace(" || input.id === null", ""), tuned, "person");
  delete process.env.MENTURA_MODEL;
  const under2 = await pulled("three");
  expect("HeldTipNeverRenders: nor through one that an agent wrote under a person's name", masked.ok && (masked.result as { draft?: boolean }).draft === true && JSON.stringify(under2) === JSON.stringify(before), { masked, under2 });
  const tip = (masked.result as { tip: string }).tip;
  const yes = await accept(dir, true);
  const after = await pulled("four");
  expect("once a person accepts the held candidate, the next pull renders through it", yes.ok && after.recipe === tip && after.chance > before.chance, { yes, after });

  // The eval plan's two budgets.
  // Each of these scores worse than the live recipe and is no smaller, so an agent's write of it is a discard: it
  // spends one dev evaluation and leaves the tip where it is, and the next one can start from the same base.
  const worse = ["0.010", "0.011", "0.012", "0.013", "0.014", "0.015"].map(perMonth);
  // One call in a process of its own, optionally with a module that node loads first.
  writeFileSync(join(tmp, "one-call.mjs"), `const { call } = await import(${JSON.stringify(join(src, "router/router.ts"))});\nprocess.stdout.write("\\nANSWER " + JSON.stringify(await call(JSON.parse(process.argv[2]))) + "\\n");\n`);
  const apart = (r: ReturnType<typeof req>, preload?: string) => new Promise<{ signal: string | null; answer: Answer | null }>((done) => {
    const p = spawn(process.execPath, [...(preload ? [`--import=file://${preload}`] : []), join(tmp, "one-call.mjs"), JSON.stringify(r)], { stdio: ["ignore", "pipe", "inherit"] });
    let out = "";
    p.stdout.on("data", (d) => { out += String(d); });
    p.on("close", (_, signal) => { const a = /^ANSWER (.*)$/m.exec(out); done({ signal, answer: a ? JSON.parse(a[1]!) as Answer : null }); });
  });
  const writes = (dir: string, sources: readonly string[], base: string) => Promise.all(sources.map((source) => apart(req(dir, "write", { source, base: sha(base) }, "agent"))));
  const overBudget = (a: Answer | null) => a?.ok === false && /has spent its \d+ (dev evaluations|holdout checks)/.test(a.error ?? "");

  const dev = await business("dev", { dev_evaluations: 2, holdout_checks: 1 }, tuned);
  const first = await write(dev, worse[0]!, tuned);
  expect("the budgets: a write within the dev budget is scored, and spends one of its two evaluations", /^discarded/.test(first.error ?? "") && spent(dev) === 1, first);
  const same = await write(dev, worse[0]!, tuned);
  const broken = await write(dev, tuned.replace("  const receptions: Reception[] = [];", "  if (input.signals.length > 3) throw new Error(\"too many\");\n  const receptions: Reception[] = [];"), tuned);
  expect("the same write again, and a recipe that fails to run, spend nothing", same.retried === true && /^failed/.test(broken.error ?? "") && spent(dev) === 1, { same, broken });
  const raced = await writes(dev, worse.slice(1, 5), tuned);
  expect("the budgets: of four processes that write at once with one evaluation left, one is scored and three are refused", spent(dev) === 2 && raced.filter((r) => overBudget(r.answer)).length === 3, { spent: spent(dev), raced: raced.map((r) => r.answer?.error) });
  const lines = logged(dev).length;
  const late = [await write(dev, worse[5]!, tuned), await write(dev, worse[5]!, tuned, "person")];
  expect("the budgets: with the dev budget spent, an agent's write and a person's are both refused, and nothing is logged or written live", late.every(overBudget) && logged(dev).length === lines && liveNow(dev) === sha(tuned), late);

  // A process that died in its write left its lock. Ten minutes on the next write takes it over, and counts what the log
  // already holds.
  const lock = join(dev, `.naive/recipes/${sha(PATTERN).slice(0, 16)}.lock`), old = new Date(Date.now() - 11 * 60_000);
  writeFileSync(lock, "");
  utimesSync(lock, old, old);
  const afterDeath = await write(dev, worse[5]!, tuned);
  expect("the budgets: a write that takes over the lock of a process that died is refused too, for the budget is still spent", overBudget(afterDeath) && spent(dev) === 2 && !existsSync(lock), afterDeath);

  // The overfit recipe is better before the holdout window and forecasts 0.99 inside it, so its holdout check fails.
  const hold = await business("holdout", { dev_evaluations: 6, holdout_checks: 1 });
  const planned = JSON.parse(readFileSync(join(hold, `${PATTERN}.plan.json`), "utf8")) as { windows: { holdout: string[] } };
  const overfit = (after: string) => example.replace("k.raise_base + k.raise_per_month * months", `(input.asOf < ${Date.parse(planned.windows.holdout[0]!)} ? k.raise_base + 0.06 * months : ${after})`);
  const o1 = await write(hold, overfit("0.99"), example);
  const both = await Promise.all([apart(req(hold, "accept", {}, "person")), apart(req(hold, "accept", {}, "person"))]);
  expect("the budgets: two accepts of one held candidate at once spend one holdout check, and both read its fail", o1.ok && both.every((r) => (r.answer as { result?: unknown } | null)?.result === "fail") && logged(hold).filter((l) => l.kind === "holdout").length === 1, both.map((r) => r.answer));
  const smaller = overfit("0.99").replace(" || input.id === null", "");
  const o2 = await write(hold, smaller, overfit("0.99"));
  const past = [await accept(hold), await accept(hold, true)];
  expect("the budgets: with the holdout budget spent, a second candidate is not checked, with or without an override", o2.ok && past.every(overBudget) && checked(hold) === 1 && liveNow(hold) === sha(example), { o2: o2.error, past });
} finally { rmSync(tmp, { recursive: true, force: true }); }

if (failed) { console.error(`${failed} failed`); process.exit(1); }
console.log("recipe kind: all pass");
