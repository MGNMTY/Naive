// Daedalus, as an application of the kernel: builds that one agent claims at a time, a check that reports, and a merge
// that publishes. This is all it hands over, and walk.ts uses it.
import { Context, type Effect } from "effect";
import { app, does, guard, none, product, program, type FieldPath, type Instant, type KindId, type NodeKind } from "../../../src/index.ts";

/** Where a merged build is published. */
export class Registry extends Context.Service<Registry, { readonly put: (what: string) => Effect.Effect<void>; readonly has: (what: string) => Effect.Effect<boolean> }>()("build-kit/Registry") {}
const Publish = program("build-kit/Publish", Registry);
type Build = { readonly spec?: string; readonly held_by?: string; readonly head?: string; readonly ran_on?: string };
type Events = { cut: { spec: string }; claim: object; push: { head: string }; pass: { ran_on: string }; fail: { ran_on: string }; merge: object; lapse: object };
const asIs = <P,>() => (raw: unknown) => ({ ok: true, value: raw as P }) as const;
const day = 86_400_000;
export const build: NodeKind<"absent" | "ready" | "claimed" | "green" | "merged", Build, Events> = {
  id: "build" as KindId, source: "events",
  visibility: none("public-to-box"),
  states: {
    absent: { stage: "absent" }, ready: { stage: "open" }, green: { stage: "open" }, merged: { stage: "done", absorbing: true },
    claimed: { stage: "open", timers: [{ timer: "quiet", fires: "lapse", due: (at) => new Date(Date.parse(at) + day).toISOString() as Instant }] },
  },
  initial: { s: "absent", data: {} },
  events: {
    cut: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person agrees a build's spec", parse: asIs() },
    claim: { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, sets: ["held_by"], why: "anyone claims a build nobody holds", parse: asIs() },
    push: { class: "act", by: { who: "party", field: "held_by" as FieldPath }, agent: "refuse", refuse_rule: "wrong-party", sets: ["head"], why: "only {held_by}, who claimed it, pushes", parse: asIs() },
    pass: { class: "observation", by: { who: "system", id: "sync" }, agent: "refuse", refuse_rule: "wrong-party", why: "the checks say so", parse: asIs() },
    fail: { class: "observation", by: { who: "system", id: "sync" }, agent: "refuse", refuse_rule: "wrong-party", why: "the checks say so", parse: asIs() },
    merge: { class: "act", by: { who: "party", field: "held_by" as FieldPath }, agent: "refuse", refuse_rule: "wrong-party", why: "only {held_by}, who claimed it, merges", parse: asIs() },
    lapse: { class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "a claim with no push for a day lapses", parse: asIs() },
  },
  moves: [
    { from: "absent", on: "cut", to: "ready" }, { from: "ready", on: "claim", to: "claimed" }, { from: "claimed", on: "lapse", to: "ready" },
    { from: ["claimed", "green"], on: "push", to: "claimed" }, { from: "claimed", on: "pass", to: "green", when: ["this-head"] }, { from: "claimed", on: "fail", to: "same", when: ["this-head"] },
    { from: "green", on: "merge", to: "merged" },
  ],
  guards: { "this-head": guard({}, (c) => ((c.payload as { ran_on: string }).ran_on === c.state.data.head ? null : `the checks ran on another head than ${c.state.data.head}`)) },
  // The holder is who the door proved signed the claim, never a name the claim carries.
  reduce: (data, e, _, { by }) => (e.kind === "lapse" ? { spec: data.spec } : e.kind === "claim" ? { ...data, held_by: by.id } : { ...data, ...e.payload }),
  effects: [{ on: "merge", program: Publish, bound: { seconds: 30 }, undo: "reversible", approval: "none" }],
};

export const buildKit = app({
  products: [product("build-kit", [build])],
  programs: [does(Publish, ({ node }, step) => step({ name: "publish", run: Registry.use((r) => r.put(node)), happened: Registry.use((r) => r.has(node)), undo: "stays" }))],
});
