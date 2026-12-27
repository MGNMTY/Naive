// Who may fill, approve, take back and compute a passage of a document, case by case on the kind's own machine and,
// for a yes, at the door. The rules are in docs/master/B9-documents-and-snapshots/models/component/README.md.
//   node packages/naive/src/engine/kinds/component-who-test.ts
//
// Not proven here, because the door takes no component write yet: that a line of the timeline carries the name of the
// signed act, that the records' hashes are compared as the line is appended, and what survives a killed process.
import type { Actor, KindId, NodeId, NodeState, StepCtx } from "../../../../statechart/src/machine.ts";
import { actorFromCall, admit } from "../../platform/graph/admit.ts";
import { component, componentNode, REGISTERED, type BuiltFrom } from "./component.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown): void => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

const kind = REGISTERED[0]!;
const PERSON: Actor = { kind: "person", id: "a person", verified: true };
const AGENT: Actor = { kind: "agent", id: "an agent", session: null };
const WORKER: Actor = { kind: "worker", id: "a worker", role: "strategy-agent", token: null };
const PROJECTOR: Actor = { kind: "system", id: "projector" };
const DOOR: Actor = { kind: "system", id: "door" };

/** What the passage cites when the event arrives: nothing, a limit that is in force or was withdrawn, or a decision. */
type Cited = "nothing" | "limit in force" | "limit withdrawn" | "decision";
const cited: Record<Cited, readonly { readonly id: string; readonly stage: string }[]> = {
  nothing: [],
  "limit in force": [{ id: "limit/passages", stage: "done" }],
  "limit withdrawn": [{ id: "limit/passages", stage: "gone" }],
  decision: [{ id: "decision/prices", stage: "done" }],
};
const ctx = (actor: Actor, cites: Cited): StepCtx => ({
  actor, at: "", override: null, party: () => false, admitted: false,
  depends: (edge: string) => (edge === "naive:cites" ? cited[cites] : []),
}) as unknown as StepCtx;

const V1 = [{ record: "competitors/closed.json", sha256: "1".repeat(64) }];
const V2 = [{ record: "competitors/closed.json", sha256: "2".repeat(64) }];
type Step = readonly [event: string, payload: unknown, actor: Actor, cites?: Cited];
type Passage = { readonly made: "filled" | "computed" | "stored"; readonly only_a_person?: boolean };
type Seen = { readonly approval?: { readonly by: string; readonly version: readonly BuiltFrom[] } | null };

/** Runs the steps in order from a new passage, and says where it ended and what the last step got. */
const run = (passage: Passage, steps: readonly Step[]) => {
  let state: NodeState<string, unknown> = { s: passage.made === "filled" ? "empty" : "derived", data: { ...component.initial.data, ...passage }, causes: [] };
  let last = { held: false, refused: null as string | null, why: "" };
  for (const [event, payload, actor, cites = "nothing"] of steps) {
    const out = kind.stepRaw(state, event, payload, ctx(actor, cites));
    state = out.to;
    last = { held: out.held, refused: out.refused?.rule ?? null, why: out.refused?.why ?? "" };
  }
  const approval = (state.data as Seen).approval ?? null;
  return { s: state.s, by: approval?.by ?? null, version: approval?.version ?? null, ...last };
};
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const FILLED: Passage = { made: "filled" }, COMPUTED: Passage = { made: "computed" };
const filled: Step = ["fill", { built_from: V1 }, PROJECTOR];
const again: Step = ["fill", { built_from: V2 }, PROJECTOR];
const moved: Step = ["bound-record-changed", { record: "competitors/closed.json" }, PROJECTOR];
const yes: Step = ["approve", { saw: V1 }, PERSON];
const taken: Step = ["take-back", {}, PERSON];

