// A passkey made of code, for attacks a browser would never send: a wrong page, no check of the person, words it was not asked.
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";

export type Twist = { readonly origin?: string; readonly domain?: string; readonly challenge?: string; readonly personChecked?: boolean };
const b64 = (b: Buffer): string => b.toString("base64url");

export const softPasskey = (origin: string) => {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" }), { x, y } = publicKey.export({ format: "jwk" }), id = b64(randomBytes(16));
  /** The public half as WebAuthn keeps it (COSE, RFC 9053): an ES256 key and its point. */
  const cose = Buffer.concat([Buffer.from("a5010203262001215820", "hex"), Buffer.from(x!, "base64url"), Buffer.from("225820", "hex"), Buffer.from(y!, "base64url")]);
  return {
    id, publicKey: cose.toString("base64"),
    signs: (challenge: string, twist: Twist = {}) => {
      const client = Buffer.from(JSON.stringify({ type: "webauthn.get", challenge: twist.challenge ?? challenge, origin: twist.origin ?? origin, crossOrigin: false }));
      const data = Buffer.concat([createHash("sha256").update(twist.domain ?? new URL(origin).hostname).digest(), Buffer.from([twist.personChecked === false ? 0x01 : 0x05]), Buffer.alloc(4)]);
      const signature = sign("sha256", Buffer.concat([data, createHash("sha256").update(client).digest()]), privateKey);
      return { id, rawId: id, type: "public-key", clientExtensionResults: {}, response: { clientDataJSON: b64(client), authenticatorData: b64(data), signature: b64(signature) } };
    },
  };
};
