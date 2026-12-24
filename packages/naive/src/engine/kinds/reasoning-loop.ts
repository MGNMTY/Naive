// The reasoning loop as a node kind (EE-300, the venture graph; modelled in
// docs/master/D3-models-and-ai/models/workflows-as-effect/Reason.tla). One run of Naive's
// own agent loop over one step: the model is asked, a tool call goes to the router, the router's answer goes back to
// the model, and the loop ends done, out of budget or stopped by a person. The program that fires these events is
// packages/naive/src/engine/agents/loop.ts; this file is the table and nothing else.
//
//   let s = loopStart(4, { run: "r1", step: "find-rivals" });       // asking, no call spent
//   s = fireLoop(s, { kind: "call-tool", payload: { tool: "write__purpose_competitor", route: "purpose/competitor/[id]" } }, RUNNER).to;
//   s = fireLoop(s, { kind: "router-answers", payload: { outcome: "held" } }, RUNNER).to;
//   s = fireLoop(s, { kind: "feed", payload: { outcome: "held" } }, RUNNER).to;   // back to asking
//
// Eight states, four of them absorbing: `absent` (nothing has begun it), `asking` (the model is called), `calling` (a tool call is at the router),
// `feeding` (the router's answer goes back to the model), and the ends `done`, `out-of-budget`,
// `stopped` by a person and `cut-off` with the run it worked for.
//
// The seven rules of the design are rows and guards here, so the Lean tables carry them:
//
//   1. Every tool is a router route, so every write meets the gate and provenance. The loop holds no tool of its own:
//      `call-tool` names the route it calls, and running it is the program's work.
//   2. Whatever the router says, written, held, read, refused or failed, goes back to the model. `router-answers`
//      records what happened and `feed` must carry that same answer (`carries-the-answer`), so a loop that dropped a
//      refusal could not leave `feeding`. The TLC model's ReasonDrop.cfg breaks `EveryRefusalIsSeen` in three moves
//      without that rule (docs/master/D3-models-and-ai/models/workflows-as-effect/Reason.tla), which is why it is a guard.
//   3. A final output counts only if it passes the step's output schema: `answer` reaches `done` only with
//      `output-valid`, and an invalid one stays in `asking` and costs a call, so the model is told why and asked again.
//   4. The call budget is never passed: every model reply costs one call (`call-tool` and `answer` both reduce it),
//      both are guarded by `within-budget`, and a loop with its budget spent ends `out-of-budget`, which fails the step.
//   5. Only a person stops a loop, from any state but an end: `stop` is a person's act and an agent is refused rather
//      than held, because a held stop would leave the loop running. The person it names is the one who sent it.
//   6. A loop works for one step of one program run, read off that run's own node (`run-under-way`): it begins, asks
//      the model and ends done only while the run is under way and the step is not settled, and `run-ended` cuts
//      off a loop whose run is over (docs/master/D3-models-and-ai/models/loop-in-a-run/LoopInRun.tla).
//   7. The program run reads its loops back: `loopOwed` is why a step may not be reported done yet.
//
// The runner's events are its observations, sent through the door like any other: only the table turns one away.
//
// `nothing-pending` on the two ends from `asking` is the model's NoCallAfterEnd: a loop never ends done or out of
// budget with a tool call still at the router.
//
// Not built: streaming tokens, compaction of the transcript and parallel tool calls in one reply are not built, so one reply carries one call.

import { guard, none } from "../../../../kernel/src/machine/kind-aspects.ts";
import type {
  Actor, Effective, EventOf, EventSpec, FieldPath, Instant, KindId, NodeKind, NodeState, Outcome, Parsed, RegisteredKind, StepCtx,
} from "../../../../kernel/src/machine/machine.ts";
import { describe, nodeId, producer, step } from "../../../../kernel/src/machine/machine.ts";

