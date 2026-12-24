// The loop's due occurrence of a workflow as a node kind (EE-183, EE-300). The loop (packages/naive/src/engine/loop.ts)
// asked, started and skipped by branches of its own; this file is the one table it reads now.
//
//   nextEvent("due", { mode: "ask", failed: false, answer: null, at, lastRun })          // { event: "ask", to: "asked" }
//   nextEvent("asked", { mode: "ask", failed: false, answer: "start", at, lastRun })     // { event: "start", to: "started" }
//   transition("started", "start", { mode: "auto", failed: true, answer: "start", at, lastRun })   // refused: no-row
//
// One node per occurrence, keyed by `askId` in loop.ts: the workflow and the full time, to the millisecond, of the
// run that last settled or failed, so a new run is always a new node. Five states. An occurrence is `due` when the
// loop has not asked about it, `asked` once its question (the decision run-<function>-<workflow>-<last run or first>)
// is filed, `started` once the loop started the workflow, `failed` when that run failed, and `skipped` once a person's
// skip was recorded. Failed and skipped are absorbing; started has one way out, a failed run.
//
// Four events. The loop fires `ask`, `start` and `skip` as whoever runs the tick, so they are anyone's: the
// authority that matters sits on the question, which is a decision and whose answer only a person gives
// (packages/naive/src/engine/kinds/decision.ts). `run-failed` is the evidence reader's observation, and it holds only
// when the run the loop started did fail.
//
// Nothing a guard asks is taken from the sender. The mode is a rule the kind is made with (`loopOccurrenceOver`), and
// `modeOver` in ../loop-mode.ts is that rule over what a person set. The answer is read off the question's own node,
// and whether the last run failed off that run's. Manual moves nothing: the loop starts nothing on its own
// word or on an answer. Ask asks. Auto starts, unless the last run failed, when it asks first. A decided answer wins
// over the mode: auto never starts an occurrence a person answered skip on (guard `not-answered-skip`).
// Mode changes are a person's and stay in `setMode` in loop.ts, because a mode is a setting in naive.config.json, not
// a node.
//
// An occurrence opens on the run it follows (`follows-a-run`): a run of the same program that ended, that no other
// occurrence follows, with no run of the program under way. Null is the program's first time. In a folder `transition`
// answers for those nodes from what the loop read, and refuses a skip at or before the last run, the model's
// TheLoopSkips, because a tick may be given an earlier time there.
//
// The reference model is docs/master/B15-programs/models/loop/Loop.tla with LoopExact.cfg (EachAnswerActsOnce). The table differs
// from it in two ways, both on purpose. The model folds a start and its run's end into one step that ends done or
// failed; here `start` and `run-failed` are two events, because the loop learns the outcome after the start returns.
// And the model's per-key counter `used` is the state itself: started, failed and skipped have no `start` or `skip`
// row, so an answer acts once by the table, and the model's shortest bug path (a second failure under the first
// failure's key) ends in a refused `start`. The model's other half, that each new run is a new key, is `askId`.
//
// The state lasts across ticks: `occurrenceState` reads it from the question and from the run log's lines for this
// occurrence (a line that names its askId, or any line of the workflow written after the run its askId keeps), so
// started, failed and skipped hold at the next tick and a second start or skip under the same answer is refused by
// the table there, whatever --at that tick is given.
//
// Not built: `stored`, because an occurrence has no record of its own (its question is a decision record and its
// runs are lines of .naive/workflow-runs.jsonl), and `loop.ts` sending these events to the kernel's door.

import { guard, none } from "../../../../kernel/src/machine/kind-aspects.ts";
import type { Actor, Effective, EventSpec, FieldPath, Instant, KindId, NodeId, NodeKind, Parsed, RegisteredKind, StepCtx } from "../../../../kernel/src/machine/machine.ts";
import { describe, nodeId, producer } from "../../../../kernel/src/machine/machine.ts";
import type {} from "../../platform/graph/naive-words.ts";

/** The loop modes, as `loops` in naive.config.json names them. */
export const MODES = ["manual", "ask", "auto"] as const;
export type Mode = typeof MODES[number];
export const STATES = ["due", "asked", "started", "failed", "skipped"] as const;
export type OccurrenceState = typeof STATES[number];

/**
 * What the loop knows when it moves an occurrence: its mode, whether the last run failed, a person's answer on the
 * question when it is decided, the tick's time and the time of the workflow's last run of any outcome, or null.
 */
