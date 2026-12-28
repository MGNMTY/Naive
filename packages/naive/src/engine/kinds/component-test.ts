// The document component's machine, case by case, against the TLC-checked model it is written from. Who may fire each
// event is component-who-test.ts beside it.
//   node packages/naive/src/engine/kinds/component-test.ts
import { component, componentNode, transition, STATES, EVENTS, type ComponentData, type ComponentState } from "./component.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
const from = [{ record: "competitors/closed.json", sha256: "a".repeat(64) }];
const shown: ComponentData = { ...component.initial.data, built_from: from };

// The table itself, against the model's six states and the events that move them.
ok("the kind holds the six states of the model", JSON.stringify(Object.keys(component.states).sort()) === JSON.stringify([...STATES].sort()));
ok("the kind holds the events of the model", JSON.stringify(Object.keys(component.events).sort()) === JSON.stringify([...EVENTS].sort()));
ok("a held component is done and a stale one is open", component.states.held.stage === "done" && component.states.stale.stage === "open");
ok("a component's node is its activity and its own name", componentNode("1.1.1.1", "competitors") === "component/1.1.1.1#competitors", componentNode("1.1.1.1", "competitors"));

// Filling a passage from the records as they stand.
ok("an empty component is filled from a record and waits", transition("empty", "fill", "naive", { built_from: from }).to === "waiting");
ok("a stale component is filled again", transition("stale", "fill", "naive", { built_from: from }).to === "waiting");
ok("a component with no record behind it is not filled", transition("empty", "fill", "naive", { built_from: [] }).refused?.why.includes("nothing to fill it from") === true,
  transition("empty", "fill", "naive", { built_from: [] }));
ok("a held component is not filled again without a record moving first", transition("held", "fill", "naive", { built_from: from }).refused !== null);

// Approval: a person for what they read, Naive only within a limit, and an agent's yes a draft.
ok("a person approves what waits", transition("waiting", "approve", "person", { saw: from }, shown).to === "held");
ok("Naive with no limit does not approve, and is told why", transition("waiting", "approve-within-limit", "naive", {}, shown).refused?.why.includes("a limit the business set") === true,
  transition("waiting", "approve-within-limit", "naive", {}, shown));
ok("an agent's yes is held, and the component stays waiting for a person", JSON.stringify(transition("waiting", "approve", "agent", { saw: from }, shown)) === JSON.stringify({ to: "waiting", held: true, refused: null }),
  transition("waiting", "approve", "agent", { saw: from }, shown));
ok("nothing is approved before it is filled", transition("empty", "approve", "person", { saw: [] }).refused !== null);
ok("a yes taken back leaves it waiting", transition("held", "take-back", "person", {}, shown).to === "waiting");

// A record moving under it.
ok("a held component goes stale when a record it binds is written again", transition("held", "bound-record-changed", "naive", { record: "competitors/closed.json" }).to === "stale");
ok("a waiting component goes stale too", transition("waiting", "bound-record-changed", "naive", { record: "competitors/closed.json" }).to === "stale");
ok("an empty component has nothing to go stale", transition("empty", "bound-record-changed", "naive", { record: "competitors/closed.json" }).to === "empty");

// A computed component, and the stored kind a quarterly report is.
ok("a computed component is held with no approval", transition("derived", "compute", "naive", { built_from: from }, { made: "computed" }).to === "held");
ok("a computed component says the code computed it", component.reduce?.({ ...component.initial.data, made: "computed" }, { kind: "compute", payload: { built_from: from } }, "held").approval?.by === "code");
ok("a stored computation is not made stale by a later write", transition("held", "bound-record-changed", "naive", { record: "competitors/closed.json" }, { made: "stored" }).refused?.why.includes("stored as of the moment") === true);
ok("a live computation is", transition("held", "bound-record-changed", "naive", { record: "competitors/closed.json" }, { made: "computed" }).to === "stale");

// What a component prints on the graph.
const edges = (s: ComponentState, data: ComponentData) => component.produces?.of({ id: componentNode("1.1.1.1", "competitors"), s, data }) ?? [];
ok("a filled component binds the records it was built from, at the hash each had", JSON.stringify(edges("held", shown)) === JSON.stringify([{ kind: "naive:binds", on: "record/competitors/closed.json", pin: "a".repeat(64), at: "built_from" }]), edges("held", shown));
ok("a component built from nothing binds nothing", edges("empty", component.initial.data).length === 0);
{
  const after = component.reduce?.({ ...shown, approval: { by: "person", version: from } }, { kind: "bound-record-changed", payload: { record: "competitors/closed.json" } }, "stale");
  ok("a record that moved is remembered, and the yes is gone", JSON.stringify(after) === JSON.stringify({ ...shown, approval: null, changed: ["competitors/closed.json"] }), after);
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
