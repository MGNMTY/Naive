// The gap kind (EE-269, EE-300): the lifecycle of a gap between one part of a target architecture and its baseline,
// on the one machine every node kind runs (packages/kernel/src/machine/machine.ts). This file is the table and its
// guards: the baseline rules are in packages/naive/src/engine/gap-state.ts and the reading of a business in a folder
// is packages/naive/src/engine/gap.ts.
//
//   gapStateOf({ reading: "differs", decision: null, at })              // { s: "open", data: { differed: 1 } }
//   gapStateOf({ reading: "differs", decision: decided, id, at })       // { s: "changing_thing", differed: 2 }
//
// Five states. A gap is `unread` until a baseline is read against the part, `met` when the reading matches, `open` when it
// does not and nobody has decided, `changing_thing` once a person chose to bring what was made to the target, and
// `target_changed` once a person changed the target instead, which is absorbing: the old part is superseded and a
// gap on the new part starts again.
//
// Two classes of event. Evidence arrives as an observation, which only the evidence reader makes; the two choices are
// acts only a person may fire, and an agent is refused rather than held, because the choice is made elsewhere, on the
// gap's own decision record (`door-elsewhere`).
//
// At the kernel's door (`gap`) nothing is taken from the sender. A reading names the part and the fields it read, each
// on its own node, and the guards read both and compare them: a match the business's records do not show is refused.
// A choice is the answer on the question the gap asked, read off the decision. A part has one gap at a time, and a new
// one starts after a changed target only once the part says something new. A gap pins what it was read from, so it goes
// stale when the part or the evidence moves, and no choice is made on a stale one.
//
// In a folder (`IN_FOLDER`) nothing stores a gap: the baseline is read on every call and the gap's decision record is
// read beside it, so `gapStateOf` admits the events that reading implies, in the order they happened. A decision that
// is filed and not withdrawn says the gap was open when it was filed, so it is one `evidence-differs`; a decided one
// adds the person's choice; and the reading now is the last event. A reading that is unknown is an `evidence-differs`
// too, because nothing evidenced equals the target, so `differed` counts the readings that did not match and not the
// ones that contradicted.

import { guard, none } from "../../../../kernel/src/machine/kind-aspects.ts";
import type {
  Actor, Effective, EventOf, EventSpec, FieldPath, GuardCtx, Instant, KindId, NodeId, NodeKind, NodeState, Parsed, Produced, RefuseRule, Sha, StepCtx,
} from "../../../../kernel/src/machine/machine.ts";
import { describe, nodeId, parseNodeId, producer, step } from "../../../../kernel/src/machine/machine.ts";
import { versionOf } from "../../../../kernel/src/reads/index.ts";
import { valuesAt } from "../../core/field-path.ts";
import type { DecisionRecord } from "../../records/types/records.d.ts";
import { CHANGE_THE_TARGET, CHANGE_THE_THING, hasReason, linkedBaseline, linkedKind, readValues, type GapDecision, type Reading } from "../gap-state.ts";
import { TELOS_ROUTE } from "../target-parts.ts";
import { decision } from "./decision.ts";
import { linked, targetPart, type PartData } from "./target-part.ts";
import type {} from "../../platform/graph/naive-words.ts";

/** The five states of a gap. `unread` is the state before any baseline was read against the part. */
export type GapState = "unread" | "met" | "open" | "changing_thing" | "target_changed";
/** One thing a reading read: a node at the version it had then, and the field of it that holds the baseline's value. */
export interface Cited { readonly node: string; readonly version?: string; readonly at?: string }
/** One reading of the baseline: the part it was read against, at the version it had then, what it read, and the question filed about it. */
export interface ReadingOf { readonly part?: string; readonly version?: string; readonly cites?: readonly Cited[]; readonly question?: string | null; readonly why?: string }
/** What a gap's own events leave behind: its last reading, the question it asks a person, the decision they answered, and how many readings did not match. */
export interface GapData extends ReadingOf { readonly decision: string | null; readonly differed: number }
export type GapEvents = {
  "evidence-matches": ReadingOf;
  "evidence-differs": ReadingOf;
  "change-the-thing": { readonly decision: string };
  "change-the-target": { readonly decision: string; readonly reason?: string };
  "part-removed": Record<string, never>;
};
/** What a guard is given, with the nodes of the kinds it says it reads. */
type Ctx<K extends string = never> = GuardCtx<GapState, GapData, never, K>;
const PART = "target-part", DECISION = "decision", GAP_KIND = "gap";