/** The eight states of a loop. */
export type LoopState = "absent" | "asking" | "calling" | "feeding" | "done" | "out-of-budget" | "stopped" | "cut-off";
export const LOOP_STATES: readonly LoopState[] = ["absent", "asking", "calling", "feeding", "done", "out-of-budget", "stopped", "cut-off"];
/** The ends. A loop that reaches one never leaves it. */
export const LOOP_ENDS: ReadonlySet<LoopState> = new Set<LoopState>(["done", "out-of-budget", "stopped", "cut-off"]);

/** What the router said about one tool call. A read and a failed call are answers too, and all of them go back. */
export type ToolOutcome = "written" | "held" | "refused" | "read" | "failed";
export const TOOL_OUTCOMES: readonly ToolOutcome[] = ["written", "held", "refused", "read", "failed"];

/** What a loop's own events leave behind. */
export interface LoopData {
  /** The program run it works for, and that run's step. */
  readonly run: string | null;
  readonly step: string | null;
  /** The model calls this loop may make. */
  readonly budget: number;
  /** The model calls it has made. */
  readonly calls: number;
  /** The answer of the tool call at the router, which the next `feed` must carry. Null when nothing is pending. */
  readonly pending: ToolOutcome | null;
  /** How many answers went back to the model. */
  readonly fed: number;
  /** How many final outputs did not pass the step's output schema. */
  readonly invalid: number;
  /** Why the loop ended, for an end that is not `done`. */
  readonly why: string | null;
}

export type LoopEvents = {
  begin: { readonly run: string; readonly step: string; readonly budget: number };
  "call-tool": { readonly tool: string; readonly route: string };
  "router-answers": { readonly outcome: ToolOutcome; readonly why?: string };
  feed: { readonly outcome: ToolOutcome };
  answer: { readonly valid: boolean; readonly why?: string };
  "budget-out": { readonly why?: string };
  "run-ended": { readonly why?: string };
  stop: { readonly by: string };
};
export type LoopEvent = keyof LoopEvents;

