// The rules a kind gives its fields, asked by the door of every write: a worker keeps the role it was started as.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { none } from "../machine/kind-aspects.ts";
import type { Actor, FieldPath, FieldRules, Instant, KindId, NodeId, NodeKind, Parsed } from "../machine/machine.ts";
import type { Envelope } from "../ports/timeline.ts";
import { worldFrom, type Change } from "../reads/index.ts";
import { registryOf, type AnyKind } from "../registry/kind-registry.ts";
import { fieldsOf } from "./field-rules.ts";
import { judge } from "./judge.ts";

const f = (path: string) => path as FieldPath;
const person = { kind: "person" } as Actor, agent = { kind: "agent" } as Actor, system = { kind: "system" } as Actor;
const to = (set: Change["set"], ...removed: string[]): Change => ({ set, removed });
const said = (rules: FieldRules, data: unknown, change: Change, actor: Actor = person) => {
  const a = fieldsOf([rules], data, change, actor);
  return a.then === "refuse" ? `${a.rule}: ${a.why}` : a.then;
};

test("a frozen field stays as it was for a person too, also when a write takes it away", () => {
  const rules = { frozen: [f("role"), f("plan.id")] }, data = { role: "sales", plan: { id: "p1", note: "a" } };
  assert.equal(said(rules, data, to({ role: "finance" })), "frozen: role stays as it was");
  assert.equal(said(rules, data, to({}, "role")), "frozen: role stays as it was");
  assert.equal(said(rules, data, to({ plan: { id: "p2" } })), "frozen: plan.id stays as it was");
  assert.equal(said(rules, data, to({ role: "sales", plan: { id: "p1", note: "b" }, other: 1 })), "pass");
});

test("an append-only list grows at its end and keeps what it says", () => {
  const rules = { append_only: [f("evidence")] }, data = { evidence: [{ at: 1 }, { at: 2 }] };
  assert.equal(said(rules, data, to({ evidence: [{ at: 1 }, { at: 2 }, { at: 3 }] })), "pass");
  for (const change of [to({ evidence: [{ at: 1 }] }), to({ evidence: [{ at: 2 }, { at: 1 }] }), to({}, "evidence")]) assert.match(said(rules, data, change), /^append-only: evidence/);
});

test("a field that never widens may narrow, by the kind's own reading of what covers what", () => {
  const globs = { never_widens: [f("writes")], covers: (had: unknown, given: unknown) => given === had || (String(had).endsWith("/**") && String(given).startsWith(String(had).slice(0, -2))) };
  const data = { writes: ["campaigns/**", "notes/a.md"] };
  assert.equal(said(globs, data, to({ writes: ["campaigns/spring/**"] })), "pass");
  assert.equal(said(globs, data, to({}, "writes")), "pass");
  assert.equal(said(globs, data, to({ writes: ["campaigns/**", "finance/**"] })), "never-widens: writes never widens: finance/** is not in what it was given");
  assert.match(said({ never_widens: [f("writes")] }, data, to({ writes: ["campaigns/spring/**"] })), /^never-widens/);
});

test("a kind may read a never-widening field whole, so taking a list away that means everything when absent is a widening", () => {
  const list = (v: unknown) => (Array.isArray(v) ? v as string[] : null);
  const rules: FieldRules = { never_widens: [f("tools.ids")], wider: (field, had, given) => (field === "tools.ids" && list(had) && !list(given) ? ["every tool"] : (list(given) ?? []).filter((x) => list(had) && !list(had)!.includes(x))) };
  const data = { tools: { ids: ["bank", "crm"] } };
  assert.equal(said(rules, data, to({ tools: { ids: ["bank"] } })), "pass");
  assert.equal(said(rules, {}, to({ tools: { ids: ["bank"] } })), "pass");
  assert.equal(said(rules, data, to({ tools: { ids: ["bank", "ads"] } })), "never-widens: tools.ids never widens: ads is not in what it was given");
  for (const gone of [to({}, "tools"), to({ tools: {} })]) assert.equal(said(rules, data, gone), "never-widens: tools.ids never widens: every tool is not in what it was given");
});

test("a field only a person changes is held for one or refused, as the kind says, and a system's report is refused", () => {
  const rules = (a: "hold" | "refuse") => ({ person_only: { fields: [f("expires")], agent: a, refuse_rule: "grants-reach" as const } }), data = { expires: "2027-01-01" }, later = to({ expires: "2028-01-01" });
  assert.deepEqual([said(rules("hold"), data, later), said(rules("hold"), data, later, agent), said(rules("refuse"), data, later, agent)], ["pass", "hold", "grants-reach: only a person changes expires"]);
  assert.equal(said(rules("hold"), data, later, system), "grants-reach: only a person changes expires");
  assert.equal(said(rules("refuse"), data, to({ note: "x" }), agent), "pass");
});

type Fields = Readonly<Record<string, unknown>>;
const row = { refuse_rule: null, parse: (raw: unknown): Parsed<Fields> => ({ ok: true, value: raw as Fields }) } as const;
const worker: NodeKind<"absent" | "active" | "ended", Fields, { start: Fields; end: Fields; seen: Fields }> = {
  id: "worker" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, active: { stage: "open" }, ended: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: {} },
  events: {
    start: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "" }, end: { ...row, class: "act", by: { who: "anyone" }, agent: "hold", why: "" },
    seen: { ...row, class: "observation", by: { who: "system", id: "sync" }, agent: "refuse", refuse_rule: "wrong-party", why: "" },
  },
  moves: [{ from: "absent", on: "start", to: "active" }, { from: "active", on: "end", to: "ended" }, { from: "active", on: "seen", to: "same" }],
  reduce: (data, e) => ({ ...data, ...e.payload }),
  fields: { active: { frozen: [f("role")], person_only: { fields: [f("expires")], agent: "hold", refuse_rule: null } } },
};

test("the door asks them of a move, a change and a report, of the state before the write", async () => {
  const model = await Effect.runPromise(registryOf([{ product: "shop", words: [], kinds: [worker as unknown as AnyKind] }]));
  const W = "worker/w1" as NodeId, now = "2026-12-23T00:00:00.000Z" as Instant;
  const active = worldFrom(new Map([[W, { s: "active", data: { role: "sales" }, causes: [] }]]), model, now), none = worldFrom(new Map(), model, now);
  const sent = (event: string, change: Change, entryclass: Envelope["entryclass"] = "act", world = active) => {
    const v = judge({ entryclass, actor: entryclass === "observation" ? "sync" : "ada", events: [{ node: W, kind: "worker", event, seen: 1, override: null }] } as unknown as Envelope, [change], world, model);
    return v._tag === "Refuse" ? `${v.refusal.rule}: ${v.refusal.why}` : v.outcome._tag;
  };
  assert.equal(sent("start", to({ role: "finance" }), "act", none), "moved");
  for (const event of ["amend", "end"]) assert.equal(sent(event, to({ role: "finance" })), "frozen: worker/w1: role stays as it was", event);
  assert.match(sent("seen", to({ role: "finance" }), "observation"), /^frozen/);
  assert.match(sent("seen", to({ expires: "2028" }), "observation"), /^authority/);
  assert.deepEqual([sent("amend", to({ expires: "2028" }), "draft"), sent("amend", to({ expires: "2028" })), sent("amend", to({ note: "x" }), "draft")], ["held", "moved", "moved"]);
});