// Who fills a passage. Nobody types one: code makes it from the records.
for (const [who, actor] of [["an agent", AGENT], ["a person", PERSON], ["the door", DOOR]] as const) {
  const r = run(FILLED, [["fill", { built_from: V1 }, actor]]);
  ok(`${who} does not fill a passage`, r.s === "empty" && r.refused === "authority", r);
}
{ const r = run(FILLED, [filled]); ok("the projector fills it from a record, and it waits", r.s === "waiting", r); }
{ const r = run(FILLED, [["fill", { built_from: [{ record: "made/up.json" }] }, PROJECTOR]]); ok("a record with no hash is not a record to fill from", r.s === "empty" && r.refused === "guard", r); }
{ const r = run(COMPUTED, [["compute", { built_from: V1 }, PROJECTOR], moved, again]); ok("a computed passage that went stale is not filled", r.s === "stale" && r.refused === "guard", r); }

// Who approves it: a person, for the version they read.
{ const r = run(FILLED, [filled, yes]); ok("a person approves, and the approval names the version they were shown", r.s === "held" && r.by === "person" && same(r.version, V1), r); }
{
  const two = [...V1, { record: "competitors/open.json", sha256: "3".repeat(64) }];
  const r = run(FILLED, [["fill", { built_from: two }, PROJECTOR], ["approve", { saw: [...two].reverse() }, PERSON]]);
  ok("the order the records were read in does not matter", r.s === "held", r);
  const one = run(FILLED, [["fill", { built_from: two }, PROJECTOR], yes]);
  ok("a yes that names some of the records it shows is not a yes to all of them", one.s === "waiting" && one.refused === "guard", one);
}
{ const r = run(FILLED, [filled, moved, again, yes]); ok("a person's yes to the first version does not approve the second", r.s === "waiting" && r.refused === "guard" && r.why.includes("made again since you read it"), r); }
{ const r = run(FILLED, [filled, moved, yes]); ok("a person's yes to a passage whose record moved is refused", r.s === "stale" && r.refused === "no-row", r); }
{ const r = run(FILLED, [filled, ["approve", {}, PERSON]]); ok("a yes that names no version is refused", r.s === "waiting" && r.refused === "guard", r); }

// An agent's yes is a draft for a person, whatever the message says.
for (const [who, actor] of [["an agent's", AGENT], ["a worker's", WORKER]] as const) {
  const r = run(FILLED, [filled, ["approve", { saw: V1 }, actor]]);
  ok(`${who} yes is held for a person`, r.s === "waiting" && r.held && r.by === null, r);
}
{ const r = run(FILLED, [filled, ["approve", { saw: V1, by: "naive", within_limit: true }, AGENT]]); ok("an agent that says it is within the limit is not", r.s === "waiting" && r.held && r.by === null, r); }
{ const r = run(FILLED, [filled, ["approve", { saw: V1, by: "a person" }, AGENT]]); ok("an agent that writes a person's name has not approved in it", r.s === "waiting" && r.held && r.by === null, r); }
{
  // At the door itself: a call by an agent acting under a person's name is the agent's.
  const node: NodeId = componentNode("1.1.1.1", "competitors");
  const waiting = kind.stepRaw({ s: "empty", data: component.initial.data, causes: [] }, "fill", { built_from: V1 }, ctx(PROJECTOR, "nothing")).to;
  const at = (actor: Actor) => admit({
    intents: [{ node, kind: "approve", payload: { saw: V1 } }], states: new Map([[node, waiting]]),
    actor, at: "" as never, override: null, unverified_counts: true,
  }, new Map([["component" as KindId, kind]]));
  ok("the door holds an agent's yes made under a person's name as a draft", at(actorFromCall("person", true, "a person")).then === "hold", at(actorFromCall("person", true, "a person")));
  ok("the door passes the person's own yes", at(actorFromCall("person", false, "a person")).then === "pass", at(actorFromCall("person", false, "a person")));
}

