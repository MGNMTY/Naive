// Tests the strategy function's code steps (each in the folder of the element it serves): the competitor review's code bodies and
// tests, and the tests the other strategy steps to consider carry. Each rule is run over a business in memory
// (MemoryFs), once where it holds and once where it does not, and some once more over the coaching example venture on
// disk. It also holds CODE_STEPS to the functions the file exports.
//
//   node packages/naive/src/functions/strategy/code-steps-test.ts

import { Effect } from "effect";
import { fileURLToPath } from "node:url";
import { MemoryFs, NodeFs } from "../../core/effect/fs.ts";
import type { StepContext } from "../../engine/program/code.ts";
import { CODE_STEPS } from "./code-steps.ts";
import * as f0 from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.2-analyze-and-evaluate-competition/new-signals.ts";
import * as f1 from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/1.1.1.7-identify-social-and-cultural-changes/identify-social-and-cultural-changes.ts";
import * as f2 from "./1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/heard-since-last-run.ts";
import * as f3 from "./1.2-develop-business-strategy/1.2.2-define-and-evaluate-strategic-options-to-achieve-the-mission/1.2.2.7-evaluate-innovation-options/evaluate-innovation-options.ts";
import * as f4 from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.4-develop-innovation-strategy/develop-innovation-strategy.ts";
import * as f5 from "./1.2-develop-business-strategy/1.2.3-set-develop-long-term-enterprise-strategy/1.2.3.6-develop-shared-services-strategy/runs-several-lines.ts";
import * as f6 from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.3-develop-role-activity-diagrams-to-assess-hand-off-activity/handoffs-open.ts";
import * as f7 from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.4-perform-organization-redesign-workshops/someone-besides-the-founders.ts";
import * as f8 from "./1.2-develop-business-strategy/1.2.5-create-organizational-design/1.2.5.5-design-the-relationships-between-organizational-units/more-than-two-functions.ts";
import * as f9 from "./1.2-develop-business-strategy/1.2.7-formulate-business-unit-strategies/1.2.7.1-analyze-business-unit-strategies/more-than-one-line.ts";
import * as f10 from "./1.2-develop-business-strategy/has-ideas.ts";
import * as f11 from "./1.2-develop-business-strategy/what-the-rules-read.ts";
import * as f12 from "./any-closed-with-reason.ts";
import * as f13 from "./check-sources.ts";
import * as f14 from "./name-the-decision.ts";
import * as f15 from "./scorable-bets.ts";
import * as f16 from "./what-the-rules-read.ts";
import * as f17 from "./win-loss.ts";

const own = { ...f0, ...f1, ...f2, ...f3, ...f4, ...f5, ...f6, ...f7, ...f8, ...f9, ...f10, ...f11, ...f12, ...f13, ...f14, ...f15, ...f16, ...f17 };
import { keyOf } from "../../engine/program/code.ts";

const { anyClosedWithReason, checkSources, handoffsOpen, hasIdeas, heardSinceLastRun, linesOf, moreThanOneLine, moreThanTwoFunctions,
  nameTheDecision, nestedVentures, newSignals, runsSeveralLines, scorableBets, someoneBesidesTheFounders, winLoss,
} = own;

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
const on = <A>(files: Record<string, unknown>, e: Effect.Effect<A, unknown, "kernel/Files">): A =>
  Effect.runSync(e.pipe(Effect.provide(MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]))))));
const onDisk = <A>(e: Effect.Effect<A, unknown, "kernel/Files">): A => Effect.runSync(e.pipe(Effect.provide(NodeFs)));
const ctx = (step: string, dir = "/v", workflow = "strategy/x"): StepContext => ({ dir, workflow, run: "r2", step });
const coaching = fileURLToPath(new URL("../../records/examples/coaching/ventures/steadfast", import.meta.url));

const venture = (over: Record<string, unknown> = {}) => ({ "/v/venture.json": { id: "v", name: "V", phase: "beachhead", departments: ["strategy", "products"], ...over } });
const bet = (id: string, over: Record<string, unknown> = {}) => ({ id, kind: "forecast", statement: id, status: "registered", ...over });

