// The idea slot kind (EE-279, EE-300): a reading lands as unconfirmed, only a person confirms, sets or clears a slot,
// and a reading never overwrites a confirmed slot, for a person too.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect, Exit } from "effect";
import { runSync } from "../../core/effect/run.ts";
import type { IdeaProfile } from "../../records/types/records.d.ts";
import { actOnSlot, readingId, type ActInput } from "../idea.ts";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import { REGISTERED } from "./index.ts";
import { CONFIRMED_STANDS, EVENTS, LINES, STATUSES, slotStatus, transition } from "./idea-slot.ts";

const sure = { source: "inferred", confidence: 0.8, words: "avocados near Austin" } as const;

test("the table breaks no rule of the machine", () => {
  assert.ok(REGISTERED.has("idea-slot" as never));
  assert.deepEqual(kindProblems(REGISTERED).filter((p) => p.startsWith("idea-slot")), []);
});

test("a reading lands as unconfirmed, and a later reading replaces it", () => {
  assert.equal(transition("empty", "read", "agent", sure).to, "unconfirmed");
  assert.deepEqual(transition("unconfirmed", "read", "agent", sure), { to: "unconfirmed", refused: null });
});

test("an inferred reading quotes its words, and one below the no line is not kept", () => {
  assert.equal(transition("empty", "read", "agent", { source: "inferred", confidence: 0.8 }).refused?.rule, "guard");
  const low = transition("empty", "read", "agent", { ...sure, confidence: LINES.no - 0.01 });
  assert.equal(low.to, "empty");
  assert.match(low.refused?.why ?? "", /too unsure/);
  assert.equal(transition("empty", "read", "agent", { source: "person", confidence: 1 }).to, "unconfirmed");
});

test("only a person confirms, sets or clears: an agent is refused, never held", () => {
  for (const [from, event] of [["unconfirmed", "confirm"], ["empty", "set"], ["unconfirmed", "set"], ["confirmed", "clear"]] as const) {
    const agent = transition(from, event, "agent");
    assert.equal(agent.to, from);
    assert.equal(agent.refused?.refuse_rule, "person-originates");
    assert.equal(transition(from, event, "person").refused, null);
  }
  assert.equal(transition("unconfirmed", "confirm", "person").to, "confirmed");
  assert.equal(transition("confirmed", "clear", "person").to, "empty");
});

test("a reading never overwrites a confirmed slot, for a person too", () => {
  for (const by of ["agent", "person"] as const) {
    const r = transition("confirmed", "read", by, sure);
    assert.equal(r.to, "confirmed");
    assert.equal(r.refused?.why, CONFIRMED_STANDS);
  }
});

test("an empty slot has nothing to confirm", () => {
  assert.equal(transition("empty", "confirm", "person").refused?.rule, "no-row");
});

test("the machine is total over every state, event and actor", () => {
  for (const s of STATUSES) for (const e of EVENTS) for (const by of ["agent", "person"] as const) {
    const r = transition(s, e, by, sure);
    assert.ok(STATUSES.includes(r.to));
    if (r.refused) assert.equal(r.to, s);
  }
});

test("the profile's bytes name the state", () => {
  assert.equal(slotStatus(undefined), "empty");
  assert.equal(slotStatus({}), "unconfirmed");
  assert.equal(slotStatus({ confirmed: false }), "unconfirmed");
  assert.equal(slotStatus({ confirmed: true }), "confirmed");
});

// The rules of docs/master/B5-needs-amendments-and-the-membership-test/kinds/idea-slot.json at the profile on disk,
// through the act every command of `naive idea` makes.
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);

/** A workspace that holds p-1's idea and no profile yet. */
const workspace = () => {
  const ws = mkdtempSync(join(tmpdir(), "idea-slot-"));
  mkdirSync(join(ws, "people/p-1/ideas"), { recursive: true });
  writeFileSync(join(ws, "naive-workspace.json"), JSON.stringify({ schema: "everything-ecosystem", name: "W", ventures: [] }));
  writeFileSync(join(ws, "people/p-1/ideas/avocados.json"), JSON.stringify({ id: "avocados", text: "Avocados near Austin", captured: "2026-12-01", status: "open" }));
  const file = join(ws, "people/p-1/ideas/avocados.profile.json");
  const bytes = (): string | null => (existsSync(file) ? readFileSync(file, "utf8") : null);
  return {
    bytes,
    slot: () => (JSON.parse(bytes() ?? '{"slots":{}}') as IdeaProfile).slots.problem,
    /** What the act did: the state the slot moved to, or the refusal's tag and rule. */
    act: (o: Omit<ActInput, "idea" | "slot">): string => {
      // A confirm names the reading the person was shown, which is the one the slot holds.
      const shown = o.event === "confirm" ? (JSON.parse(bytes() ?? '{"slots":{}}') as IdeaProfile).slots.problem : undefined;
      const e = runSync(Effect.exit(actOnSlot(ws, { idea: "avocados", slot: "problem", ...(shown ? { reading: readingId(shown) } : {}), ...o })));
      if (Exit.isSuccess(e)) return e.value.provenance === null ? `${e.value.to}, nothing written` : e.value.to;
      const f = Exit.findErrorOption(e);
      return f._tag === "Some" ? `${f.value._tag} ${f.value._tag === "Refused" ? f.value.rule : ""}` : "died";
    },
  };
};
const judge = { id: "idea-slots" };
const reading = { event: "read", value: "local avocados are scarce", words: "avocados near Austin", confidence: 0.8, agent: judge } as const;

