#!/usr/bin/env node
// Each reason on a decision says who gave it, and Naive writes that, never the one who sends the reason
// (naive-design/one-check-for-a-persons-word, agreed by Torian). The cases go through the doors a decision has: propose,
// approve, roll back and a plain write through the router.
//
//   node packages/naive/src/interfaces/tests/reason-giver-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { approve, propose, rollback, type ReasonInput } from "../../engine/decisions.ts";
import { call } from "../../router/router.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failed++; };
for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k);

type Giver = { kind: string; id?: string };
type Kept = { claim: string; given_by?: Giver };
type Decision = { reasons?: Kept[]; provenance?: { reasons?: Kept[] } };
const ws = mkdtempSync(join(tmpdir(), "reason-giver-")), dir = join(ws, "v");
const AGENT: Giver = { kind: "agent", id: "strategy-agent" }, TORIAN: Giver = { kind: "person", id: "Torian" }, ANA: Giver = { kind: "person", id: "Ana" };
const reason = (claim: string, given_by?: Giver): ReasonInput => ({ kind: "for", claim, ...(given_by ? { given_by } : {}) } as ReasonInput);
const file = (id: string) => join(dir, "decisions", `${id}.decision.json`);
/** The decision as it stands, or an empty one when a door refused to file it. */
const read = (id: string): Decision => existsSync(file(id)) ? JSON.parse(readFileSync(file(id), "utf8")) as Decision : {};
const says = (reasons: Kept[] | undefined, claim: string): string => JSON.stringify(reasons?.find((r) => r.claim === claim)?.given_by ?? null);
const is = (who: Giver): string => JSON.stringify(who);
const proposed = (id: string, reasons: ReasonInput[]) => propose(dir, { id, question: "Which way?", answer: "this way", reasons }, { agentId: "strategy-agent" });
const approved = (id: string, by: string, reasons?: ReasonInput[], answer = "this way") => approve(dir, id, { by, answer, ...(reasons ? { reasons } : {}) });
/** One write of the whole decision through the router, as it stands with these reasons. */
const written = (id: string, reasons: ReasonInput[], person?: string, more: object = {}) => call({ venture: "v", workspace: ws, route: `decisions/${id}`, action: "write", input: { ...read(id), reasons, ...more },
  ...(person ? { actor: "person", provenance: { agent: { id: person } } } : { actor: "agent", actor_id: "strategy-agent" }) });

try {
  const made = spawnSync(process.execPath, [new URL("../../engine/init-venture.ts", import.meta.url).pathname, dir, "v"], { cwd: ws, encoding: "utf8" });
  if (made.status !== 0) throw new Error(made.stderr);
  writeFileSync(join(dir, "people/people.json"), JSON.stringify({ venture: "v", mode: "team", people: [{ id: "founder", name: "Torian", role: "founder" }, { id: "ana", name: "Ana", role: "co-founder" }] }));

  const first = proposed("one", [reason("cheaper")]);
  expect("an agent's reason says the agent gave it", first.ok && says(read("one").reasons, "cheaper") === is(AGENT), first.ok ? read("one") : first);

  const claimed = proposed("two", [reason("cheaper", TORIAN)]);
  expect("an agent that says a person gave its reason is written down as the one who gave it", claimed.ok && says(read("two").reasons, "cheaper") === is(AGENT), claimed.ok ? read("two") : claimed);

  const plain = approved("one", "Torian");
  expect("a person who approves an agent's reason and says nothing of it did not give it", plain.ok && says(read("one").reasons, "cheaper") === is(AGENT), plain.ok ? read("one") : plain);

  const own = approved("two", "Torian", [reason("faster"), reason("cheaper")]);
  const two = read("two");
  expect("a person's own reason says they gave it, also in the agent's words", own.ok && says(two.reasons, "faster") === is(TORIAN) && says(two.reasons, "cheaper") === is(TORIAN), own.ok ? two : own);
  expect("the reasons frozen into the approval say the same", says(two.provenance?.reasons, "faster") === is(TORIAN) && says(two.provenance?.reasons, "cheaper") === is(TORIAN), two.provenance);

  proposed("five", [reason("cheaper")]);
  const forged = approved("five", "Ana", [reason("simpler", TORIAN)]);
  expect("a person cannot give a reason in another person's name", forged.ok && says(read("five").reasons, "simpler") === is(ANA), forged.ok ? read("five") : forged);

  proposed("three", [reason("cheaper")]);
  const byAna = await written("three", [reason("cheaper"), reason("safer")], "Ana");
  expect("a reason a person writes through the router is theirs, and the agent's beside it stays the agent's", says(read("three").reasons, "safer") === is(ANA) && says(read("three").reasons, "cheaper") === is(AGENT), [byAna, read("three")]);
  const taken = await written("three", [reason("cheaper", ANA), reason("safer", ANA), reason("bigger", ANA)]);
  const three = read("three");
  expect("an agent that writes the record cannot make its reasons a person's", says(three.reasons, "cheaper") === is(AGENT) && [is(AGENT), "null"].includes(says(three.reasons, "bigger")), [taken, three]);
  expect("and it does not take a person's reason for its own", says(three.reasons, "safer") === is(ANA), three);

  proposed("six", [reason("cheaper")]);
  const held = await written("six", [reason("cheaper"), reason("quicker")], undefined, { status: "decided", provenance: { drafted_by: AGENT, approved_by: "Torian", approved_at: "2026-12-26T09:00:00Z", phase: "discovery", wording: "approved", via: "cli" } });
  const yes = spawnSync(process.execPath, [new URL("../cli/mentura.ts", import.meta.url).pathname, "accept", "decisions/six", "--by", "Torian", "--confirm", "decisions/six", "--venture", "v", "--workspace", ws], { cwd: ws, encoding: "utf8" });
  expect("a reason in an agent's draft stays the agent's when a person accepts the draft", held.ok && yes.status === 0 && says(read("six").reasons, "quicker") === is(AGENT), [held, yes.stderr, read("six")]);

  proposed("four", [reason("cheaper")]);
  approved("four", "Torian", [reason("faster")]);
  approved("four", "Ana", [reason("bolder")], "that way");
  const back = rollback(dir, "four", 1, { by: "Ana" });
  expect("a version a person goes back to keeps who gave each reason", back.ok && says(read("four").reasons, "faster") === is(TORIAN) && says(read("four").reasons, "cheaper") === is(AGENT), back.ok ? read("four") : back);
} finally { rmSync(ws, { recursive: true, force: true }); }
console.log(failed ? `\n${failed} failing` : "\nall passing");
process.exit(failed ? 1 : 0);