// ---- bet-review: score-the-odds.
const nothingToScore = on({ ...venture(), "/v/strategy/bets/one.json": bet("one", { confidence: [{ p: 0.6, at: "2027-01-01", by: "p-1" }] }) }, scorableBets(ctx("score-the-odds")));
expect("there is nothing to score while no bet has resolved", nothingToScore.holds === false && /none of the 1 bets/.test(nothingToScore.why), nothingToScore);
const scorable = on({
  ...venture(),
  "/v/strategy/bets/one.json": bet("one", { confidence: [{ p: 0.6, at: "2027-01-01", by: "p-1" }], resolution: { outcome: "happened", at: "2027-02-01", by: "p-1" } }),
  "/v/strategy/bets/two.json": bet("two", { resolution: { outcome: "did-not-happen", at: "2027-02-01", by: "p-1" } }),
}, scorableBets(ctx("score-the-odds")));
expect("a bet with a prior and a resolution is scorable, and one with no prior is not", scorable.holds && /1 of 2 bets/.test(scorable.why) && /one \(happened\)/.test(scorable.why), scorable);

// ---- lines: 1-2-7 analyze-business-unit-strategies, 1-2-3 develop-shared-services-strategy.
const oneProduct = { ...venture(), "/v/products/main.json": { id: "main", name: "Main" } };
const oneLine = on(oneProduct, moreThanOneLine(ctx("analyze-business-unit-strategies")));
expect("one product is not more than one line", oneLine.holds === false && /runs one line, product main/.test(oneLine.why), oneLine);
const twoProducts = on({ ...oneProduct, "/v/products/second.json": { id: "second", name: "Second" } }, moreThanOneLine(ctx("analyze-business-unit-strategies")));
expect("two product cards are two lines", twoProducts.holds && /2 lines/.test(twoProducts.why), twoProducts);
const nested = on({ ...oneProduct, "/v/studio/print/venture.json": { id: "print", name: "Print" } }, runsSeveralLines(ctx("develop-shared-services-strategy")));
expect("a product and a nested venture are two lines", nested.holds && /nested venture studio\/print/.test(nested.why), nested);
const insideNested = on({ ...oneProduct, "/v/studio/venture.json": { id: "studio" }, "/v/studio/print/venture.json": { id: "print" } }, nestedVentures("/v"));
expect("a venture nested inside a nested venture belongs to that one, not to this", insideNested.join(",") === "studio", insideNested);
const coachingLines = onDisk(linesOf(coaching));
expect("the coaching example runs one line, its coaching product", coachingLines.length === 1 && coachingLines[0] === "product coaching", coachingLines);

// ---- ideas: 1-2-3 develop-innovation-strategy, 1-2-2 evaluate-innovation-options.
const noGraph = on(venture(), hasIdeas(ctx("develop-innovation-strategy")));
expect("the innovation strategy is not needed with no idea graph", noGraph.holds === false && /no idea graph/.test(noGraph.why), noGraph);
const emptyGraph = on({ ...venture(), "/v/ideas/graph.json": { version: 1, venture: "v", nodes: [], edges: [] } }, hasIdeas(ctx("develop-innovation-strategy")));
expect("an idea graph with no idea in it settles the step too", emptyGraph.holds === false && /holds no ideas/.test(emptyGraph.why), emptyGraph);
const withIdeas = on({ ...venture(), "/v/purpose/ideas/graph.json": { version: 1, venture: "v", nodes: [{ id: "i-1", hash: "h", text: "t", depth: 0, builds_on: [], signal: 1, lane: "own" }], edges: [] } }, hasIdeas(ctx("evaluate-innovation-options")));
expect("the step is left to the agent once the graph holds an idea, which reads the routes", withIdeas.holds && /holds 1 ideas/.test(withIdeas.why), withIdeas);