test("ConfirmedByPerson: a slot is confirmed only by the person whose idea it is, and an agent, a stranger and nobody are refused", () => {
  const w = workspace();
  assert.equal(w.act(reading), "unconfirmed");
  const before = w.bytes();
  assert.equal(w.act({ event: "confirm", by: "p-1", agent: judge }), "Refused person-originates");
  assert.equal(w.act({ event: "set", value: "mine", by: "p-1", agent: judge }), "Refused person-originates");
  assert.equal(w.act({ event: "confirm", by: "p-2" }), "Refused person-only");
  assert.equal(w.act({ event: "set", value: "theirs", by: "p-2" }), "Refused person-only");
  assert.equal(w.act({ event: "confirm" }), "Refused person-only");
  assert.equal(w.bytes(), before, "a refused act writes nothing");
  assert.equal(w.act({ event: "read", value: "in the person's name", source: "person", confidence: 1, agent: judge }), "unconfirmed");
  assert.equal(w.slot()?.confirmed, undefined, "words an agent wrote down as the person's still wait for the person");

  assert.equal(w.act({ event: "confirm", by: "p-1" }), "confirmed");
  assert.deepEqual([w.slot()?.confirmed, w.slot()?.confirmed_by], [true, "p-1"]);
  const once = w.bytes();
  assert.equal(w.act({ event: "confirm", by: "p-1" }), "confirmed, nothing written");
  assert.equal(w.bytes(), once);
  const stated = workspace();
  assert.equal(stated.act({ event: "set", value: "stated", by: "p-1" }), "confirmed");
  assert.equal(stated.slot()?.confirmed_by, "p-1");
});

test("ConfirmedByPerson: a process marked as an agent does not confirm by naming the person", () => {
  const w = workspace();
  assert.equal(w.act(reading), "unconfirmed");
  process.env.MENTURA_ACTOR_ID = "strategy-agent";
  try { assert.equal(w.act({ event: "confirm", by: "p-1" }), "Refused person-originates"); } finally { Reflect.deleteProperty(process.env, "MENTURA_ACTOR_ID"); }
  assert.equal(w.slot()?.confirmed, undefined);
  assert.equal(w.act({ event: "confirm", by: "p-1" }), "confirmed");
});

test("InferredQuotesWords: an inferred reading with no words of the person's is refused, and one that quotes them is kept with them", () => {
  const w = workspace();
  for (const words of [undefined, "", "   "]) {
    assert.equal(w.act({ ...reading, words }), "Refused idea-slot-guard");
    assert.equal(w.act({ ...reading, words, source: "inferred", confidence: 1 }), "Refused idea-slot-guard");
  }
  assert.equal(w.bytes(), null, "nothing is written for a slot nobody quoted");
  assert.equal(w.act(reading), "unconfirmed");
  assert.deepEqual([w.slot()?.source, w.slot()?.words], ["inferred", "avocados near Austin"]);
  assert.equal(w.act({ ...reading, value: "a guess", words: undefined }), "Refused idea-slot-guard");
  assert.equal(w.slot()?.value, "local avocados are scarce", "a later reading with no words does not replace the one that quotes them");
  assert.equal(w.act({ event: "confirm", by: "p-1" }), "confirmed");
  assert.equal(w.slot()?.words, "avocados near Austin", "the words stay behind the slot the person confirmed");
  assert.equal(workspace().act({ ...reading, words: undefined, source: "person" }), "unconfirmed", "what the person said themselves needs no quote");
});

test("KeptReadingSureEnough: an inferred reading below 0.3 is not kept, and one at 0.3 is", () => {
  const w = workspace();
  for (const confidence of [0.2999, 0, -1, 1.01, Number.NaN, undefined]) assert.equal(w.act({ ...reading, confidence }), "Refused idea-slot-guard", String(confidence));
  assert.equal(w.bytes(), null, "the slot stays empty");
  assert.equal(w.act({ ...reading, confidence: 0.3 }), "unconfirmed");
  assert.equal(w.slot()?.confidence, 0.3);
  assert.equal(w.act({ ...reading, confidence: 1, value: "surer" }), "unconfirmed");
  assert.equal(w.act({ ...reading, confidence: 0.1, value: "a guess" }), "Refused idea-slot-guard");
  assert.equal(w.slot()?.value, "surer", "an unsure reading does not replace a sure one");
  assert.equal(workspace().act({ ...reading, confidence: 0.1, source: "person" }), "unconfirmed", "the line is for what a model inferred");
});
