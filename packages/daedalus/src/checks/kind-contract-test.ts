// Breaks each rule of kind-contract.ts on copies, and reads the repository's contracts (EE-348).
import { test } from "node:test";
import assert from "node:assert/strict";
import type { MachineTable } from "../../../statechart/src/machine.ts";
import type { DecisionRead, KindContract, Located, World } from "./kind-contract.ts";
import { contractFindings, levelOf, shaOfTable, skeletonOf } from "./kind-contract.ts";
import { invariantsOf } from "./check-design-docs-contracts.ts";

const table: MachineTable = {
  states: [{ s: "open", stage: "open", absorbing: false }, { s: "done", stage: "done", absorbing: true }],
  events: [
    { kind: "close", class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, overridable: false, why: "x" },
    { kind: "touch", class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, overridable: false, why: "x" },
  ],
  moves: [{ from: "open", on: "close", to: "done", when: [] }],
  guards: [],
};
const world = (over: Partial<World> = {}): World => ({
  kinds: new Map([["thing", { id: "thing" as never, machine: shaOfTable(table) as never, table }]]),
  schemaKinds: new Set(["generated"]),
  invariants: new Set(["Safe"]),
  builds: new Set(["b1"]),
  decisions: new Map(),
  ...over,
});
const full = (over: Partial<KindContract> = {}): KindContract => ({
  kind: "thing",
  machine: { table },
  events: [{ kind: "close", payload: "thing", sender: "person" }, { kind: "touch", payload: "thing", sender: "code" }],
  invariants: [{ name: "safe", tla: "Safe", predicate: "safe()" }],
  operations: [{ name: "close", effect: "write", failures: [], idempotency_key: "act id", span: "thing.close", attributes: [] }],
  services: [{ service: "Files", methods: ["readText"], test_layer: "MemoryFs" }],
  records: [{ type: "thing", route: "r", writer: "1.1", owner: "1.1", version: 1, migration_from: null }],
  derived: [{ value: "v", formula: "f", examples: [{ inputs: 1, output: 2 }] }],
  fixtures: [{ path: "p", scenario: "s", end_state: "done" }],
  model_steps: [],
  time: { clock_reads: [], ordering_key: "seq", concurrent_writes: "one writer" },
  terms: ["thing"],
  scope: { paths: ["a.ts"], non_goals: [], prerequisites: ["b1"] },
  open: [],
  not_applicable: [{ item: 9, reason: "no model step" }],
  ...over,
});
const at = (c: KindContract, folder = "B1-levels-0-to-6"): Located => ({ file: `docs/master/${folder}/kinds/${c.kind}.json`, folder, contract: c, problem: null });
const gates = (fs: { gate: string; message: string }[]) => fs.map((f) => f.gate).sort();