// ---- 1-2-5: organizational design.
const noHandoff = on(venture(), handoffsOpen(ctx("develop-role-activity-diagrams-to-assess-hand-off-activity")));
expect("no open handoff settles the handoff diagram step", noHandoff.holds === false && /no handoff is ready or in progress/.test(noHandoff.why), noHandoff);
const openHandoff = on({ ...venture(), "/v/operations/handoffs/h-1.json": { id: "h-1", status: "in-progress" }, "/v/operations/handoffs/h-2.json": { id: "h-2", status: "done" } }, handoffsOpen(ctx("develop-role-activity-diagrams-to-assess-hand-off-activity")));
expect("an in-progress handoff is open and a done one is not", openHandoff.holds && /h-1 \(in-progress\)/.test(openHandoff.why) && !/h-2/.test(openHandoff.why), openHandoff);
const twoFunctions = on(venture(), moreThanTwoFunctions(ctx("design-the-relationships-between-organizational-units")));
expect("two functions are not more than two", twoFunctions.holds === false && /runs 2 functions/.test(twoFunctions.why), twoFunctions);
const threeFunctions = on(venture({ departments: ["strategy", "products", "finance"] }), moreThanTwoFunctions(ctx("design-the-relationships-between-organizational-units")));
expect("three functions are more than two", threeFunctions.holds && /3 functions/.test(threeFunctions.why), threeFunctions);
const foundersOnly = on({ ...venture(), "/v/people/people.json": { venture: "v", mode: "solo", people: [{ id: "p-1", name: "Founder", role: "founder", founder_file: "people/founders/p-1.json" }] } }, someoneBesidesTheFounders(ctx("perform-organization-redesign-workshops")));
expect("a redesign workshop is not needed while every person is a founder", foundersOnly.holds === false && /every one of them is a founder/.test(foundersOnly.why), foundersOnly);
const alsoStaff = on({
  ...venture(),
  "/v/people/people.json": { venture: "v", mode: "team", people: [{ id: "p-1", name: "Founder", role: "founder" }, { id: "p-2", name: "Coach", role: "coach" }] },
  "/v/people/founders/p-1.json": { id: "p-1", name: "Founder" },
}, someoneBesidesTheFounders(ctx("perform-organization-redesign-workshops")));
expect("a person with no founder record is somebody the change would move", alsoStaff.holds && /p-2 \(coach\)/.test(alsoStaff.why) && !/p-1/.test(alsoStaff.why), alsoStaff);
const coachingPeople = onDisk(someoneBesidesTheFounders(ctx("perform-organization-redesign-workshops", coaching)));
expect("the coaching example has an operator besides its founder, so a redesign would move someone's work", coachingPeople.holds && /p-daniel/.test(coachingPeople.why), coachingPeople);

// ---- 1-1-1: identify-social-and-cultural-changes.
const silent = on(venture(), heardSinceLastRun(ctx("identify-social-and-cultural-changes")));
expect("nothing has been heard with no interview and no competitor signal", silent.holds === false && /holds no interview and no competitor signal/.test(silent.why), silent);
const interviewed = on({ ...venture(), "/v/validation/interviews/i-1.json": { id: "i-1", at: "2027-02-01", person: "p", icp: "icp", consent: {}, transcript: "t", bottlenecks: [] } }, heardSinceLastRun(ctx("identify-social-and-cultural-changes")));
expect("an interview is something heard", interviewed.holds && /1 interview so far: i-1/.test(interviewed.why), interviewed);
const signalled = on({ ...venture(), "/v/competitors/rival/signals.json": { competitor: "rival", last_seen: "2027-02-02", signals: [] } }, heardSinceLastRun(ctx("identify-social-and-cultural-changes")));
expect("a competitor signal is something heard", signalled.holds && /rival \(last seen 2027-02-02\)/.test(signalled.why), signalled);
const stale = on({
  ...venture(),
  "/v/validation/interviews/i-1.json": { id: "i-1", at: "2027-01-01", person: "p", icp: "icp", consent: {}, transcript: "t", bottlenecks: [] },
  "/v/competitors/rival/signals.json": { competitor: "rival", last_seen: "2027-01-02", signals: [] },
  "/v/.naive/workflow-runs.jsonl": `${JSON.stringify({ workflow: "strategy/1-1-1-assess-the-external-environment", run: "r1", at: "2027-02-01T00:00:00Z", outcome: "done" })}\n`,
}, heardSinceLastRun(ctx("identify-social-and-cultural-changes", "/v", "strategy/1-1-1-assess-the-external-environment")));
expect("nothing counts that arrived before the last finished run", stale.holds === false && /since the last finished run on 2027-02-01/.test(stale.why), stale);

