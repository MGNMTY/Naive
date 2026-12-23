// The hand-written code steps of strategy's old workflows, kept for the element programs (plan row B4). No element
// calls them yet. Each was a body or a test of a step in a workflow module that plan row D2 deleted, and
// CODE_STEPS at the end names the element and the old step each one served (strategy-test.ts tests them).
//
// Everything here is an Effect over VentureFs and writes nothing (EE-125).

import { Effect } from "effect";
import { VentureFs, readJson } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { now } from "../../platform/clock.ts";
import { departmentsOf, lastFinished, nonFounders, peopleOf, readRecord, recordsUnder } from "../workflow-facts.ts";
import type { StepContext } from "../program/code.ts";
import type { Bet, Competitor, DecisionRecord, Handoff, IdeaGraph, Opportunity, ValidationInterview } from "../../records/types/records.d.ts";
import type { CodeStep } from "../program/code.ts";

// The facts more than one strategy workflow turns on: how many lines the venture runs, and whether it has an idea
// graph. Each is read in one place so two workflows cannot disagree about the same fact.

/** Folders the scan for nested ventures never walks: the store's own, version control and installed packages. */
const SKIP = new Set([".naive", ".git", "node_modules", "_eval", "_private", "dist"]);

/**
 * Every nested venture under this one, by its path from it. A folder holding a `venture.json` is a venture, and the
 * scan does not walk into one, so a venture nested inside a nested venture belongs to that one and not to this.
 */
export const nestedVentures = Effect.fnUntraced(function* (dir: string) {
  const fs = yield* VentureFs;
  const out: string[] = [];
  const todo: { at: string; rel: string }[] = (yield* fs.exists(dir)) ? [{ at: dir, rel: "" }] : [];
  while (todo.length) {
    const { at, rel } = todo.shift()!;
    for (const name of (yield* fs.list(at)).toSorted()) {
      if (SKIP.has(name) || name.startsWith(".")) continue;
      const child = `${at}/${name}`;
      if (!(yield* fs.isDirectory(child))) continue;
      const here = rel ? `${rel}/${name}` : name;
      if (yield* fs.exists(`${child}/venture.json`)) out.push(here);
      else todo.push({ at: child, rel: here });
    }
  }
  return out;
});

/** Every line the venture runs: one entry per product card and one per nested venture. */
export const linesOf = Effect.fnUntraced(function* (dir: string) {
  const products = (yield* recordsUnder<{ id: string }>(dir, "products")).map(({ record, name }) => `product ${record.id || name.replace(/\.json$/, "")}`);
  const nested = (yield* nestedVentures(dir)).map((p) => `nested venture ${p}`);
  return [...products, ...nested];
});

/** The venture's idea graph, from either place the route serves it, or null when it has none. */
export const ideaGraphOf = Effect.fnUntraced(function* (dir: string) {
  const fs = yield* VentureFs;
  for (const path of ["ideas/graph.json", "purpose/ideas/graph.json"]) {
    if (yield* fs.exists(ventureFile(dir, path))) return yield* readRecord<IdeaGraph>(dir, path);
  }
  return null;
});

// strategy/1-1-1-assess-the-external-environment. Whether anything new has been heard since the last run is a rule
// over the interviews and the competitor signals. Whether what was heard names a change in how the customer works or
// buys is not a rule, so the test only settles the step when nothing at all has arrived since the last run;
// otherwise the agent reads what did.

/** Something has been heard from the market since the last finished run: an interview, or a competitor signal. */
export const heardSinceLastRun = Effect.fn("heardSinceLastRun")(function* (ctx: StepContext) {
  const since = (yield* lastFinished(ctx))?.slice(0, 10) ?? null;
  const interviews = (yield* recordsUnder<ValidationInterview>(ctx.dir, "validation/interviews"))
    .map(({ record }) => record)
    .filter((i) => since === null || (typeof i.at === "string" && i.at.slice(0, 10) > since));
  if (interviews.length) return { holds: true, why: `${interviews.length} interview${interviews.length === 1 ? "" : "s"} ${since ? `since the last finished run on ${since}` : "so far"}: ${interviews.map((i) => i.id).join(", ")}` };
  const fs = yield* VentureFs;
  const root = ventureFile(ctx.dir, "competitors");
  const seen: string[] = [];
  if (yield* fs.exists(root)) {
    for (const name of (yield* fs.list(root)).toSorted()) {
      const file = `${root}/${name}/signals.json`;
      if (!(yield* fs.exists(file))) continue;
      const s = yield* readJson(file).pipe(Effect.orElseSucceed((): unknown => null));
      const last = s !== null && typeof s === "object" && "last_seen" in s && typeof s.last_seen === "string" ? s.last_seen : null;
      if (last && (since === null || last > since)) seen.push(`${name} (last seen ${last})`);
    }
  }
  if (seen.length) return { holds: true, why: `competitor signals ${since ? `since the last finished run on ${since}` : "so far"}: ${seen.join(", ")}` };
  return { holds: false, why: since ? `no interview and no competitor signal has arrived since the last finished run on ${since}` : "the venture holds no interview and no competitor signal" };
});