test("a full contract has one finding: the code still opens an event to anyone", () => {
  const out = contractFindings([at(full())], world());
  assert.deepEqual(gates(out), ["contract-2"]);
  assert.match(out[0]!.message, /event touch of kind thing is open to anyone in the code/);
});
test("a registered kind with no contract, or two, fails item 14", () => {
  assert.ok(gates(contractFindings([], world())).includes("contract-14"));
  assert.ok(gates(contractFindings([at(full()), at(full(), "B2-the-element-contract-icom")], world())).includes("contract-14"));
});
test("a declared machine that differs from the registered one fails contract-machine", () => {
  const other = { ...table, guards: ["g"] };
  assert.ok(gates(contractFindings([at(full({ machine: { table: other } }))], world())).includes("contract-machine"));
});
test("an empty item needs an open line or a reason, and some items always apply", () => {
  assert.ok(gates(contractFindings([at(full({ terms: [] }))], world())).includes("contract-12"));
  const marked = contractFindings([at(full({ terms: [], not_applicable: [{ item: 12, reason: "none" }, { item: 9, reason: "x" }] }))], world());
  assert.ok(marked.some((f) => /always applies/.test(f.message)));
  const open = contractFindings([at(full({ terms: [], open: [{ item: 12, owner: "F-master" }] }))], world());
  assert.ok(open.some((f) => /item 12 \(terms\) is open/.test(f.message)));
});
test("a write with no idempotency key, a service with no test layer, an op with no span", () => {
  const c = full({
    operations: [{ name: "w", effect: "outside", failures: [], idempotency_key: null, span: "", attributes: [] }],
    services: [{ service: "S", methods: [], test_layer: "" }],
  });
  const g = gates(contractFindings([at(c)], world()));
  for (const x of ["contract-4", "contract-5", "contract-15"]) assert.ok(g.includes(x), x);
});
test("an invariant no model config lists, a missing prerequisite build, an owner below level 2", () => {
  const c = full({
    invariants: [{ name: "x", tla: "Nope", predicate: "p" }],
    scope: { paths: ["a"], non_goals: [], prerequisites: ["missing"] },
    records: [{ type: "thing", route: "r", writer: "1.1.1", owner: "1.1.1", version: 1, migration_from: null }],
  });
  const g = gates(contractFindings([at(c)], world()));
  for (const x of ["contract-3", "contract-13", "contract-6"]) assert.ok(g.includes(x), x);
});
test("two contracts with different writers of one record fail item 6", () => {
  const a = full();
  const b = full({ kind: "other", planned: "b1", machine: { table }, records: [{ type: "thing", route: "r", writer: "2.1", owner: "2.0", version: 1, migration_from: null }] });
  assert.ok(contractFindings([at(a), at(b)], world()).some((f) => /record thing has 2 writers/.test(f.message)));
});
test("an unregistered kind needs a planned build that exists", () => {
  const c = full({ kind: "new-thing" });
  assert.ok(contractFindings([at(c)], world()).some((f) => /names no planned build/.test(f.message)));
  assert.ok(!contractFindings([at(full({ kind: "new-thing", planned: "b1" }))], world()).some((f) => f.gate === "contract-14" && f.subject === "new-thing"));
});
test("the skeleton holds the machine and opens every item; a derived kind's events do not apply", () => {
  const s = skeletonOf({ id: "thing" as never, table }, null);
  assert.equal(s.open.length, 14);
  assert.equal(contractFindings([at(s)], world()).filter((f) => f.gate === "contract-machine").length, 0);
  const d = skeletonOf({ id: "d" as never, table: { ...table, events: [], moves: [] } }, null);
  assert.deepEqual(d.not_applicable.map((n) => n.item), [1, 2]);
});

// An event the code opens to anyone passes only on a decision in force that names that event of that kind's contract.
const CONTRACT = "docs/master/B1-levels-0-to-6/kinds/thing.json";
const opens = (target: string, over: Partial<DecisionRead> = {}): DecisionRead => ({
  id: "EE-900", status: "in-force", affects: [{ kind: "path", target, root: "repo", expect: "exists" }], ...over,
});
const cites = (sender: "code" | "model" | "person" | "outside", decision = "EE-900"): KindContract =>
  full({ events: [{ kind: "close", payload: "thing", sender: "person" }, { kind: "touch", payload: "thing", sender, decision }] });
const open = (c: KindContract, ...ds: DecisionRead[]): string[] =>
  contractFindings([at(c)], world({ decisions: new Map(ds.map((d) => [d.id, d])) })).map((f) => `${f.gate} ${f.message}`);
const refused = (out: string[], why: RegExp): void => {
  assert.equal(out.length, 1, out.join("\n"));
  assert.match(out[0]!, /^contract-2 event touch of kind thing is open to anyone in the code/);
  assert.match(out[0]!, why);
};