/** The payload a caller hands in is taken as it stands: what it claims is what the guards check. */
const asIs = <P,>(): ((raw: unknown) => Parsed<P>) => (raw: unknown): Parsed<P> => ({ ok: true, value: raw as P });
/** What the evidence reader saw. Nobody else says it. */
const saw = <P,>(why: string): EventSpec<P> =>
  ({ class: "observation", by: { who: "system", id: "naive:evidence" }, agent: "refuse", refuse_rule: "wrong-party", why, parse: asIs<P>() });
/** A choice only a person makes, on the gap's own decision record. */
const choice = <P,>(why: string, rule: RefuseRule): EventSpec<P> =>
  ({ class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: rule, why, parse: asIs<P>() });

const said = (c: Ctx): ReadingOf => (c.payload as ReadingOf | null) ?? {};
const written = (nodes: readonly Effective[], id: string): Effective | undefined => nodes.find((n) => n.id === id && n.stage !== "absent");
const partOf = (c: Ctx<typeof PART>, id: string | undefined): Effective | undefined => (id ? written(c.nodes(PART), id) : undefined);
/** The version of what a part says, as a gap pins it. */
const wordsOf = (part: Effective): Sha => versionOf({ says: targetPart.says as never }, part.own);
const gaps = (c: Ctx<typeof GAP_KIND>): readonly Effective<GapState, GapData>[] => c.nodes(GAP_KIND) as never;
/** The decision the gap asked a person to make, once it is made. */
const answered = (c: Ctx<typeof DECISION>): Partial<DecisionRecord> | null => {
  const asks = c.state.data.question, d = asks && (c.payload as { decision?: string } | null)?.decision === asks ? written(c.nodes(DECISION), nodeId(decision.id, asks)) : undefined;
  return d?.own.s === "decided" ? d.own.data as Partial<DecisionRecord> : null;
};
const chose = (what: string) => guard<GapState, GapData, { readonly kinds: readonly [typeof DECISION] }>({ kinds: [DECISION] }, (c) => (answered(c)?.answer === what ? null : `no person has answered ${what} on the question this gap asks${c.state.data.question ? ` (${c.state.data.question})` : ", because it asks none yet"}`));

/** What the business's own nodes say of a part now, from the fields a reading names. A linked part's record says it by its status. */
const readingOn = (c: Ctx<string>, part: PartData, cites: readonly Cited[]): { readonly reading: Reading; readonly why: string } | { readonly refuse: string } => {
  const read = cites.map((x) => { const kind = parseNodeId(x.node as NodeId)?.kind; return { ...x, is: kind && written(c.nodes(kind), x.node) }; }), gone = read.find((x) => !x.is || !x.version);
  if (gone) return { refuse: gone.is ? `the reading does not say which version of ${gone.node} it read` : `${gone.node} is not written, so nothing was read from it` };
  if (part.slot && "record" in part.slot) {
    const route = part.slot.record, on = linked(part), telos = route === TELOS_ROUTE;
    const rec = read.find((x) => (telos ? (x.is!.own.data as { readonly kind?: string }).kind === "venture" : x.node === on))?.is;
    return rec ? linkedBaseline({ route, kind: linkedKind(route), status: rec.own.s, exists: true }) : { refuse: `${String(part.id)} links ${on ?? "the telos"}, so a reading of it reads that record` };
  }
  const guess = read.find((x) => x.is!.stage === "proposed");
  if (guess) return { refuse: `${guess.node} is only proposed, so it is an estimate and no evidence` };
  const reading = readValues(part.value, read.flatMap((x) => (x.at ? valuesAt(x.is!.own.data, x.at) : [])));
  return { reading, why: `the fields it names ${reading === "matches" ? "hold" : "do not hold"} ${JSON.stringify(part.value ?? null)}` };
};
/** Whether the business's nodes show what a reading says it saw. */
const shows = (what: "matches" | "differs") => guard<GapState, GapData, { readonly kinds: "any" }>({ kinds: "any" }, (c) => {
  const part = partOf(c, said(c).part);
  if (!part) return null;
  const now = readingOn(c, part.own.data as PartData, said(c).cites ?? []);
  return "refuse" in now ? now.refuse : (now.reading === "matches") === (what === "matches") ? null : `the baseline ${now.reading === "matches" ? "matches" : now.reading === "differs" ? "differs" : "is unknown"}: ${now.why}`;
});

