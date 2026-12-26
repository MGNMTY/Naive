// The document component's machine, case by case, against the TLC-checked model it is written from.
//   node packages/naive/src/engine/kinds/component-test.ts
import { component, componentNode, transition, STATES, EVENTS, type ComponentState } from "./component.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
const from = [{ record: "competitors/closed.json", sha256: "a".repeat(64) }];

// The table itself, against the model's six states and four events.
ok("the kind holds the six states of the model", JSON.stringify(Object.keys(component.states).sort()) === JSON.stringify([...STATES].sort()));
ok("the kind holds the four events of the model", JSON.stringify(Object.keys(component.events).sort()) === JSON.stringify([...EVENTS].sort()));
ok("a held component is done and a stale one is open", component.states.held.stage === "done" && component.states.stale.stage === "open");
ok("a component's node is its activity and its own name", componentNode("1.1.1.1", "competitors") === "component/1.1.1.1#competitors", componentNode("1.1.1.1", "competitors"));

// Filling a passage from the records as they stand.
ok("an empty component is filled from a record and waits", transition("empty", "fill", "agent", { built_from: from }).to === "waiting");
ok("a stale component is filled again", transition("stale", "fill", "agent", { built_from: from }).to === "waiting");
ok("a component with no record behind it is not filled", transition("empty", "fill", "agent", { built_from: [] }).refused?.why.includes("nothing to fill it from") === true,
  transition("empty", "fill", "agent", { built_from: [] }));
ok("a held component is not filled again without a record moving first", transition("held", "fill", "agent", { built_from: from }).refused !== null);

// Approval: a person always, Naive only where the business's limit says it may.
ok("a person approves what waits", transition("waiting", "approve", "person", { by: "a person" }).to === "held");
ok("Naive approves within the limit it was given", transition("waiting", "approve", "agent", { by: "naive", within_limit: true }).to === "held");
ok("Naive outside its limit does not approve, and is told why", transition("waiting", "approve", "agent", { by: "naive" }).refused?.why.includes("the business's limit says it may") === true,
  transition("waiting", "approve", "agent", { by: "naive" }));
ok("a component Naive may not approve stays waiting for a person", transition("waiting", "approve", "agent", { by: "naive" }).to === "waiting");
ok("nothing is approved before it is filled", transition("empty", "approve", "person", { by: "a person" }).refused !== null);

// A record moving under it.
ok("a held component goes stale when a record it binds is written again", transition("held", "bound-record-changed", "agent").to === "stale");
ok("a waiting component goes stale too", transition("waiting", "bound-record-changed", "agent").to === "stale");
ok("an empty component has nothing to go stale", transition("empty", "bound-record-changed", "agent").to === "empty");

// A computed component, and the stored kind a quarterly report is.
ok("a computed component is held with no approval", transition("derived", "compute", "agent", { built_from: from }).to === "held");
ok("a computed component says the code computed it", component.reduce?.({ approved_by: null, built_from: [], changed: [], pinned: false }, { kind: "compute", payload: { built_from: from } }, "held").approved_by === "code");
ok("a stored computation records that its figures were pinned", component.reduce?.({ approved_by: null, built_from: [], changed: [], pinned: false }, { kind: "compute", payload: { built_from: from, pin: true } }, "held").pinned === true);
ok("a live computation is not pinned", component.reduce?.({ approved_by: null, built_from: [], changed: [], pinned: false }, { kind: "compute", payload: { built_from: from } }, "held").pinned === false);

// The guard that keeps a quarterly report's figures standing, which the model checks as NothingHeldOnAMovedFact.
const pinned = { s: "held" as ComponentState, data: { approved_by: "code", built_from: from, changed: [], pinned: true }, causes: [] };
const live = { s: "held" as ComponentState, data: { approved_by: "code", built_from: from, changed: [], pinned: false }, causes: [] };
const guard = component.guards?.["not-pinned"];
ok("a stored computation is not made stale by a later write", guard?.({ state: pinned, payload: null, actor: { kind: "system", id: "projector" }, at: "" as never, depends: () => [] }) !== null);
ok("a live computation is", guard?.({ state: live, payload: null, actor: { kind: "system", id: "projector" }, at: "" as never, depends: () => [] }) === null);

// What a component prints on the graph.
ok("a filled component binds the records it was built from, at the hash each had", JSON.stringify(component.produces?.of({ id: componentNode("1.1.1.1", "competitors"), s: "held", data: { approved_by: "a person", built_from: from, changed: [], pinned: false } }).map((e) => e.kind)) === JSON.stringify(["naive:binds"]));
ok("a component built from nothing binds nothing", component.produces?.of({ id: componentNode("1.1.1.1", "competitors"), s: "empty", data: { approved_by: null, built_from: [], changed: [], pinned: false } }).length === 0);
ok("a record that moved is remembered", JSON.stringify(component.reduce?.({ approved_by: "a person", built_from: from, changed: [], pinned: false }, { kind: "bound-record-changed", payload: { record: "competitors/closed.json" } }, "stale")) === JSON.stringify({ approved_by: null, built_from: from, changed: ["competitors/closed.json"], pinned: false }));

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