export interface OccurrencePayload {
  readonly mode: Mode;
  readonly failed: boolean;
  readonly answer: string | null;
  readonly at: string;
  readonly lastRun: string | null;
}
/** The run an occurrence follows, null for the program's first time. */
interface Opens { readonly workflow: string; readonly after: string | null }
export type OccurrenceEvents = {
  ask: Opens & { readonly question: string };
  start: Partial<Opens> & { readonly run: string };
  skip: Record<string, never>;
  "run-failed": Record<string, never>;
};
/** What an occurrence's own events leave behind: its program, the run it follows, the question asked and the run it started. */
export interface OccurrenceData { readonly workflow: string | null; readonly after: string | null; readonly question: string | null; readonly run: string | null }
export type OccurrenceEvent = keyof OccurrenceEvents;
export const EVENTS = ["ask", "start", "skip", "run-failed"] as const satisfies readonly OccurrenceEvent[];

const asIs = <P,>(): ((raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
const loop = <P,>(why: string): EventSpec<P> => ({ class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why, parse: asIs<P>() });

const KIND = "loop-occurrence" as KindId, RUN = "workflow-run" as KindId, DECISION = "decision" as KindId;
/** The nodes of the kinds one guard says it reads. */
type Nodes<K extends KindId> = (kind: K) => readonly Effective[];
type Asked<K extends KindId> = { readonly state: { readonly data: OccurrenceData }; readonly payload: unknown; readonly nodes: Nodes<K> };
/** The mode a person set for a program, or manual. */
export type ModeRule = (workflow: string) => Mode;
const UNSET: ModeRule = () => "manual";

const named = <K extends KindId>(nodes: Nodes<K>, kind: K, key: string | null): Effective | undefined => (key === null ? undefined : nodes(kind).find((n) => n.id === nodeId(kind, key)));
/** What the occurrence says of itself, with what the event that opens it adds. */
const about = ({ state, payload }: Pick<Asked<KindId>, "state" | "payload">): OccurrenceData => {
  if (state.data.workflow !== null || payload === null || typeof payload !== "object") return state.data;
  const { workflow = null, after = null, question = null } = payload as Partial<OccurrenceData>;
  return { ...state.data, workflow, after, question };
};
/** Whether the run it follows failed or was given up. */
const lastFailed = (on: Asked<typeof RUN>): boolean => named(on.nodes, RUN, about(on).after)?.stage === "gone";
/** What a person answered on its question, once it is decided. */
const answered = (on: Asked<typeof DECISION>): unknown => {
  const question = named(on.nodes, DECISION, about(on).question);
  return question?.own.s === "decided" ? (question.own.data as { readonly answer?: unknown }).answer : null;
};

/** The kind, with the rule that says a program's mode. The rule is no part of its table. */
export const loopOccurrenceOver = (modeOf: ModeRule): NodeKind<OccurrenceState, OccurrenceData, OccurrenceEvents> => ({
  id: KIND,
  source: "events",
  effects: none("no-outside-world"), visibility: none("undecided"),
  states: {
    due: { stage: "absent" },
    asked: { stage: "open" },
    started: { stage: "done" },
    failed: { stage: "done", absorbing: true },
    skipped: { stage: "done", absorbing: true },
  },
  initial: { s: "due", data: { workflow: null, after: null, question: null, run: null } },
  events: {
    ask: loop("the loop files one question per due occurrence, start it now or skip it"),
    start: loop("the loop starts the workflow as its function agent"),
    skip: loop("the loop records a person's skip, which settles the occurrence"),
    "run-failed": { class: "observation", by: { who: "system", id: "naive:evidence" }, agent: "refuse", refuse_rule: "wrong-party", why: "the run log says the run the loop started failed", parse: asIs() },
  },
  moves: [
    { from: "due", on: "ask", to: "asked", when: ["follows-a-run", "names-its-question", "asks"] },
    { from: "asked", on: "start", to: "started", when: ["answered-start", "names-a-new-run"] },
    { from: "due", on: "start", to: "started", when: ["follows-a-run", "auto", "not-answered-skip", "names-a-new-run"] },
    { from: "asked", on: "start", to: "started", when: ["auto", "not-answered-skip", "names-a-new-run"] },
    { from: "asked", on: "skip", to: "skipped", when: ["answered-skip"] },
    { from: "started", on: "run-failed", to: "failed", when: ["its-run-failed"] },
  ],
  guards: {
    "follows-a-run": guard({ kinds: [RUN, KIND] }, (on) => {
      const { workflow, after } = about(on);
      if (!workflow) return "an occurrence names the program that is due";
      const runs = on.nodes(RUN).filter((n) => (n.own.data as { readonly workflow?: unknown }).workflow === workflow), open = runs.find((n) => n.stage === "open");
      if (open) return `${workflow} is already under way (${open.id})`;
      const last = after === null ? undefined : runs.find((n) => n.id === nodeId(RUN, after));
      if (after === null ? runs.length > 0 : !last) return after === null ? `${workflow} has run before, so an occurrence names the run it follows` : `${workflow} has no run ${after} to follow`;
      const taken = on.nodes(KIND).find((n) => { const d = n.own.data as OccurrenceData; return n.stage !== "absent" && d.workflow === workflow && d.after === after; });
      return taken ? `${taken.id} already follows ${after === null ? `nothing, as ${workflow}'s first` : after}` : null;
    }),
    "names-its-question": guard({ kinds: [DECISION, KIND] }, (on) => {
      const question = (on.payload as { readonly question?: unknown } | null)?.question;
      if (typeof question !== "string" || !named(on.nodes, DECISION, question)) return "an occurrence is asked about on a decision that is filed";
      const taken = on.nodes(KIND).find((n) => (n.own.data as OccurrenceData).question === question);
      return taken ? `${question} already asks about ${taken.id}, and an answer acts once` : null;
    }),
    "names-a-new-run": guard({ kinds: [RUN, KIND] }, (on) => {
      const run = (on.payload as { readonly run?: unknown } | null)?.run;
      if (typeof run !== "string" || run === "") return "a start names the run it starts";
      return named(on.nodes, RUN, run) || on.nodes(KIND).some((n) => (n.own.data as OccurrenceData).run === run) ? `the run ${run} is already there, and a start starts a new one` : null;
    }),
    asks: guard({ kinds: [RUN] }, (on) => {
      const mode = modeOf(about(on).workflow ?? "");
      return mode === "ask" || (mode === "auto" && lastFailed(on)) ? null : `in ${mode} mode the loop does not ask`;
    }),
    auto: guard({ kinds: [RUN] }, (on) => {
      const mode = modeOf(about(on).workflow ?? "");
      if (mode !== "auto") return `in ${mode} mode the loop does not start a workflow on its own word`;
      return lastFailed(on) ? "its last run failed, so the loop asks before it starts it again" : null;
    }),
    "answered-start": guard({ kinds: [DECISION] }, (on) => (modeOf(on.state.data.workflow ?? "") !== "manual" && answered(on) === "start" ? null : "no person has answered start on its question")),
    "answered-skip": guard({ kinds: [DECISION] }, (on) => (modeOf(on.state.data.workflow ?? "") !== "manual" && answered(on) === "skip" ? null : "no person has answered skip on its question")),
    "not-answered-skip": guard({ kinds: [DECISION] }, (on) => (answered(on) === "skip" ? "a person answered skip on its question, and a decided answer wins over the mode" : null)),
    "its-run-failed": guard({ kinds: [RUN] }, ({ state, nodes }) => (named(nodes, RUN, state.data.run)?.stage === "gone" ? null : `the run ${state.data.run} has not failed`)),
  },
  /** It waits on its question, follows a run, and contains the run it started. */
  produces: producer(["naive:decides", "derives", "contains"], ({ data }) => [
    ...(data.question ? [{ kind: "naive:decides" as const, on: nodeId(DECISION, data.question), at: "question" as FieldPath }] : []),
    ...(data.after ? [{ kind: "derives" as const, on: nodeId(RUN, data.after), at: "after" as FieldPath }] : []),
    ...(data.run ? [{ kind: "contains" as const, on: nodeId(RUN, data.run), at: "run" as FieldPath }] : []),
  ]),
  reduce: (data, event) => {
    if (event.kind !== "ask" && event.kind !== "start") return data;
    const { workflow = null, after = null } = data.workflow === null ? event.payload : data;
    return event.kind === "ask" ? { ...data, workflow, after, question: event.payload.question } : { ...data, workflow, after, run: event.payload.run };
  },
});
/** The kind as every table, contract and proof reads it. Its mode is manual until a registry hands it a rule. */
export const loopOccurrence = loopOccurrenceOver(UNSET);

/** The kind described, for the Lean generator and `transition`. */
const described: RegisteredKind = describe(loopOccurrence);
export const REGISTERED: readonly RegisteredKind[] = [described];

/** The kind under each mode, for a caller that read the mode from files. */
const UNDER: Readonly<Record<Mode, RegisteredKind>> = { manual: described, ask: describe(loopOccurrenceOver(() => "ask")), auto: describe(loopOccurrenceOver(() => "auto")) };
const NO_CLOCK = "" as Instant;
const ACTORS: Record<"loop" | "evidence", Actor> = { loop: { kind: "agent", id: "loop", session: null }, evidence: { kind: "system", id: "naive:evidence" } };

const node = (kind: KindId, key: string, s: string, stage: Effective["stage"], data: unknown): Effective => ({ id: nodeId(kind, key) as NodeId, own: { s, data, causes: [] }, stage, causes: [], standing: "sound", level: null, capped_by: [] });
/** One occurrence as the loop read it from files: its program, the run it follows, its question and the run it started, as the nodes the guards ask. */
const WORKFLOW = "f/w", FACTS: OccurrenceData = { workflow: WORKFLOW, after: "last", question: "asked", run: "started" };
const nodesOf = (from: OccurrenceState, { failed, answer }: OccurrencePayload) => (kind: string): readonly Effective[] =>
  (kind === RUN ? [node(RUN, "last", failed ? "failed" : "finished", failed ? "gone" : "done", { workflow: WORKFLOW }), ...(from === "started" ? [node(RUN, "started", "failed", "gone", { workflow: WORKFLOW })] : [])]
    : kind === DECISION ? [node(DECISION, "asked", answer === null ? "open" : "decided", answer === null ? "open" : "done", { answer })] : []);
const lateSkip = ({ at, lastRun }: OccurrencePayload): string | null =>
  (!lastRun || Date.parse(at) > Date.parse(lastRun) ? null : `a skip at ${at} is not after the last run at ${lastRun}`);

/** One step of the machine as the loop asks it. Total: a move the table lacks, or a guard that fails, leaves the state as it was with the reason. */
export function transition(from: OccurrenceState, event: OccurrenceEvent, payload: OccurrencePayload, by: "loop" | "evidence" = "loop"):
  { to: OccurrenceState; moved: boolean; refused: { rule: string; why: string } | null } {
  const late = event === "skip" ? lateSkip(payload) : null;
  if (late) return { to: from, moved: false, refused: { rule: "guard", why: late } };
  const ctx: StepCtx = { actor: ACTORS[by], at: NO_CLOCK, depends: () => [], nodes: nodesOf(from, payload), override: null, party: () => false, admitted: false };
  const { workflow, after, question, run } = FACTS;
  const out = (UNDER[payload.mode] ?? described).stepRaw({ s: from, data: from === "due" ? loopOccurrence.initial.data : { ...FACTS, run: from === "started" ? run : null }, causes: [] }, event, { workflow, after, question, run }, ctx);
  if (out.moved) return { to: out.to.s as OccurrenceState, moved: true, refused: null };
  return { to: from, moved: false, refused: { rule: out.refused?.rule ?? "no-row", why: out.refused?.why ?? loopOccurrence.events[event].why } };
}

/** The loop's next move on an occurrence: the first of start, skip and ask the table allows, or null when it waits. */
export function nextEvent(from: OccurrenceState, payload: OccurrencePayload): { event: "start" | "skip" | "ask"; to: OccurrenceState } | null {
  for (const event of ["start", "skip", "ask"] as const) {
    const r = transition(from, event, payload);
    if (r.moved) return { event, to: r.to };
  }
  return null;
}

/** A run log line as the occurrence reads it. */
export type OccurrenceRun = { readonly outcome: "done" | "failed" | "skipped"; readonly at: string };

/**
 * Where an occurrence stands. Its latest run line settles it: skipped, failed, or started for a run that finished
 * (the model's done is a started occurrence whose run did not fail). With no line, it is asked when its question
 * exists, in any status, else due.
 */
export function occurrenceState(question: { readonly status: string; readonly answer?: string | null } | undefined, runs: readonly OccurrenceRun[] = []): OccurrenceState {
  const last = runs.reduce<OccurrenceRun | null>((m, r) => (m === null || Date.parse(r.at) >= Date.parse(m.at) ? r : m), null);
  if (last) return last.outcome === "skipped" ? "skipped" : last.outcome === "failed" ? "failed" : "started";
  return question ? "asked" : "due";
}
