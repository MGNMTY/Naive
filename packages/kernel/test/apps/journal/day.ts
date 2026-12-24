// A day of the journal, for the checks that it runs on the runtime (app-test.ts): a model reads an entry under a grant,
// the grant is taken back, and ben is erased.
import { generateKeyPairSync } from "node:crypto";
import { Effect, Layer } from "effect";
import type { Signer } from "../../../src/index.ts";
import { aDay, says } from "../../../src/start/runs-on-the-runtime.ts";
import { journal } from "./app.ts";

const known = (actor: string, as: Signer["as"]) => { const pair = generateKeyPairSync("ed25519"); return { signer: { actor, as, key: pair.privateKey } satisfies Signer, public: { actor, as, publicKey: pair.publicKey } }; };
const ada = known("ada", "act"), ben = known("ben", "act"), reader = known("reader", "draft");
export default aDay({
  app: journal, signers: [ada.public, ben.public, reader.public], services: Layer.empty,
  live: Effect.fnUntraced(function* (m) {
    yield* says(m, ada.signer, "entry/1", "start", { words: "I missed my sister today." });
    yield* says(m, ada.signer, "grant/1", "give", { to: "reader", entries: ["entry/1"] });
    yield* says(m, reader.signer, "reading/1", "propose", { owner: "ada", entry: "entry/1", grant: "grant/1", element: "longing", amplitude: 0.7, quote: "missed my sister" });
    yield* says(m, ada.signer, "reading/1", "confirm");
    yield* says(m, ada.signer, "grant/1", "revoke");
    yield* says(m, ben.signer, "entry/2", "start", { words: "Ben's own day." });
    yield* says(m, ben.signer, "erasure/ben", "erase");
  }),
});
