// What a message to a document component may say: a yes or a fill whose list of records is not one is refused by the
// guard, and never stops the machine. The message is untrusted, whoever sends it.
//   node packages/naive/src/engine/kinds/component-message-test.ts
//
// Who may act at all is in component-who-test.ts, which its build record locks, so these cases stand beside it.
import type { Actor, NodeState, StepCtx } from "../../../../statechart/src/machine.ts";
import { component, REGISTERED } from "./component.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown): void => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

const kind = REGISTERED[0]!;
const PERSON: Actor = { kind: "person", id: "a person", verified: true };
const AGENT: Actor = { kind: "agent", id: "an agent", session: null };
const PROJECTOR: Actor = { kind: "system", id: "projector" };
const ctx = (actor: Actor): StepCtx => ({ actor, at: "", override: null, party: () => false, admitted: false, depends: () => [] }) as unknown as StepCtx;

type Step = readonly [event: string, payload: unknown, actor: Actor];
const filled: Step = ["fill", { built_from: [{ record: "competitors/closed.json", sha256: "1".repeat(64) }] }, PROJECTOR];

/** Runs the steps in order from a new passage that code fills, and says where it ended and what the last step got. */
const run = (steps: readonly Step[]) => {
  let state: NodeState<string, unknown> = { s: "empty", data: { ...component.initial.data, made: "filled" }, causes: [] };
  let last = { held: false, refused: null as string | null };
  for (const [event, payload, actor] of steps) {
    const out = kind.stepRaw(state, event, payload, ctx(actor));
    state = out.to;
    last = { held: out.held, refused: out.refused?.rule ?? null };
  }
  return { s: state.s, ...last };
};

for (const saw of ["words", 7, {}, [null], [{ record: "competitors/closed.json" }], [{ sha256: "1".repeat(64) }]]) {
  for (const [who, actor] of [["an agent", AGENT], ["a person", PERSON]] as const) {
    const r = run([filled, ["approve", { saw }, actor]]);
    ok(`${who} who says they saw ${JSON.stringify(saw)} approves nothing`, r.s === "waiting" && !r.held && r.refused === "guard", r);
  }
}
for (const built_from of ["words", 7, {}, [null], [{ sha256: "1".repeat(64) }]]) {
  const r = run([["fill", { built_from }, PROJECTOR]]);
  ok(`nothing is filled from ${JSON.stringify(built_from)}`, r.s === "empty" && r.refused === "guard", r);
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
