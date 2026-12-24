// The build kit used as its callers use it.
//
//   node packages/kernel/test/apps/build-kit/walk.ts
//
// Simulated: the keys, what the checks report, and the publishing itself, which adds to a list.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { Effect, Layer } from "effect";
import { memory, nodeId, sign, start, type Signer } from "../../../src/index.ts";
import { build, buildKit, Registry } from "./app.ts";

const names = { ada: "act", scout: "draft", rover: "draft", sync: "observation" } as const;
const pairs = new Map(Object.keys(names).map((n) => [n, generateKeyPairSync("ed25519")]));
const who = (actor: keyof typeof names): Signer => ({ actor, as: names[actor], key: pairs.get(actor)!.privateKey });
const published: string[] = [];
const host = memory({
  source: "build-kit", signers: Object.entries(names).map(([actor, as]) => ({ actor, as, publicKey: pairs.get(actor)!.publicKey })),
  services: Layer.succeed(Registry, { put: (what) => Effect.sync(() => { published.push(what); }), has: (what) => Effect.sync(() => published.includes(what)) }),
});

const node = nodeId(build.id, "door");
const walk = Effect.gen(function* () {
  const { act, look } = yield* start(buildKit, host);
  /** One signed event, and the state the build is in after it. A refusal is told by its reason. */
  const say = Effect.fnUntraced(function* (actor: keyof typeof names, event: string, set: object, want: string) {
    const now = (yield* look()).node(node);
    const envelope = yield* sign(who(actor), { source: "build-kit", events: [{ node, event, set: { ...set }, seen: now?.seen ?? 0 }] });
    const got = yield* act(envelope).pipe(Effect.map((a) => a.outcome._tag), Effect.catch((e) => Effect.succeed(`${e._tag}: ${"message" in e ? e.message : ""}`)));
    const is = `${got}. The build is ${(yield* look()).node(node)?.s ?? "absent"}`;
    console.log(`${actor} ${event} ${JSON.stringify(set)}
   -> ${is}`);
    assert.ok(is.includes(want), `${actor} ${event}: ${want}`);
  });

  yield* say("ada", "cut", { spec: "the door" }, "moved. The build is ready");
  yield* say("scout", "claim", {}, "moved. The build is claimed");
  yield* say("rover", "claim", {}, "a claimed build has no claim");
  yield* say("rover", "amend", { held_by: "rover" }, "only claim writes held_by");
  yield* say("rover", "push", { head: "r1" }, "only scout, who claimed it, pushes");
  yield* say("scout", "push", { head: "s1" }, "moved. The build is claimed");
  yield* say("sync", "pass", { ran_on: "old" }, "the checks ran on another head than s1");
  yield* say("sync", "fail", { ran_on: "s1" }, "moved. The build is claimed");
  yield* say("scout", "merge", {}, "a claimed build has no merge");
  yield* say("scout", "push", { head: "s2" }, "moved. The build is claimed");
  yield* say("sync", "pass", { ran_on: "s2" }, "moved. The build is green");
  yield* say("rover", "merge", {}, "only scout, who claimed it, merges");
  const stops = Effect.map(look(), (v) => v.needing(Registry.key));
  assert.deepEqual(yield* stops, [{ node, on: "merge", program: "build-kit/Publish", run: null }]);
  console.log("while the registry is down, this build is not published");
  yield* say("scout", "merge", {}, "moved. The build is merged");
  const runs = Effect.map(look(), (v) => v.nodes("run").map((r) => r.s));
  const ended = yield* runs.pipe(Effect.tap(() => Effect.sleep("20 millis")), Effect.repeat({ until: (all) => all[0] === "done", times: 100 }));
  assert.deepEqual([ended, published, yield* stops], [["done"], [node], []]);
  console.log("the merge published it once, and its run is done");
});
await Effect.runPromise(Effect.scoped(walk));