// strategy/1-2-2-define-and-evaluate-strategic-options-to-achieve and strategy/1-2-3-set-develop-long-term-enterprise-strategy
// held the same idea graph test word for word, so it is kept once here and serves both.

/**
 * The venture has an idea graph with ideas in it. Whether an idea has been routed is worked out by
 * `purpose/ideas/routes` and is held in no record, so the test only settles the step for a venture whose graph is
 * missing or empty; a venture with ideas is left to the agent, which reads the routes.
 */
export const hasIdeas = Effect.fn("hasIdeas")(function* (ctx: StepContext) {
  const graph = yield* ideaGraphOf(ctx.dir);
  const nodes = graph?.nodes ?? [];
  if (nodes.length) return { holds: true, why: `the idea graph holds ${nodes.length} ideas, and which of them are routed is read with naive purpose/ideas/routes` };
  return { holds: false, why: graph ? "the idea graph holds no ideas" : "the venture has no idea graph" };
});

// strategy/1-2-3-set-develop-long-term-enterprise-strategy. How many lines the venture runs is a rule over its records.

/** The venture runs more than one product or nested venture, so shared services have something to share. */
export const runsSeveralLines = Effect.fn("runsSeveralLines")(function* (ctx: StepContext) {
  const lines = yield* linesOf(ctx.dir);
  if (lines.length > 1) return { holds: true, why: `the venture runs ${lines.length} lines: ${lines.join(", ")}` };
  return { holds: false, why: `the venture runs ${lines.length} line${lines.length === 1 ? "" : "s"}, so nothing is shared between lines yet` };
});

// strategy/1-2-5-create-organizational-design. How many functions the venture runs, whether anybody but the founders
// works in it, and whether a handoff is still open are rules over its records. A handoff carries no due date
// (handoff.schema.json), so the handoff test settles its step only when no handoff is open at all.

/** A handoff is still open: ready and unclaimed, or in progress. Whether it is late is in no record. */
export const handoffsOpen = Effect.fn("handoffsOpen")(function* (ctx: StepContext) {
  const open = (yield* recordsUnder<Handoff>(ctx.dir, "operations/handoffs"))
    .map(({ record }) => record)
    .filter((h) => h.status === "ready" || h.status === "in-progress");
  if (open.length) return { holds: true, why: `${open.length} handoff${open.length === 1 ? " is" : "s are"} still open: ${open.map((h) => `${h.id} (${h.status})`).join(", ")}` };
  return { holds: false, why: "no handoff is ready or in progress, so none has sat anywhere" };
});

/** The venture runs more than two functions, so there are relationships between units to design. */
export const moreThanTwoFunctions = Effect.fn("moreThanTwoFunctions")(function* (ctx: StepContext) {
  const departments = yield* departmentsOf(ctx.dir);
  if (departments.length > 2) return { holds: true, why: `the venture runs ${departments.length} functions: ${departments.join(", ")}` };
  return { holds: false, why: `the venture runs ${departments.length} function${departments.length === 1 ? "" : "s"}, so fewer than three have anyone working in them` };
});

/** Somebody besides the founders works in the venture, so a change of design would move their work. */
export const someoneBesidesTheFounders = Effect.fn("someoneBesidesTheFounders")(function* (ctx: StepContext) {
  const people = yield* peopleOf(ctx.dir);
  const others = yield* nonFounders(ctx.dir);
  if (others.length) return { holds: true, why: `${others.length} person${others.length === 1 ? "" : "s"} besides the founders: ${others.map((p) => `${p.id} (${p.role})`).join(", ")}` };
  return { holds: false, why: `the venture records ${people.length} ${people.length === 1 ? "person" : "people"} and every one of them is a founder` };
});

