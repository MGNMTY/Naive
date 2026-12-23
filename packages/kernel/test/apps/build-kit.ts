// Daedalus, as an application of the kernel: builds that one agent claims at a time, a check that reports, and a merge
// that publishes. It imports the kernel's one way in and nothing else of it.
import { generateKeyPairSync } from "node:crypto";
import { Effect, Layer } from "effect";
import { act, localModel, look, nodeId, perform, program, sign, type AnyKind, type FieldPath, type Instant, type KindId, type NodeKind, type Signer } from "../../src/index.ts";

const Publish = program("build-kit/Publish");
type Build = { readonly spec?: string; readonly held_by?: string; readonly head?: string; readonly ran_on?: string };
type Events = { cut: { spec: string }; claim: object; push: { head: string }; pass: { ran_on: string }; fail: { ran_on: string }; merge: object; lapse: object };
const asIs = <P,>() => (raw: unknown) => ({ ok: true, value: raw as P }) as const;
const day = 86_400_000;
const build: NodeKind<"absent" | "ready" | "claimed" | "green" | "merged", Build, Events> = {
  id: "build" as KindId, source: "events",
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
  guards: { "this-head": (c) => ((c.payload as { ran_on: string }).ran_on === c.state.data.head ? null : `the checks ran on another head than ${c.state.data.head}`) },
  // The holder is who the door proved signed the claim, never a name the claim carries.
  reduce: (data, e, _, { by }) => (e.kind === "lapse" ? { spec: data.spec } : e.kind === "claim" ? { ...data, held_by: by.id } : { ...data, ...e.payload }),
  effects: [{ on: "merge", program: Publish, bound: { seconds: 30 }, undo: "reversible", approval: "none" }],
};

const names = { ada: "act", scout: "draft", rover: "draft", sync: "observation" } as const;
const pairs = new Map(Object.keys(names).map((n) => [n, generateKeyPairSync("ed25519")]));
const who = (actor: keyof typeof names): Signer => ({ actor, as: names[actor], key: pairs.get(actor)!.privateKey });
const published: string[] = [];
const model = localModel({
  source: "build-kit",
  products: [{ product: "build-kit", words: [], kinds: [build as unknown as AnyKind] }],
  signers: Object.entries(names).map(([actor, as]) => ({ actor, as, publicKey: pairs.get(actor)!.publicKey })),
  programs: perform(Publish, (key, step) => step({ name: "publish", run: Effect.sync(() => { published.push(key.node); }), happened: Effect.sync(() => published.includes(key.node)), undo: "stays" })),
});

const node = nodeId(build.id, "door");
const say = Effect.fnUntraced(function* (actor: keyof typeof names, event: string, set = {}) {
  const now = (yield* look()).node(node);
  const envelope = yield* sign(who(actor), { source: "build-kit", events: [{ node, event, set, seen: now?.seen ?? 0 }] });
  const got = yield* act(envelope).pipe(Effect.map((a) => a.outcome._tag), Effect.catch((e) => Effect.succeed(`${e._tag}: ${"message" in e ? e.message : ""}`)));
  console.log(`${actor} ${event} ${JSON.stringify(set)}\n   -> ${got}. The build is ${(yield* look()).node(node)?.s ?? "absent"}`);
});
const walk = Effect.gen(function* () {
  yield* say("ada", "cut", { spec: "the door" });
  yield* say("scout", "claim");
  yield* say("rover", "claim");
  yield* say("rover", "amend", { held_by: "rover" });
  yield* say("rover", "push", { head: "r1" });
  yield* say("scout", "push", { head: "s1" });
  yield* say("sync", "pass", { ran_on: "old" });
  yield* say("sync", "fail", { ran_on: "s1" });
  yield* say("scout", "merge");
  yield* say("scout", "push", { head: "s2" });
  yield* say("sync", "pass", { ran_on: "s2" });
  yield* say("rover", "merge");
  yield* say("scout", "merge");
  yield* Effect.sleep("300 millis");
  const end = yield* look();
  console.log("runs:", end.nodes("run").map((r) => [r.s, r.data["key"]]), "published:", published);
});
await Effect.runPromise(walk.pipe(Effect.provide(model)));
