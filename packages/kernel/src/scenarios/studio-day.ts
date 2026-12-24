// A month of the studio, for the checks that it runs on the runtime (studio-app-test.ts). It moves every kind there is.
import { generateKeyPairSync } from "node:crypto";
import { Effect, Layer } from "effect";
import { TestClock } from "effect/testing";
import type { Signer } from "../index.ts";
import { aDay, says } from "../start/runs-on-the-runtime.ts";
import { outside } from "./host.ts";
import { Bank, Mail, Site, studioApp } from "./studio-app.ts";

const pair = generateKeyPairSync("ed25519"), ada: Signer = { actor: "ada", as: "act", key: pair.privateKey };
export default aDay({
  app: studioApp, signers: [{ actor: "ada", as: "act", publicKey: pair.publicKey }],
  services: Layer.mergeAll(Layer.succeed(Site, outside()), Layer.succeed(Mail, outside()), Layer.succeed(Bank, outside())),
  live: Effect.fnUntraced(function* (m) {
    const say = (node: string, event: string, set = {}) => says(m, ada, node, event, set);
    yield* say("goal/spend", "set", { limit: 100 });
    yield* say("plan/site", "write", { text: "a site" });
    yield* say("plan/site", "agree");
    yield* say("plan/shop", "write", { text: "a shop", promises: ["plan/site"] });
    yield* say("launch/site", "draft", { plan: "plan/site", goal: "goal/spend", cost: 50 });
    yield* say("launch/site", "approve");
    yield* say("launch/site", "pay");
    yield* say("launch/late", "draft", { plan: "plan/shop", goal: "goal/spend", cost: 10 });
    yield* say("contact/ann", "meet", { name: "ann", with: ["ada"] });
    yield* say("client/bo", "note", { name: "bo", words: "likes blue" });
    yield* say("partner/shop", "know", { business: "shop" });
    yield* TestClock.adjust("31 days");
    yield* say("contact/ann", "complain", { text: "too slow" });
    yield* say("plan/site", "withdraw");
    yield* say("goal/spend", "change", { limit: 20 });
    yield* say("erasure/bo", "erase");
  }),
});
