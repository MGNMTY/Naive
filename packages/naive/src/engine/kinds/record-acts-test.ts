// The acts of every kind generated from a record schema, ruled on by the door's own function (recordAdmission): a
// person's act by an agent is held or refused and leaves the record where it was, a person's own act moves it, a
// system's event moves it only for that system, and nothing leaves an absorbing state. The 15-item kind contracts
// (EE-348, docs/master/<view>/kinds/<kind>.json) name this file as the fixture of those kinds.
//
// Not covered, because the schemas still open them (contract gate 2): an agent firing an event whose `by` is anyone.
//
//   node packages/naive/src/engine/kinds/record-acts-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import type { Actor, SystemId } from "../../../../statechart/src/machine.ts";
import { BLOCKS } from "./blocks.ts";
import { ABSENT, recordAdmission, SAME, type ResolvedBlock } from "./record-kind.ts";
import { REGISTERED } from "./index.ts";
import { type Contract, provesRule } from "./record-rules.ts";
import "../agents/workers.ts"; // the decoders a business loads

const person: Actor = { kind: "person", id: "ada", verified: true };
const agent: Actor = { kind: "agent", id: "an-agent", session: null };
const worker: Actor = { kind: "worker", id: "w-1", role: "a-role", token: null };
const system = (id: SystemId): Actor => ({ kind: "system", id });

const put = (path: string, value: unknown, inside: Record<string, unknown> = {}): Record<string, unknown> => {
  const [head = "", ...rest] = path.split(".");
  return { ...inside, [head]: rest.length ? put(rest.join("."), value) : value };
};
/** The least body that claims a state: the status at its path, inside its list when the kind is a part of a record. */
const claiming = (b: ResolvedBlock, state: string): Record<string, unknown> =>
  b.list === null ? put(b.at, state, { id: "n-1" }) : put(b.list, [put(b.at, state, { [b.part_id ?? "id"]: "p-1" })], { id: "n-1" });

/** Every row that changes the status of a written record, one per from state. */
const rows = (b: ResolvedBlock) => b.moves.flatMap((m) => (Array.isArray(m.from) ? m.from : [m.from]).map((from) => ({ from, on: m.on, to: m.to })))
  .filter((m) => m.from !== ABSENT && m.to !== SAME && m.to !== m.from);
/** The rows that decide a from and to pair alone: with two events between one pair the door picks one, so neither says who may. */
const only = (b: ResolvedBlock) => rows(b).filter((m) => rows(b).filter((x) => x.from === m.from && x.to === m.to).length === 1);

const KINDS = new Map([...REGISTERED].map(([id, k]) => [String(id), k]));
const ask = (b: ResolvedBlock, from: string, to: string, actor: Actor) => {
  const kind = KINDS.get(b.kind);
  assert.ok(kind, `${b.kind} is not registered`);
  return recordAdmission(b, kind, claiming(b, from), claiming(b, to), actor).then;
};

test("every generated kind is asked at least one act", () => {
  assert.ok(BLOCKS.length > 0);
  for (const b of BLOCKS) assert.ok(rows(b).length > 0, `${b.kind} has no row that changes its state`);
});

for (const b of BLOCKS) test(b.kind, () => {
  for (const m of only(b)) {
    const by = b.events[m.on]?.by, at = `${b.kind}: ${m.on} from ${m.from} to ${m.to}`;
    if (by === "person") {
      assert.equal(ask(b, m.from, m.to, person), "pass", `${at} by a person`);
      for (const who of [agent, worker]) assert.notEqual(ask(b, m.from, m.to, who), "pass", `${at} by ${who.kind}`);
    } else if (by === "code-or-person") {
      assert.equal(ask(b, m.from, m.to, person), "pass", `${at} by a person`);
      for (const who of [agent, worker]) assert.notEqual(ask(b, m.from, m.to, who), "pass", `${at} by ${who.kind}`);
    } else if (typeof by === "object" && "system" in by) {
      assert.equal(ask(b, m.from, m.to, system(by.system)), "pass", `${at} by ${by.system}`);
      const other = system(by.system === "clock" ? "naive:monitor" : "clock");
      for (const who of [person, agent, worker, other]) assert.notEqual(ask(b, m.from, m.to, who), "pass", `${at} by ${who.kind} ${who.id}`);
    }
  }
  const states = Object.keys(b.states);
  for (const from of states.filter((s) => b.states[s]?.absorbing)) for (const to of states) {
    if (to !== from) assert.notEqual(ask(b, from, to, person), "pass", `${b.kind}: ${from} is absorbing and reached ${to}`);
  }
});

// The rules as each kind's contract states them, for every contract that names this file as its fixture. Above, what may
// happen is read from the block, so a block opened to an agent would pass; here it is read from the contract.
const HERE = "packages/naive/src/engine/kinds/record-acts-test.ts";
const MASTER = new URL("../../../../../docs/master/", import.meta.url);
type Listed = Contract & { readonly invariants: readonly { readonly tla: string }[]; readonly fixtures: readonly { readonly path: string }[] };
const contracts = readdirSync(MASTER, { recursive: true, encoding: "utf8" })
  .filter((f) => /(^|\/)kinds\/[^/]+\.json$/.test(f)).sort()
  .map((f) => JSON.parse(readFileSync(new URL(f, MASTER), "utf8")) as Listed)
  .filter((c) => c.fixtures.some((f) => f.path === HERE));
for (const rule of ["PersonOnly", "AgentNeverMoves", "SystemOnly"] as const) {
  const asked = contracts.filter((c) => c.invariants.some((i) => i.tla === rule));
  test(`${rule}: some contract asks this file for it`, () => assert.ok(asked.length > 0));
  for (const contract of asked) provesRule(rule, contract);
}