// Naive approves alone only within a limit the business set.
const alone = (cites: Cited): Step => ["approve-within-limit", {}, DOOR, cites];
{ const r = run(FILLED, [filled, alone("limit in force")]); ok("Naive approves within a limit in force, and the approval says it was Naive and which version", r.s === "held" && r.by === "naive" && same(r.version, V1), r); }
for (const cites of ["nothing", "limit withdrawn", "decision"] as const) {
  const r = run(FILLED, [filled, alone(cites)]);
  ok(`Naive does not approve a passage that cites ${cites === "nothing" ? "nothing" : `a ${cites}`}`, r.s === "waiting" && r.refused === "guard", r);
}
{ const r = run(FILLED, [filled, ["approve-within-limit", {}, AGENT, "limit in force"]]); ok("an agent does not use Naive's limit itself", r.s === "waiting" && r.refused === "authority", r); }
{ const r = run({ made: "filled", only_a_person: true }, [filled, alone("limit in force")]); ok("no limit covers a passage the law leaves to a person", r.s === "waiting" && r.refused === "guard", r); }
{ const r = run({ made: "filled", only_a_person: true }, [filled, yes]); ok("a person approves a passage the law leaves to a person", r.s === "held" && r.by === "person", r); }

// A yes can be taken back, and Naive does not give it again.
{ const r = run(FILLED, [filled, yes, taken]); ok("a person takes a yes back, and it waits again", r.s === "waiting" && r.by === null, r); }
{ const r = run(FILLED, [filled, yes, ["take-back", {}, AGENT]]); ok("an agent does not take a yes back", r.s === "held" && r.refused === "authority", r); }
{ const r = run(FILLED, [filled, yes, taken, alone("limit in force")]); ok("Naive does not approve again the version a person took back", r.s === "waiting" && r.refused === "guard", r); }
{ const r = run(FILLED, [filled, yes, taken, yes]); ok("a person may approve it again", r.s === "held" && r.by === "person", r); }
{ const r = run(FILLED, [filled, yes, taken, moved, again, alone("limit in force")]); ok("Naive may approve the next version", r.s === "held" && same(r.version, V2), r); }

// Who computes a passage. Nobody approves arithmetic, and nobody but code does it.
for (const [who, actor] of [["an agent", AGENT], ["a person", PERSON], ["the door", DOOR]] as const) {
  const r = run(COMPUTED, [["compute", { built_from: V1 }, actor]]);
  ok(`${who} does not compute a passage`, r.s === "derived" && r.refused === "authority", r);
}
{ const r = run(COMPUTED, [["compute", { built_from: V1 }, PROJECTOR]]); ok("the projector computes it, and it stands with no approval", r.s === "held" && r.by === "code", r); }
{ const r = run(COMPUTED, [["compute", { built_from: V1 }, PROJECTOR], taken]); ok("a computed passage has no yes to take back", r.s === "held" && r.refused === "guard", r); }
{ const r = run(FILLED, [filled, moved, ["compute", { built_from: V2 }, PROJECTOR]]); ok("a filled passage never goes round its approval by being computed", r.s === "stale" && r.refused === "guard", r); }
{ const r = run(COMPUTED, [["compute", { built_from: V1, pin: true }, PROJECTOR], moved]); ok("a caller cannot have the figures stored by asking: the passage's definition says so", r.s === "stale", r); }
{ const r = run({ made: "stored" }, [["compute", { built_from: V1 }, PROJECTOR], moved]); ok("figures the definition stores stay as they were", r.s === "held" && r.refused === "guard", r); }

// The message is untrusted, so one that is not a list of records is refused and never stops the machine.
for (const saw of ["words", 7, {}, [null], [{ record: "competitors/closed.json" }], [{ sha256: "1".repeat(64) }]]) {
  for (const [who, actor] of [["an agent", AGENT], ["a person", PERSON]] as const) {
    const r = run(FILLED, [filled, ["approve", { saw }, actor]]);
    ok(`${who} who says they saw ${JSON.stringify(saw)} approves nothing`, r.s === "waiting" && !r.held && r.refused === "guard", r);
  }
}
for (const built_from of ["words", 7, {}, [null], [{ sha256: "1".repeat(64) }]]) {
  const r = run(FILLED, [["fill", { built_from }, PROJECTOR]]);
  ok(`nothing is filled from ${JSON.stringify(built_from)}`, r.s === "empty" && r.refused === "guard", r);
}

for (const e of kind.table.events) ok(`the event ${e.kind} is open to one party and not to anyone`, e.by.who !== "anyone", e.by.who);

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
