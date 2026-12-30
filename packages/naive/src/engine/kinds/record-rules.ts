// The three rules every record kind's contract states about who moves it, asked of the door the router asks
// (admitWrite and admitRecord, platform/graph/admit.ts). Shared by the test each contract
// names as its fixture. Each test loads the decoders a business loads, ../agents/workers.ts, because this file's layer may not.
//
// Who may fire an event is read from the kind's contract (docs/master/<view>/kinds/<kind>.json) and never from the
// block under test, so an event the schema opens to somebody else fails here. The contract says `code` for both a draft
// Naive writes and a fact only one system reports. CODE_ALONE names the second, from the models' rows with who "system"
// (docs/master/D2-element-and-record-type-modules-in-effect/models/record-types/Commitment.tla and Run.tla). MIRRORED
// names the kinds that copy what an outside system of record says: every event of theirs, `create` too, is the
// connection's (Mirror.tla beside those two).
//
// Not covered: two writes at once, because the door judges one write and the router reads and writes around it.

import { test } from "node:test";
import assert from "node:assert/strict";
import type { Actor, SystemId } from "../../../../statechart/src/machine.ts";
import { admitRecord, admitWrite } from "../../platform/graph/admit.ts";
import { BLOCKS } from "./blocks.ts";
import { ABSENT, SAME } from "./record-kind.ts";

/** What the rules read of a contract. A test imports the JSON file, which types a sender as any string. */
export interface Contract { readonly kind: string; readonly events: readonly { readonly kind: string; readonly sender: string }[] }

const CODE_ALONE: Readonly<Record<string, SystemId>> = { settle: "naive:evidence", engage: "naive:evidence", decline: "naive:evidence", lapse: "clock", finish: "runner", fail: "runner" };
const MIRRORED: Readonly<Record<string, SystemId>> = { "benefit-claim": "sync", "benefit-enrollment": "sync" };

const PERSON: Actor = { kind: "person", id: "ada", verified: true };
const RUNNER: Actor = { kind: "system", id: "runner" };
const SYSTEMS: readonly Actor[] = [RUNNER, { kind: "system", id: "naive:evidence" }, { kind: "system", id: "naive:monitor" }, { kind: "system", id: "clock" }, { kind: "system", id: "sync" }];
const MODELS: readonly Actor[] = [{ kind: "agent", id: "an-agent", session: null }, { kind: "worker", id: "w-1", role: "a-role", token: null }];
const named = (a: Actor): string => `${a.kind} ${a.id}`;

export type Rule = "PersonOnly" | "AgentNeverMoves" | "SystemOnly";

function doorOf(contract: Contract) {
  const { kind } = contract, block = BLOCKS.find((b) => b.kind === kind);
  assert.ok(block, `${kind} has a lifecycle`);
  const states = Object.keys(block.states);
  const body = (s: string) => s === ABSENT ? null : { id: "n-1", [block.at]: s };
  const ask = (from: string, to: string, actor: Actor): string => {
    const said = admitRecord(block.record, body(from), body(to), actor);
    assert.ok(said, `the router finds a door for a ${block.record}`);
    return said.then;
  };
  /** What the door says when an agent's process sends the write under a person's name. */
  const asPretender = (from: string, to: string): string | undefined =>
    admitWrite(block.record, body(from), body(to), { actor: "person", acting: true, id: "ada" })?.then;
  const who = new Map(contract.events.map((e) => [e.kind, e.sender === "code" ? MIRRORED[kind] ?? CODE_ALONE[e.kind] ?? "naive" : e.sender] as const));
  const moves = block.moves.flatMap((m) => [m.from].flat().map((from) => {
    const by = who.get(m.on);
    assert.ok(by, `the contract of ${kind} declares ${m.on}`);
    return { from, on: m.on, to: m.to === SAME ? from : m.to, by };
  })).filter((m) => m.to !== m.from);
  // Two events between one pair of states: the door reads states and not event names, so the pair is open to whoever either lets in.
  const alone = moves.filter((m) => moves.every((o) => o.from !== m.from || o.to !== m.to || o.by === m.by));
  /** The states no move but one `by` allows enters. */
  const entered = (only: (by: string) => boolean) => states.filter((s) => moves.some((m) => m.to === s) && moves.every((m) => m.to !== s || only(m.by)));
  return { kind, states, ask, asPretender, moves, alone, entered };
}
const isSystem = (by: string): boolean => [CODE_ALONE, MIRRORED].flatMap((m) => Object.values(m)).some((s) => s === by);

