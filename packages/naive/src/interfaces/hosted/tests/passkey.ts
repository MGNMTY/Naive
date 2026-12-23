// A passkey in this process, for tests: it answers as an authenticator does, with whichever kind of key, and can be told to
// answer wrongly in one part. A real browser's passkey is used in packages/hosted/tests.
import { createHash, generateKeyPairSync, type KeyObject, sign } from "node:crypto";
import { type Assertion, challengeOf, type Site, type Statement } from "../approval.ts";

export const SITE: Site = { origin: "https://naive.example", passkeyDomain: "naive.example" };

export interface Passkey {
  /** Its public half, base64 of its SPKI DER bytes, as a box holds it. */
  readonly publicKey: string;
  /** Its answer when its person touches it for a statement. */
  readonly touched: (statement: Statement, wrong?: { readonly type?: string; readonly origin?: string; readonly crossOrigin?: boolean; readonly domain?: string; readonly flags?: number }) => Assertion;
}
const pairOf = (kind: "P-256" | "Ed25519" | "RSA"): { publicKey: KeyObject; privateKey: KeyObject } =>
  kind === "P-256" ? generateKeyPairSync("ec", { namedCurve: "prime256v1" }) : kind === "RSA" ? generateKeyPairSync("rsa", { modulusLength: 2048 }) : generateKeyPairSync("ed25519");

export const softPasskey = (kind: "P-256" | "Ed25519" | "RSA" = "P-256"): Passkey => {
  const { publicKey, privateKey } = pairOf(kind);
  return {
    publicKey: publicKey.export({ format: "der", type: "spki" }).toString("base64"),
    touched: (statement, wrong = {}) => {
      const client = Buffer.from(JSON.stringify({ type: wrong.type ?? "webauthn.get", challenge: challengeOf(statement), origin: wrong.origin ?? SITE.origin, crossOrigin: wrong.crossOrigin ?? false }));
      // The domain's hash, then flags: 1 is a touch and 4 is that the person was checked. The last four bytes count uses.
      const data = Buffer.concat([createHash("sha256").update(wrong.domain ?? SITE.passkeyDomain).digest(), Buffer.from([wrong.flags ?? 5, 0, 0, 0, 1])]);
      const bytes = Buffer.concat([data, createHash("sha256").update(client).digest()]);
      return { client_data: client.toString("base64url"), authenticator_data: data.toString("base64url"), signature: sign(kind === "Ed25519" ? null : "sha256", bytes, privateKey).toString("base64url") };
    },
  };
};