// strategy/1-2-7-formulate-business-unit-strategies. How many lines the venture runs is a rule over the product
// cards and the ventures nested under it.

/** The venture runs more than one line: more than one product card, or a product and a nested venture. */
export const moreThanOneLine = Effect.fn("moreThanOneLine")(function* (ctx: StepContext) {
  const lines = yield* linesOf(ctx.dir);
  if (lines.length > 1) return { holds: true, why: `the venture runs ${lines.length} lines: ${lines.join(", ")}` };
  return { holds: false, why: lines.length ? `the venture runs one line, ${lines[0]}, so there is nothing to compare it with` : "the venture runs no product and holds no nested venture" };
});

// strategy/bet-review. Whether there is anything to score is a rule, because a bet carries its prior and its
// resolution as fields.

/** A bet carries both a prior and a resolution, so a Brier score can be worked out. */
export const scorableBets = Effect.fn("scorableBets")(function* (ctx: StepContext) {
  const bets = (yield* recordsUnder<Bet>(ctx.dir, "strategy/bets")).map(({ record }) => record);
  const scorable = bets.filter((b) => (b.confidence?.length ?? 0) > 0 && b.resolution);
  if (scorable.length) return { holds: true, why: `${scorable.length} of ${bets.length} bets carry both a prior and a resolution: ${scorable.map((b) => `${b.id} (${b.resolution?.outcome})`).join(", ")}` };
  return { holds: false, why: `none of the ${bets.length} bets carries both a prior and a resolution, so there is nothing to score` };
});

// strategy/competitor-review. Naming the open decisions the review serves is a query; checking that every
// competitor claim on public sources cites a dated source is a rule; whether a prediction is worth making turns on a
// date comparison (a signal seen since the last finished review); counting won and lost sales is arithmetic.

/** The record types an open decision may settle for this review to serve it. */
const BEARS_ON = new Set(["competitor", "competitor-signals", "product", "icp", "problem", "bet", "value-proposition"]);

/** The open decisions the review serves: those whose record is one a competitor bears on. */
export const nameTheDecision = Effect.fn("nameTheDecision")(function* (ctx: StepContext) {
  const open = (yield* recordsUnder<DecisionRecord>(ctx.dir, "decisions", ".decision.json"))
    .map((d) => d.record)
    .filter((d) => d.status === "open" && BEARS_ON.has(d.decides?.record ?? ""));
  if (!open.length) return { ok: true, why: "no open decision settles a competitor, product, customer profile, problem, bet or value proposition, so this review only brings the competitor records up to date" };
  const named = open.map((d) => `${d.id}${d.due ? ` (due ${d.due.slice(0, 10)})` : ""}`).join(", ");
  return { ok: true, why: `the review serves ${open.length} open decision${open.length === 1 ? "" : "s"}: ${named}` };
});

/** Every competitor on public sources cites at least one source, and no source was read after today. */
export const checkSources = Effect.fn("checkSources")(function* (ctx: StepContext) {
  const today = now().toISOString().slice(0, 10);
  const all = yield* recordsUnder<Competitor>(ctx.dir, "competitors");
  const bad: string[] = [];
  for (const { record: c } of all) {
    if ((c.kind ?? "competitor") === "competitor" && c.basis === "public-source" && !(c.sources ?? []).length) bad.push(`${c.id} rests on public sources and cites none`);
    for (const s of c.sources ?? []) if (s.read > today) bad.push(`${c.id} cites ${s.url} as read on ${s.read}, after today`);
  }
  if (bad.length) return { ok: false, why: `competitor sources fail the rule: ${bad.join("; ")}` };
  return { ok: true, why: `all ${all.length} competitor records hold the rule: a competitor on public sources cites a source, and no source is dated after today` };
});

/** A signal about a competitor was seen since the last finished review (or there is no finished review yet). */
export const newSignals = Effect.fn("newSignals")(function* (ctx: StepContext) {
  const since = (yield* lastFinished(ctx))?.slice(0, 10) ?? null;
  const fs = yield* VentureFs;
  const root = ventureFile(ctx.dir, "competitors");
  const seen: string[] = [];
  if (yield* fs.exists(root)) {
    for (const name of (yield* fs.list(root)).toSorted()) {
      const file = `${root}/${name}/signals.json`;
      if (!(yield* fs.exists(file))) continue;
      const s = yield* readJson(file).pipe(Effect.orElseSucceed((): unknown => null));
      const last = s !== null && typeof s === "object" && "last_seen" in s && typeof s.last_seen === "string" ? s.last_seen : null;
      if (last && (since === null || last > since)) seen.push(`${name} (last seen ${last})`);
    }
  }
  if (!seen.length) return { holds: false, why: since ? `no competitor signal was seen since the last finished review on ${since}, so there is nothing new to predict from` : "no competitor has a signal, so there is nothing to predict from" };
  return { holds: true, why: `signals seen ${since ? `since ${since}` : "with no finished review before"}: ${seen.join(", ")}` };
});