/** The payload is built by the program, never read from a file, so it is taken as it stands. */
const asIs = <P,>(): ((raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
/** What the program reports: it already happened, so nobody may refuse it. */
const saw = <P,>(why: string): EventSpec<P> =>
  ({ class: "observation", by: { who: "system", id: "runner" }, agent: "refuse", refuse_rule: "wrong-party", why, parse: asIs<P>() });

const payloadOf = (raw: unknown): Record<string, unknown> => (raw !== null && typeof raw === "object" ? raw as Record<string, unknown> : {});
const outcomeOf = (raw: unknown): ToolOutcome | null => {
  const o = payloadOf(raw)["outcome"];
  return typeof o === "string" && (TOOL_OUTCOMES as readonly string[]).includes(o) ? o as ToolOutcome : null;
};

const LOOP = "reasoning-loop" as KindId, RUN = "workflow-run" as KindId;
type Nodes = (kind: typeof RUN) => readonly Effective[];
/** What a run's own node holds that a loop reads. */
type RunSettled = { readonly settled?: readonly string[] };

/** Why no model may be asked for this step now, read off the run's own node, or null when it may. */
const runOver = (run: string | null, stepId: string | null, nodes: Nodes): string | null => {
  const at = run ? nodes(RUN).find((n) => n.id === nodeId(RUN, run)) : undefined;
  if (!at) return `there is no program run ${run ?? "named"} for this loop to work for`;
  if (at.stage !== "open") return `the program run ${run} is ${at.own.s}, so its loop asks the model nothing more`;
  return ((at.own.data as RunSettled).settled ?? []).includes(stepId ?? "") ? `the step ${stepId} of ${run} is already settled` : null;
};

/**
 * Why a run may not report this step done yet, read off what the run contains: a loop on it is still open, or every
 * loop on it ended with no output that passed. Null when no loop ran it, or one ended done.
 */
export function loopOwed(stepId: string, parts: readonly Effective[]): string | null {
  const mine = parts.filter((n) => n.id.startsWith(`${LOOP}/`) && (n.own.data as LoopData).step === stepId);
  const open = mine.find((n) => n.stage === "open");
  if (open) return `the loop on ${stepId} is still ${open.own.s}`;
  return mine.length === 0 || mine.some((n) => n.own.s === "done") ? null : `no loop on ${stepId} ended with an output that passed`;
}

export const reasoningLoopKind: NodeKind<LoopState, LoopData, LoopEvents> = {
  id: LOOP,
  source: "events",
  effects: none("undecided"), visibility: none("undecided"),
  states: {
    absent: { stage: "absent" },
    asking: { stage: "open" },
    calling: { stage: "open" },
    feeding: { stage: "open" },
    done: { stage: "done", absorbing: true },
    "out-of-budget": { stage: "gone", absorbing: true },
    stopped: { stage: "gone", absorbing: true },
    "cut-off": { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: { run: null, step: null, budget: 0, calls: 0, pending: null, fed: 0, invalid: 0, why: null } },
  events: {
    begin: saw("the runner reached a step a model answers, and opened a loop on it with the step's budget"),
    "call-tool": saw("the model's reply called a tool, which the program takes to the router"),
    "router-answers": saw("the router wrote, held, read, refused or failed the call"),
    feed: saw("the router's answer goes back to the model as its next input"),
    answer: saw("the model gave a final output, which is read against the step's output schema"),
    "budget-out": saw("the step's call budget is spent, which fails the step"),
    "run-ended": saw("the program run it worked for finished, failed or was given up"),
    stop: { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why: "only a person stops a loop; a held stop would leave it running", parse: asIs() },
  },
  moves: [
    { from: "absent", on: "begin", to: "asking", when: ["run-under-way", "has-budget"] },
    { from: "asking", on: "call-tool", to: "calling", when: ["within-budget", "run-under-way"] },
    { from: "calling", on: "router-answers", to: "feeding", when: ["says-what-happened"] },
    { from: "feeding", on: "feed", to: "asking", when: ["carries-the-answer"] },
    { from: "asking", on: "answer", to: "done", when: ["within-budget", "run-under-way", "nothing-pending", "output-valid"] },
    { from: "asking", on: "answer", to: "same", when: ["within-budget", "run-under-way", "output-invalid"] },
    { from: "asking", on: "budget-out", to: "out-of-budget", when: ["budget-spent", "nothing-pending"] },
    { from: ["asking", "calling", "feeding"], on: "stop", to: "stopped", when: ["names-who"] },
    { from: ["asking", "calling", "feeding"], on: "run-ended", to: "cut-off", when: ["run-over"] },
  ],
  guards: {
    "run-under-way": guard({ kinds: [RUN] }, ({ state, payload, nodes }) => {
      const at = state.s === "absent" ? payloadOf(payload) : state.data, { run, step: on } = at as { run?: unknown; step?: unknown };
      return typeof run === "string" && run && typeof on === "string" && on ? runOver(run, on, nodes) : "a loop names the program run and the step it works for";
    }),
    "run-over": guard({ kinds: [RUN] }, ({ state, nodes }) => (runOver(state.data.run, state.data.step, nodes) ? null : `the program run ${state.data.run} is still under way`)),
    "has-budget": guard({}, ({ payload }) => {
      const budget = payloadOf(payload)["budget"];
      return Number.isInteger(budget) && (budget as number) > 0 ? null : "a loop begins with the number of model calls it may make, one or more";
    }),
    "within-budget": guard({}, ({ state }) => (state.data.calls < state.data.budget ? null : `the step's budget of ${state.data.budget} model call${state.data.budget === 1 ? "" : "s"} is spent`)),
    "budget-spent": guard({}, ({ state }) => (state.data.calls >= state.data.budget ? null : `the loop has ${state.data.budget - state.data.calls} model call(s) left, so it is not out of budget`)),
    "nothing-pending": guard({}, ({ state }) => (state.data.pending === null ? null : `a tool call is still at the router (${state.data.pending}), so the loop cannot end here`)),
    "says-what-happened": guard({}, ({ payload }) => (outcomeOf(payload) ? null : `the router's answer is one of ${TOOL_OUTCOMES.join(", ")}`)),
    "carries-the-answer": guard({}, ({ state, payload }) => {
      const carried = outcomeOf(payload);
      if (state.data.pending === null) return "nothing is pending at the router, so there is no answer to feed back";
      return carried === state.data.pending ? null : `the router said ${state.data.pending} and the model is told ${carried ?? "nothing"}: every answer goes back as it is`;
    }),
    "output-valid": guard({}, ({ payload }) => (payloadOf(payload)["valid"] === true ? null : "the final output did not pass the step's output schema")),
    "output-invalid": guard({}, ({ payload }) => (payloadOf(payload)["valid"] === true ? "an output that passed ends the loop" : null)),
    "names-who": guard({}, ({ payload, actor }) => (payloadOf(payload)["by"] === actor.id ? null : `a stop names the person who sends it, ${actor.id}`)),
  },
  /** A program run contains the loops its steps ran. */
  produces: producer(["contains"], ({ data }) => (data.run ? [{ kind: "contains", dependent: nodeId(RUN, data.run), at: "run" as FieldPath }] : [])),
  reduce: (data, event): LoopData => {
    switch (event.kind) {
      case "begin": return { ...data, run: event.payload.run, step: event.payload.step, budget: event.payload.budget };
      case "call-tool": return { ...data, calls: data.calls + 1 };
      case "router-answers": return { ...data, pending: event.payload.outcome };
      case "feed": return { ...data, pending: null, fed: data.fed + 1 };
      case "answer": return event.payload.valid
        ? { ...data, calls: data.calls + 1, why: null }
        : { ...data, calls: data.calls + 1, invalid: data.invalid + 1, why: event.payload.why ?? "the final output did not pass the step's output schema" };
      case "budget-out": return { ...data, why: event.payload.why ?? `the step's budget of ${data.budget} model calls is spent` };
      case "run-ended": return { ...data, why: event.payload.why ?? `the program run ${data.run} ended` };
      case "stop": return { ...data, why: `${event.payload.by} stopped the loop` };
      default: return data;
    }
  },
};

/** The reasoning-loop kind as the Lean generator and `kindProblems` read it. */
export const REASONING_LOOP: RegisteredKind = describe(reasoningLoopKind);
/** The kinds this module offers the Lean generator, described. */
export const REGISTERED = [REASONING_LOOP] as const;

/** The program that fires a loop's events: the runner, the one system this kind hears. */
export const LOOP_RUNNER: Actor = { kind: "system", id: "runner" };
/** The clock the guards never read: nothing in this table is timed. */
const NO_CLOCK = "" as Instant;

/** A loop at its start, for one step of one run, with the step's budget of model calls. Pure. */
export const loopStart = (budget: number, on: { readonly run: string; readonly step: string }): NodeState<LoopState, LoopData> =>
  ({ s: "asking", data: { ...reasoningLoopKind.initial.data, ...on, budget }, causes: [] });

/** The run a loop works for, as the program holding it knows it: under way for as long as the program runs. */
const underWay = (run: string | null): readonly Effective[] =>
  (run ? [{ id: nodeId(RUN, run), own: { s: "running", data: {}, causes: [] }, stage: "open", causes: [], standing: "sound", level: null, capped_by: [] }] : []);

/**
 * One event through the machine. Total: an event the table refuses leaves the loop as it was, with the machine's
 * reason, which the program feeds back or reports. Pure.
 */
export function fireLoop(state: NodeState<LoopState, LoopData>, event: EventOf<LoopEvents>, actor: Actor = LOOP_RUNNER): Outcome<LoopState, LoopData> {
  const ctx: StepCtx = { actor, at: NO_CLOCK, depends: () => [], nodes: (kind) => (kind === RUN ? underWay(state.data.run) : null), override: null, party: () => false, admitted: false };
  return step(reasoningLoopKind, state, event, ctx);
}