// ---- strategy/competitor-review: its code bodies and tests.
const crCtx = (step: string): StepContext => ({ dir: "/v", workflow: "strategy/competitor-review", run: "r2", step });
const today = new Date().toISOString().slice(0, 10);
const nothingOpen = on({}, nameTheDecision(crCtx("name-the-decision")));
expect("name-the-decision holds with no open decision and says so", nothingOpen.ok && /no open decision/.test(nothingOpen.why), nothingOpen);
const uncited = on({ "/v/competitors/acme.json": { id: "acme", name: "Acme", basis: "public-source", sources: [] } }, checkSources(crCtx("check-sources")));
expect("check-sources refuses a competitor on public sources that cites none", !uncited.ok && /acme rests on public sources and cites none/.test(uncited.why), uncited);
const noSignal = on({}, newSignals(crCtx("predict-next-move")));
expect("predict-next-move's test does not hold while no competitor has a signal", !noSignal.holds && /no competitor has a signal/.test(noSignal.why), noSignal);
const decision = (id: string, record: string, status = "open") => ({ id, question: `About ${record}?`, status, decides: { record }, due: "2026-12-31T00:00:00Z" });
const named = on({ "/v/decisions/a.decision.json": decision("a", "competitor"), "/v/decisions/b.decision.json": decision("b", "pricing-page"), "/v/decisions/c.decision.json": decision("c", "bet", "decided") }, nameTheDecision(crCtx("name-the-decision")));
expect("name-the-decision names only the open decisions a competitor bears on, with each one's due date", named.ok && /serves 1 open decision: a \(due 2026-12-31\)/.test(named.why), named);
const future = on({ "/v/competitors/acme.json": { id: "acme", name: "Acme", basis: "public-source", sources: [{ url: "https://acme.example", read: "2999-01-01" }] } }, checkSources(crCtx("check-sources")));
expect("check-sources refuses a source dated after today", !future.ok && /read on 2999-01-01, after today/.test(future.why), future);
const fine = on({ "/v/competitors/acme.json": { id: "acme", name: "Acme", basis: "public-source", sources: [{ url: "https://acme.example", read: today }] }, "/v/competitors/diy.json": { id: "diy", name: "Doing it by hand", kind: "alternative", basis: "interview" } }, checkSources(crCtx("check-sources")));
expect("check-sources passes dated public sources and an alternative from an interview", fine.ok && /all 2 competitor records/.test(fine.why), fine);
const runs = [{ workflow: "strategy/competitor-review", run: "r1", outcome: "done", at: "2026-11-15T00:00:00Z" }].map((r) => JSON.stringify(r)).join("\n");
const sig = (last: string) => ({ "/v/.naive/workflow-runs.jsonl": runs, "/v/competitors/acme/signals.json": { last_seen: last } });
const seen = on(sig("2026-11-20"), newSignals(crCtx("predict-next-move")));
const staleSignal = on(sig("2026-11-10"), newSignals(crCtx("predict-next-move")));
expect("predict-next-move's test holds for a signal seen since the last finished review and not for an older one",
  seen.holds && /since 2026-11-15: acme/.test(seen.why) && !staleSignal.holds && /since the last finished review on 2026-11-15/.test(staleSignal.why), [seen, staleSignal]);
const opp = (id: string, stage: string, competitor: string, category: string) => ({ id, pipeline_stage: stage, outcome: { competitor, category } });
const sales = { "/v/sales/opportunities/a.json": opp("a", "lost", "big-app", "price"), "/v/sales/opportunities/b.json": opp("b", "won", "big-app", "fit"), "/v/sales/opportunities/c.json": { id: "c", pipeline_stage: "lead" } };
const wl = on(sales, winLoss(crCtx("win-loss")));
expect("win-loss counts won and lost sales by competitor and by reason, leaving out an open one",
  on(sales, anyClosedWithReason(crCtx("win-loss"))).holds && /1 won and 1 lost with a reason; by competitor: big-app 2; by reason: price 1, fit 1/.test(wl.why), wl);
expect("win-loss's test does not hold with no closed sale", !on({}, anyClosedWithReason(crCtx("win-loss"))).holds);


// ---- CODE_STEPS runs functions this file exports, each from a strategy step, and names no step and kind twice.
const exported = new Set<unknown>(Object.values(own).filter((v) => typeof v === "function"));
const keys = CODE_STEPS.map(keyOf);
expect("CODE_STEPS runs only functions strategy.ts exports, each from a strategy step, with no step and kind named twice",
  CODE_STEPS.length > 0 && CODE_STEPS.every((c) => exported.has(c.run) && c.from.startsWith("strategy/")) && new Set(keys).size === keys.length, keys);

console.log(failed ? `${failed} failing` : "all passing");
if (failed) process.exit(1);
