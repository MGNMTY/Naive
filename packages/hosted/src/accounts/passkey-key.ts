// A passkey's public half as Better Auth keeps it (a COSE key, RFC 9052) and as a box holds it (SPKI). It is a map of small
// numbers to a number or to bytes, so what is read here is that and nothing else of CBOR.
import { createPublicKey } from "node:crypto";

/** The entries of a COSE key, or null for anything that is not one. */
const entriesOf = (cose: Buffer): ReadonlyMap<number, number | Buffer> | null => {
  let at = 0;
  const head = (): { major: number; value: number } => {
    const first = cose.readUInt8(at++), small = first & 31, size = small < 24 ? 0 : small === 24 ? 1 : small === 25 ? 2 : -1;
    if (size < 0) throw new RangeError("not a COSE key");
    at += size;
    return { major: first >> 5, value: size === 0 ? small : cose.readUIntBE(at - size, size) };
  };
  const item = (): number | Buffer => {
    const { major, value } = head();
    if (major === 0) return value;
    if (major === 1) return -1 - value;
    if (major !== 2 || at + value > cose.length) throw new RangeError("not a COSE key");
    return cose.subarray(at, at += value);
  };
  try {
    const { major, value: size } = head();
    if (major !== 5) return null;
    return new Map(Array.from({ length: size }, () => [item(), item()] as const).filter((e): e is readonly [number, number | Buffer] => typeof e[0] === "number"));
  } catch { return null; }
};

/** The same key as base64 of its SPKI DER bytes, or null for a kind of key passkeys are not made with here. */
export const spkiOf = (coseBase64: string): string | null => {
  const cose = entriesOf(Buffer.from(coseBase64, "base64")), text = (at: number): string => { const v = cose?.get(at); return Buffer.isBuffer(v) ? v.toString("base64url") : ""; };
  // 1 is the kind of key, 3 the algorithm: ES256, Ed25519 and RS256.
  const kind = `${String(cose?.get(1))}/${String(cose?.get(3))}`;
  const jwk = kind === "2/-7" ? { kty: "EC", crv: "P-256", x: text(-2), y: text(-3) }
    : kind === "1/-8" ? { kty: "OKP", crv: "Ed25519", x: text(-2) }
      : kind === "3/-257" ? { kty: "RSA", n: text(-1), e: text(-2) } : null;
  if (jwk === null) return null;
  try { return createPublicKey({ key: jwk, format: "jwk" }).export({ format: "der", type: "spki" }).toString("base64"); } catch { return null; }
};
