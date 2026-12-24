/**
 * The kernel's own words (EE-498, EE-519, EE-525). A word is here only when every product needs it with the same
 * meaning. A product's word is declared in the product's package, under the product's prefix.
 */
import type { EdgeRule, Group, Word } from "./word.ts";

/** One group's words, each with what it means. */
export type Meanings = Readonly<Record<string, string>>;
/** One edge word: what it means, and how harm travels along it. */
export interface EdgeWord { readonly means: string; readonly rule: EdgeRule }

/** The declarations of one group, all active. A product declares its own the same way. */
export const wordsOf = (group: Exclude<Group, "edge">, meanings: Meanings): readonly Word[] =>
  Object.entries(meanings).map(([word, means]) => ({ group, word, means, life: { s: "active" } }));
export const edgeWordsOf = (edges: Readonly<Record<string, EdgeWord>>): readonly Word[] =>
  Object.entries(edges).map(([word, e]) => ({ group: "edge", word, ...e, life: { s: "active" } }));
export const edgeWord = (means: string, raises: EdgeRule["raises"], rest: Partial<Omit<EdgeRule, "raises">> = {}): EdgeWord =>
  ({ means, rule: { raises, level_slack: null, link: "declared-only", acyclic: true, ...rest } });

const STAGES = {
  absent: "the node has no event yet",
  proposed: "somebody put the node forward and nobody has agreed it",
  open: "the node is agreed and not finished",
  done: "the node finished as it was meant to",
  gone: "the node ended and does not come back",
} as const satisfies Meanings;
const STANDINGS = {
  sound: "no cause at all",
  note: "a cause to read, which stops nothing",
  impaired: "a cause that makes the node less than it should be",
  down: "a cause that stops the node",
} as const satisfies Meanings;
const REFUSAL_REASONS = {
  "door-elsewhere": "the act has its own door, and this is not it",
  "person-originates": "only a person may be the one who starts it",
  "grants-reach": "the act would widen what somebody may do",
  "wrong-party": "the act belongs to a party the actor is not",
} as const satisfies Meanings;
const REFUSAL_RULES = {
  "no-event": "the kind has no such event",
  "no-row": "the kind has no row for the event in the state the node is in",
  guard: "a condition of the row does not hold",
  authority: "the actor may not fire the event",
  frozen: "the write changes a field that stays as it was in this state",
  "append-only": "the write changes what a field already says, and it may only be added to",
  "never-widens": "the write gives a field more than it had, and it may only narrow",
  "no-end": "the event sets off done events that never settle",
  "extension-off": "the kind belongs to a product this executable model has not enabled",
  "draft-answered": "the held draft was answered already",
  "rejected": "a person rejected the held draft",
  "withdrawn": "the agent that drafted it withdrew the held draft",
  "id-reused": "the envelope's id is on the timeline over other signed bytes",
  "subject-moved": "the node moved after the signer read it",
  "unknown-kind": "the executable model has no such kind",
  unsigned: "the envelope has no signature the door can check",
  "key-inactive": "the key that signed is retired, revoked or not yet active",
  "word-retired": "the line uses a word that is retired",
  "too-large": "the envelope is over the size limit",
  erased: "the write is about a person whose data was erased",
  "unknown-person": "the erasure names somebody the timeline knows nothing of",
  "rate-limited": "the sender is over the rate limit",
  "replay-differs-same-version": "a release replays a recorded history differently and declares no new version",
} as const satisfies Meanings;
const PRINCIPALS = {
  person: "a human being, signed in",
  agent: "a program that acts for a person",
  system: "a part of the executable model itself",
} as const satisfies Meanings;
const CAUSES = {
  upstream: "something the node depends on is impaired",
  blocked: "something the node requires is not done",
  "result-missing": "a result the node promised is not done",
  stale: "something the node pinned has moved past the pin, or a message it sent got no answer in time",
  expired: "the node's own date for ending has passed",
  overdue: "the node's own date for being done has passed",
  orphaned: "what the node was made from, or is an instance of, is gone",
  hole: "a part the node should contain is absent",
  deprecated: "what the node uses is to be replaced",
  unsupported: "what the node rests on is not agreed, or is gone",
  anomaly: "a recorded event has no row in the kind's table",
  held: "an act on the node waits for a person's answer",
  suspect: "the node's lines were signed with a key that was stolen",
  "run-failed": "a run the node depends on failed",
} as const satisfies Meanings;
const SYSTEMS = {
  clock: "business time, which fires timers",
  door: "the one place a line is admitted",
  projector: "what writes records and tables from the timeline",
  sync: "what carries lines in from an outside system",
  cleanup: "what undoes the finished steps of a run that was cancelled",
  runner: "what runs side effects and fires their runs' events",
  release: "what replays the recorded histories and moves the pin when nothing differs",
} as const satisfies Meanings;
const EDGES = {
  contains: edgeWord("the dependent has the other node as a part", [{ when: { stage: ["absent"] }, cause: "hole", weight: "note" }]),
  "instance-of": edgeWord("the dependent is one instance of the other node, its definition", [{ when: { stage: ["gone"] }, cause: "orphaned", weight: "impaired" }]),
  requires: edgeWord("the dependent cannot go on until the other node is done", [{ when: { stage: ["absent", "proposed", "open", "gone"] }, cause: "blocked", weight: "down" }], { through_successor: true }),
  // The node says what it is to bring about. Before it is there the node is not done, whatever its own events say.
  promises: edgeWord("the dependent is to bring the other node about, and is done only once that is done", [{ when: { stage: ["absent", "proposed", "open", "gone"] }, cause: "result-missing", weight: "note" }], { through_successor: true, done_with: true }),
  derives: edgeWord("the dependent was made from the other node", [
    { when: { stage: ["gone"] }, cause: "orphaned", weight: "impaired" },
    { when: { stage: ["proposed"] }, cause: "unsupported", weight: "note" },
  ], { link: "person" }),
  supersedes: edgeWord("the dependent takes the other node's place", [], { link: "person" }),
  on: edgeWord("the dependent is about the other node", [{ when: { stage: ["gone"] }, cause: "deprecated", weight: "note" }], { link: "person" }),
  relates: edgeWord("the two have to do with each other, and neither depends on the other", [], { link: "auto" }),
  // A bearer's end moves what inheres in it to gone. That is a move of the node and not a cause, so no line raises one.
  "inheres-in": edgeWord("the dependent exists only in the other node, its bearer", []),
  "member-of": edgeWord("the dependent belongs to the other node, an aggregate", []),
  // The run's kind gives this edge only once the run has failed, or its message got no answer in time and waits for a person.
  started: edgeWord("the other node is a run of a program that an event of the dependent started", [
    { when: { stage: ["open"] }, cause: "run-failed", weight: "impaired" },
    { when: { stage: ["proposed"] }, cause: "stale", weight: "impaired" },
  ]),
  "participates-in": edgeWord("the dependent takes part in the other node, a process", []),
} as const satisfies Readonly<Record<string, EdgeWord>>;

export type KernelCause = keyof typeof CAUSES;
export type KernelEdge = keyof typeof EDGES;
export type KernelSystem = keyof typeof SYSTEMS;

export const KERNEL_WORDS: readonly Word[] = [
  ...wordsOf("stage", STAGES), ...wordsOf("standing", STANDINGS), ...wordsOf("refusal-reason", REFUSAL_REASONS),
  ...wordsOf("refusal-rule", REFUSAL_RULES), ...wordsOf("principal", PRINCIPALS), ...wordsOf("cause", CAUSES),
  ...edgeWordsOf(EDGES), ...wordsOf("system", SYSTEMS),
];