export const gap: NodeKind<GapState, GapData, GapEvents> = {
  id: "gap" as KindId,
  source: "events",
  effects: none("no-outside-world"), visibility: none("undecided"),
  states: {
    unread: { stage: "absent" },
    met: { stage: "done" },
    open: { stage: "open" },
    changing_thing: { stage: "open" },
    target_changed: { stage: "gone", absorbing: true },
  },
  initial: { s: "unread", data: { decision: null, differed: 0 } },
  events: {
    "evidence-matches": saw("only the evidence reader says the cited baseline equals the accepted part"),
    "evidence-differs": saw("only the evidence reader says the cited baseline does not equal the accepted part"),
    "change-the-thing": choice("a person chooses change-the-thing on the gap's decision", "door-elsewhere"),
    "change-the-target": choice("a person chooses change-the-target on the gap's decision, with a reason", "door-elsewhere"),
    "part-removed": saw("only the evidence reader says the part was taken off its target"),
  },
  moves: [
    { from: ["unread", "changing_thing"], on: "evidence-matches", to: "met", when: ["accepted-part", "one-gap", "shows-a-match"] },
    { from: "met", on: "evidence-matches", to: "same", when: ["accepted-part", "one-gap", "shows-a-match"] },
    { from: ["unread", "met"], on: "evidence-differs", to: "open", when: ["accepted-part", "one-gap", "shows-a-difference", "its-question"] },
    { from: ["open", "changing_thing"], on: "evidence-differs", to: "same", when: ["accepted-part", "one-gap", "shows-a-difference", "its-question"] },
    { from: "open", on: "change-the-thing", to: "changing_thing", when: ["current", "answered-thing"] },
    { from: "open", on: "change-the-target", to: "target_changed", when: ["current", "answered-target", "has-reason"] },
    { from: ["met", "open", "changing_thing"], on: "part-removed", to: "unread", when: ["part-gone"] },
  ],
  guards: {
    "accepted-part": guard({ kinds: [PART] }, (c) => {
      const { part, version } = said(c), was = c.state.data.part, now = partOf(c, part);
      return !part ? "a reading names the part it was read against" : was && was !== part ? `this gap is on ${was}, and the reading is of ${part}`
        : now?.stage !== "done" ? `no person has accepted ${part}, so it has no gap yet` : version === wordsOf(now) ? null : `${part} has changed since it was read: read it again`;
    }),
    // A gap that ended with a changed target is followed by another once the part says something new.
    "one-gap": guard({ kinds: [PART, GAP_KIND] }, (c) => {
      const { part } = said(c), other = c.state.s === "unread" ? gaps(c).filter((g) => g.own.data.part === part) : [], live = other.find((g) => g.stage !== "gone" && g.stage !== "absent");
      const now = partOf(c, part), says = now && wordsOf(now);
      return live ? `${live.id} is already the gap on ${part}` : other.some((g) => g.stage === "gone" && g.own.data.version === says) ? `a person changed the target here, and ${part} still says what it said then` : null;
    }),
    "shows-a-match": shows("matches"),
    "shows-a-difference": shows("differs"),
    "its-question": guard({ kinds: [DECISION, GAP_KIND] }, (c) => {
      const { question: asks } = said(c), was = c.state.s === "open" ? c.state.data.question : null;
      if (!asks || asks === was) return null;
      if (was) return `this gap already asks ${was}`;
      const other = gaps(c).find((g) => g.own.data.question === asks), d = written(c.nodes(DECISION), nodeId(decision.id, asks));
      return other ? `${asks} already asks about ${other.id}` : d?.stage === "open" || d?.stage === "proposed" ? null : `${asks} is ${d ? `already ${d.own.s}` : "not filed"}, so it asks a person nothing`;
    }),
    current: guard({ kinds: [GAP_KIND] }, (c) => {
      const moved = gaps(c).find((g) => g.own.data.part === c.state.data.part && g.stage === "open")?.causes.filter((x) => x.kind === "stale") ?? [];
      return moved.length ? `this gap was read before something it rests on changed: ${moved.map((x) => x.about).join(", ")}. Read it again first` : null;
    }),
    "answered-thing": chose(CHANGE_THE_THING),
    "answered-target": chose(CHANGE_THE_TARGET),
    "has-reason": guard({ kinds: [DECISION] }, (c) => ((answered(c)?.reasons ?? []).some((r) => hasReason(r.claim)) ? null : "changing the target needs a reason")),
    "part-gone": guard({ kinds: [PART] }, (c) => { const p = partOf(c, c.state.data.part); return p?.stage === "done" ? `${p.id} is still on its target` : null; }),
  },
  /** A gap goes stale with the part and the evidence it was read from, waits on its question while it is open, and rests on the decision a person answered. */
  produces: producer(["naive:binds", "naive:cites", "naive:decides"], ({ s, data }) => {
    const { part, version, cites = [], question, decision: made } = data, field = (f: string): FieldPath => f as FieldPath;
    return s === "unread" ? [] : [
      ...(part ? [{ kind: "naive:binds", on: part as NodeId, at: field("part"), ...(version ? { pin: version as Sha } : {}) } as const] : []),
      ...[...new Map(cites.map((x) => [x.node, x])).values()].map((x): Produced<"naive:cites"> => ({ kind: "naive:cites", on: x.node as NodeId, at: field("cites[].node"), ...(x.version ? { pin: x.version as Sha } : {}) })),
      ...(s === "open" && question ? [{ kind: "naive:decides", on: nodeId(decision.id, question), at: field("question") } as const] : []),
      ...(made ? [{ kind: "naive:cites", on: nodeId(decision.id, made), at: field("decision") } as const] : []),
    ];
  }),
  reduce: (data, event, to): GapData => {
    switch (event.kind) {
      // A gap that opens again asks a new question: the one before it was answered.
      case "evidence-matches": return { ...data, ...event.payload, question: null };
      case "evidence-differs": return { ...data, ...event.payload, question: event.payload.question ?? (to === "open" ? data.question : null) ?? null, differed: data.differed + 1 };
      case "part-removed": return { decision: null, differed: 0 };
      default: return { ...data, decision: event.payload.decision };
    }
  },
};

