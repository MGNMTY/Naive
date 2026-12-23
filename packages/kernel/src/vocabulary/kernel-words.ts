/**
 * The kernel's own words (EE-498, EE-519, EE-525). A word is here only when every product needs it with the same
 * meaning. A product's word is declared in the product's package, under the product's prefix.
 */
import type { EdgeRule, Group, Word } from "./word.ts";

const group = (g: Exclude<Group, "edge">, words: Readonly<Record<string, string>>): readonly Word[] =>
  Object.entries(words).map(([word, means]) => ({ group: g, word, means, life: { s: "active" } }));
const edge = (word: string, means: string, raises: EdgeRule["raises"], rest: Partial<Omit<EdgeRule, "raises">> = {}): Word =>
  ({ group: "edge", word, means, life: { s: "active" }, rule: { raises, level_slack: null, link: "declared-only", acyclic: true, ...rest } });

export const KERNEL_WORDS: readonly Word[] = [
  ...group("stage", {
    absent: "the node has no event yet",
    proposed: "somebody put the node forward and nobody has agreed it",
    open: "the node is agreed and not finished",
    done: "the node finished as it was meant to",
    gone: "the node ended and does not come back",
  }),
  ...group("standing", {
    sound: "no cause at all",
    note: "a cause to read, which stops nothing",
    impaired: "a cause that makes the node less than it should be",
    down: "a cause that stops the node",
  }),
  ...group("refusal-reason", {
    "door-elsewhere": "the act has its own door, and this is not it",
    "person-originates": "only a person may be the one who starts it",
    "grants-reach": "the act would widen what somebody may do",
    "wrong-party": "the act belongs to a party the actor is not",
  }),
  ...group("refusal-rule", {
    "no-event": "the kind has no such event",
    "no-row": "the kind has no row for the event in the state the node is in",
    guard: "a condition of the row does not hold",
    authority: "the actor may not fire the event",
    "no-end": "the event sets off done events that never settle",
    "extension-off": "the kind belongs to a product this executable model has not enabled",
    "draft-answered": "the held draft was answered already",
    "id-reused": "the envelope's id is on the timeline over other signed bytes",
    "subject-moved": "the node moved after the signer read it",
    "unknown-kind": "the executable model has no such kind",
    unsigned: "the envelope has no signature the door can check",
    "key-inactive": "the key that signed is retired, revoked or not yet active",
    "word-retired": "the line uses a word that is retired",
    "too-large": "the envelope is over the size limit",
    "rate-limited": "the sender is over the rate limit",
    "replay-differs-same-version": "a release replays a recorded history differently and declares no new version",
  }),
  ...group("principal", {
    person: "a human being, signed in",
    agent: "a program that acts for a person",
    system: "a part of the executable model itself",
  }),
  ...group("cause", {
    upstream: "something the node depends on is impaired",
    blocked: "something the node requires is not done",
    stale: "something the node pinned has moved past the pin",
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
  }),
  edge("contains", "the dependent has the other node as a part", [{ when: { stage: ["absent"] }, cause: "hole", weight: "note" }]),
  edge("instance-of", "the dependent is one instance of the other node, its definition", [{ when: { stage: ["gone"] }, cause: "orphaned", weight: "impaired" }]),
  edge("requires", "the dependent cannot go on until the other node is done", [{ when: { stage: ["absent", "proposed", "open"] }, cause: "blocked", weight: "down" }]),
  edge("derives", "the dependent was made from the other node", [
    { when: { stage: ["gone"] }, cause: "orphaned", weight: "impaired" },
    { when: { stage: ["proposed"] }, cause: "unsupported", weight: "note" },
  ], { link: "person" }),
  edge("supersedes", "the dependent takes the other node's place", [], { link: "person" }),
  edge("on", "the dependent is about the other node", [{ when: { stage: ["gone"] }, cause: "deprecated", weight: "note" }], { link: "person" }),
  edge("relates", "the two have to do with each other, and neither depends on the other", [], { link: "auto" }),
  // A bearer's end moves what inheres in it to gone. That is a move of the node and not a cause, so no line raises one.
  edge("inheres-in", "the dependent exists only in the other node, its bearer", []),
  edge("member-of", "the dependent belongs to the other node, an aggregate", []),
  edge("participates-in", "the dependent takes part in the other node, a process", []),
  ...group("system", {
    clock: "business time, which fires timers",
    door: "the one place a line is admitted",
    projector: "what writes records and tables from the timeline",
    sync: "what carries lines in from an outside system",
    cleanup: "what undoes the finished steps of a run that was cancelled",
    runner: "what runs side effects and fires their runs' events",
    release: "what replays the recorded histories and moves the pin when nothing differs",
  }),
];