const closed = Effect.fnUntraced(function* (ctx: StepContext) {
  return (yield* recordsUnder<Opportunity>(ctx.dir, "sales/opportunities")).map((o) => o.record).filter((o) => (o.pipeline_stage === "won" || o.pipeline_stage === "lost") && o.outcome);
});

/** At least one won or lost sale records its reason. */
export const anyClosedWithReason = Effect.fn("anyClosedWithReason")(function* (ctx: StepContext) {
  const n = (yield* closed(ctx)).length;
  return n ? { holds: true, why: `${n} closed sale${n === 1 ? "" : "s"} record${n === 1 ? "s" : ""} a reason` } : { holds: false, why: "no won or lost sale records a reason, so there is nothing to count" };
});

/** Won and lost sales by competitor and by kind of reason. */
export const winLoss = Effect.fn("winLoss")(function* (ctx: StepContext) {
  const all = yield* closed(ctx);
  const tally = (key: (o: Opportunity) => string) => {
    const n = new Map<string, number>();
    for (const o of all) n.set(key(o), (n.get(key(o)) ?? 0) + 1);
    return [...n].map(([k, v]) => `${k} ${v}`).join(", ");
  };
  const won = all.filter((o) => o.pipeline_stage === "won").length;
  return { ok: true, why: `${won} won and ${all.length - won} lost with a reason; by competitor: ${tally((o) => o.outcome?.competitor ?? "none named")}; by reason: ${tally((o) => o.outcome?.category ?? "uncategorized")}` };
});

export const CODE_STEPS: readonly CodeStep[] = [
  { element: "1.1.1.7", from: "strategy/1-1-1-assess-the-external-environment", step: "identify-social-and-cultural-changes", kind: "test", run: heardSinceLastRun },
  { element: "1.1.1", from: "strategy/1-1-1-assess-the-external-environment", step: "identify-social-and-cultural-changes-check-citations", kind: "test", run: heardSinceLastRun },
  { element: "1.2.2.7", from: "strategy/1-2-2-define-and-evaluate-strategic-options-to-achieve", step: "evaluate-innovation-options", kind: "test", run: hasIdeas },
  { element: "1.2.3.4", from: "strategy/1-2-3-set-develop-long-term-enterprise-strategy", step: "develop-innovation-strategy", kind: "test", run: hasIdeas },
  { element: "1.2.3.6", from: "strategy/1-2-3-set-develop-long-term-enterprise-strategy", step: "develop-shared-services-strategy", kind: "test", run: runsSeveralLines },
  { element: "1.2.5.3", from: "strategy/1-2-5-create-organizational-design", step: "develop-role-activity-diagrams-to-assess-hand-off-activity", kind: "test", run: handoffsOpen },
  { element: "1.2.5.4", from: "strategy/1-2-5-create-organizational-design", step: "perform-organization-redesign-workshops", kind: "test", run: someoneBesidesTheFounders },
  { element: "1.2.5.5", from: "strategy/1-2-5-create-organizational-design", step: "design-the-relationships-between-organizational-units", kind: "test", run: moreThanTwoFunctions },
  { element: "1.2.7.1", from: "strategy/1-2-7-formulate-business-unit-strategies", step: "analyze-business-unit-strategies", kind: "test", run: moreThanOneLine },
  { element: null, from: "strategy/bet-review", step: "score-the-odds", kind: "test", run: scorableBets },
  { element: null, from: "strategy/competitor-review", step: "name-the-decision", kind: "body", run: nameTheDecision },
  { element: null, from: "strategy/competitor-review", step: "check-sources", kind: "body", run: checkSources },
  { element: "1.1.1.2", from: "strategy/competitor-review", step: "predict-next-move", kind: "test", run: newSignals },
  { element: null, from: "strategy/competitor-review", step: "win-loss", kind: "body", run: winLoss },
  { element: null, from: "strategy/competitor-review", step: "win-loss", kind: "test", run: anyClosedWithReason },
];