test("an open event passes when the contract names the model and a decision in force names the event", () => {
  assert.deepEqual(open(cites("model"), opens(`${CONTRACT}#touch`)), []);
});
test("an open event is refused when the contract cites no decision for it", () => {
  const c = full({ events: [{ kind: "close", payload: "thing", sender: "person" }, { kind: "touch", payload: "thing", sender: "model" }] });
  refused(open(c, opens(`${CONTRACT}#touch`)), /cites no decision/);
});
test("an open event is refused when the cited decision does not exist", () => {
  refused(open(cites("model", "EE-901"), opens(`${CONTRACT}#touch`)), /EE-901, which is not in docs\/decisions/);
});
test("an open event is refused when the cited decision is not in force or another decision replaces it", () => {
  const target = `${CONTRACT}#touch`;
  for (const status of ["superseded", "proposed", "withdrawn"]) refused(open(cites("model"), opens(target, { status })), new RegExp(`EE-900, which is ${status}`));
  refused(open(cites("model"), opens(target), { id: "EE-902", status: "in-force", supersedes: ["EE-900"] }), /EE-900, which EE-902 replaces/);
  refused(open(cites("model"), opens(target), { id: "EE-902", status: "in-force", affects: [{ kind: "decision", target: "EE-900", expect: "superseded" }] }), /EE-900, which EE-902 replaces/);
  assert.deepEqual(open(cites("model"), opens(target), { id: "EE-902", status: "proposed", supersedes: ["EE-900"] }), [], "a proposal replaces nothing yet");
});
test("an open event is refused when the decision is about another kind", () => {
  refused(open(cites("model"), opens("docs/master/B1-levels-0-to-6/kinds/other.json#touch")), /EE-900, whose affects does not name .*thing\.json#touch/);
});
test("an open event is refused when the decision covers another event of the same kind, or the kind and no event", () => {
  refused(open(cites("model"), opens(`${CONTRACT}#close`)), /whose affects does not name .*thing\.json#touch/);
  refused(open(cites("model"), opens(CONTRACT)), /whose affects does not name .*thing\.json#touch/);
  refused(open(cites("model"), opens(`${CONTRACT}#touch`, { affects: [{ kind: "path", target: `${CONTRACT}#touch`, root: "repo", expect: "absent" }] })), /whose affects does not name/);
});
test("an open event is refused when the contract does not name the model as its sender", () => {
  for (const sender of ["code", "outside"] as const) refused(open(cites(sender), opens(`${CONTRACT}#touch`)), new RegExp(`names ${sender} as its sender`));
});
test("an open event the contract gives to a person is refused, even with a decision", () => {
  refused(open(cites("person"), opens(`${CONTRACT}#touch`)), /names person as its sender/);
});
test("an open event is refused when the kind has two contracts, or the contract declares the event twice", () => {
  const ds = new Map([["EE-900", opens(`${CONTRACT}#touch`)]]);
  const two = contractFindings([at(cites("model")), at(cites("model"), "B2-the-element-contract-icom")], world({ decisions: ds }));
  assert.ok(two.some((f) => f.gate === "contract-2" && /has 2 contracts/.test(f.message)));
  const twice = cites("model");
  refused(open({ ...twice, events: [...twice.events, { kind: "touch", payload: "thing", sender: "person" }] }, opens(`${CONTRACT}#touch`)), /declares it 2 times/);
});
test("the product contracts cite their decision for the two events an agent may send, and no other", async () => {
  const { readFileSync } = await import("node:fs");
  const folder = "C2-2-products-apqc-2-0";
  for (const id of ["product", "product-capability"]) {
    const c = JSON.parse(readFileSync(new URL(`../../../../docs/master/${folder}/kinds/${id}.json`, import.meta.url), "utf8")) as KindContract;
    assert.deepEqual(c.events.map((e) => [e.kind, e.sender, e.decision]), [
      ["propose", "model", "EE-660"], ["build", "model", "EE-660"], ["launch", "person", undefined], ["retire", "person", undefined],
    ], id);
  }
});
test("levels and invariant names", () => {
  assert.equal(levelOf("1.0"), 1);
  assert.equal(levelOf("1.1"), 2);
  assert.equal(levelOf("1.1.1"), 3);
  assert.deepEqual(invariantsOf("INIT Init\nINVARIANT A\nINVARIANTS B\n  C \\* note\nNEXT Next\n"), ["A", "B", "C"]);
});
test("writing a skeleton never raises a count: a missing contract counts every item it leaves open, and anyone counts from the code", async () => {
  const { countsOf } = await import("./check-design-docs-baseline.ts");
  const before = countsOf(contractFindings([], world()));
  const after = countsOf(contractFindings([at(skeletonOf({ id: "thing" as never, table }, null))], world()));
  for (const [gate, subjects] of Object.entries(after)) for (const [s, n] of Object.entries(subjects)) assert.ok(n <= (before[gate]?.[s] ?? 0), `${gate} ${s}: ${n} after, ${before[gate]?.[s] ?? 0} before`);
  assert.equal(before["contract-2"]!["thing"], 2, "one for the item, one for the anyone event");
});