const CASES: Readonly<Record<Rule, (contract: Contract) => void>> = {
  // Paired: Naive's own code makes the drafts the contract gives it, and a person makes every person's move.
  AgentNeverMoves: (contract) => {
    const { kind, states, ask, asPretender, moves } = doorOf(contract);
    for (const from of [ABSENT, ...states]) for (const to of states.filter((s) => s !== from)) {
      for (const model of MODELS) assert.notEqual(ask(from, to, model), "pass", `${named(model)} took a ${kind} from ${from} to ${to}`);
      assert.notEqual(asPretender(from, to), "pass", `an agent under a person's name took a ${kind} from ${from} to ${to}`);
    }
    for (const m of moves) assert.equal(ask(m.from, m.to, m.by === "person" ? PERSON : !isSystem(m.by) ? RUNNER : { kind: "system", id: m.by as SystemId }), "pass", `${m.on} from ${m.from} to ${m.to} by ${m.by}`);
  },
  PersonOnly: (contract) => {
    const { kind, ask, alone, entered } = doorOf(contract);
    const persons = alone.filter((m) => m.by === "person");
    assert.ok(persons.length > 0, `${kind} has a move that is a person's`);
    for (const m of persons) {
      assert.equal(ask(m.from, m.to, PERSON), "pass", `${m.on} from ${m.from} to ${m.to} by a person`);
      for (const other of [...MODELS, ...SYSTEMS]) assert.notEqual(ask(m.from, m.to, other), "pass", `${named(other)} fired ${m.on} on a ${kind} from ${m.from} to ${m.to}`);
    }
    // Written for the first time already in a person's state, the record skipped the person.
    for (const s of entered((by) => by === "person")) for (const other of [...MODELS, ...SYSTEMS]) {
      assert.notEqual(ask(ABSENT, s, other), "pass", `${named(other)} wrote a new ${kind} that is already ${s}`);
    }
  },
  SystemOnly: (contract) => {
    const { kind, ask, moves, alone, entered } = doorOf(contract);
    const systems = alone.filter((m) => isSystem(m.by));
    for (const m of systems) {
      assert.equal(ask(m.from, m.to, { kind: "system", id: m.by as SystemId }), "pass", `${m.on} from ${m.from} to ${m.to} by ${m.by}`);
      for (const other of [PERSON, ...MODELS, ...SYSTEMS.filter((s) => s.id !== m.by)]) assert.notEqual(ask(m.from, m.to, other), "pass", `${named(other)} fired ${m.on} on a ${kind} from ${m.from} to ${m.to}`);
    }
    for (const s of entered(isSystem)) assert.notEqual(ask(ABSENT, s, PERSON), "pass", `a person wrote a new ${kind} that is already ${s}`);
    // A kind whose contract keeps nothing for one system keeps nothing from a person either.
    if (systems.length === 0) for (const m of moves) assert.equal(ask(m.from, m.to, PERSON), "pass", `${m.on} from ${m.from} to ${m.to} is closed to a person, and the contract of ${kind} says no move is code's alone`);
  },
};

/** One test of one rule for one kind, named by the rule. */
export const provesRule = (rule: Rule, contract: Contract): void => { test(`${rule}: ${contract.kind}`, () => CASES[rule](contract)); };
