// Not a test: holds one generated kind to a list of moves a test writes out by hand. The list is the oracle, so a row
// added to or lost from the schema's transitions block fails here even though the block and its kind still agree.
// Every ordered pair of states is asked as a person, as an agent and as Naive's own code.

import assert from "node:assert/strict";
import { BLOCKS } from "./blocks.ts";
import { REGISTERED } from "./index.ts";
import { ABSENT, recordAdmission, type ResolvedBlock } from "./record-kind.ts";

type Who = Parameters<typeof recordAdmission>[4];
const PERSON: Who = { kind: "person", id: "ada", verified: true };
const AGENT: Who = { kind: "agent", id: "an-agent", session: null };
const CODE: Who = { kind: "system", id: "runner" };

/** What the door answers when one record goes from one body to the next. */
export function ask(id: string, before: unknown, after: unknown, who: "person" | "agent" | "code"): ReturnType<typeof recordAdmission> {
  const block = BLOCKS.find((b) => b.kind === id), kind = [...REGISTERED].find(([k]) => String(k) === id)?.[1];
  assert.ok(block && kind, `${id} is not a kind`);
  return recordAdmission(block, kind, before, after, who === "person" ? PERSON : who === "agent" ? AGENT : CODE);
}

/** The least record that stands at a state: the status itself, or one item of the list the kind's parts sit in. */
export function at(id: string, state: string): Record<string, unknown> | null {
  if (state === ABSENT) return null;
  const b = BLOCKS.find((x) => x.kind === id) as ResolvedBlock;
  return b.list === null ? { id: "r-1", [b.at]: state } : { id: "r-1", [b.list]: [{ [b.part_id ?? "id"]: "p-1", [b.at]: state }] };
}

/**
 * Holds a kind to its moves, each written `from > to`, `!` after it when Naive's own code may make it too. Every other
 * pair is refused for everybody, and an agent makes none of them.
 */
export function holds(id: string, moves: readonly string[]): void {
  const b = BLOCKS.find((x) => x.kind === id);
  assert.ok(b, `${id} is not a kind`);
  const code = new Set(moves.filter((m) => m.endsWith("!")).map((m) => m.slice(0, -1)));
  const every = new Set(moves.map((m) => m.replace(/!$/, "")));
  const states = Object.keys(b.states);
  for (const from of states) for (const to of states) {
    if (from === to) continue;
    const move = `${from} > ${to}`, says = (who: "person" | "agent" | "code") => ask(id, at(id, from), at(id, to), who).then;
    assert.equal(says("person"), every.has(move) ? "pass" : "refuse", `${id}: a person, ${move}`);
    assert.equal(says("code"), !every.has(move) ? "refuse" : code.has(move) ? "pass" : "hold", `${id}: Naive's own code, ${move}`);
    assert.equal(says("agent"), every.has(move) ? "hold" : "refuse", `${id}: an agent, ${move}`);
  }
  for (const m of every) assert.ok(m.split(" > ").every((s) => states.includes(s)), `${id} has no states for ${m}`);
}