/** The gap kind as the Lean generator and `kindProblems` read it. */
export const GAP = describe(gap);

/** The same rows where `gap.ts` read the files itself: a choice still needs its reason, which it reads off the decision's record. */
export const IN_FOLDER: typeof gap = {
  ...gap,
  guards: {
    ...Object.fromEntries(Object.keys(gap.guards!).map((g) => [g, guard({}, () => null)])),
    "has-reason": guard({}, (c) => (hasReason((c.payload as { reason?: string } | null)?.reason) ? null : "changing the target needs a reason")),
  },
};

/** Whether a gap in this state holds a gated part back: it is open, or a person chose to change the thing and the evidence does not match yet. `unread` holds nothing, and no reading leaves a gap there. */
export const holds = (s: GapState): boolean => s === "open" || s === "changing_thing";

const EVIDENCE: Actor = { kind: "system", id: "naive:evidence" };
const agent: Actor = { kind: "agent", id: "an agent", session: null };
const personNamed = (id: string | null): Actor => ({ kind: "person", id: id ?? "a person", verified: true });

/** One event of a gap with the actor who fired it. */
type Fired = { readonly event: EventOf<GapEvents>; readonly actor: Actor };

/** What a reading of a baseline, and the gap's decision beside it, say happened. Pure, and in the order it happened. */
export function gapEvents(reading: Reading, decision: GapDecision | null, id: string): readonly Fired[] {
  const out: Fired[] = [];
  const filed = decision !== null && decision.status !== "withdrawn";
  if (filed) out.push({ event: { kind: "evidence-differs", payload: { why: `${id} was filed, so the gap was open then` } }, actor: EVIDENCE });
  if (filed && decision.status === "decided" && decision.by) {
    const actor = decision.by === "person" ? personNamed(decision.who) : agent;
    if (decision.answer === CHANGE_THE_THING) out.push({ event: { kind: "change-the-thing", payload: { decision: id } }, actor });
    else if (decision.answer === CHANGE_THE_TARGET) out.push({ event: { kind: "change-the-target", payload: { decision: id, reason: decision.reason ?? "" } }, actor });
  }
  const why = reading === "matches" ? "the baseline read now equals the target" : reading === "differs" ? "the baseline read now differs from the target" : "nothing evidenced says what the baseline is, so it does not equal the target";
  out.push({ event: { kind: reading === "matches" ? "evidence-matches" : "evidence-differs", payload: { why } }, actor: EVIDENCE });
  return out;
}

/** A gap's own state now: the events a reading and a decision imply, admitted one by one through the machine. Pure. */
export function gapStateOf(opts: { reading: Reading; decision: GapDecision | null; id: string; at: Instant }): NodeState<GapState, GapData> {
  let state: NodeState<GapState, GapData> = { s: gap.initial.s, data: gap.initial.data, causes: [] };
  for (const { event, actor } of gapEvents(opts.reading, opts.decision, opts.id)) {
    const ctx: StepCtx = { actor, at: opts.at, depends: () => [], override: null, party: () => false, admitted: false };
    state = step(IN_FOLDER, state, event, ctx).to;
  }
  return state;
}
