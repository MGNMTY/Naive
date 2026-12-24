// A read asked over HTTP, signed as RFC 9421 says (HTTP Message Signatures), so any language that signs an act can ask.
// The signature covers the method, the path and the query, so a question one person asked is good for no other, and
// `tag` names the model, so it is good at no other door. It holds for a minute.

import { sign as signature } from "node:crypto";
import { Clock, Effect } from "effect";
import type { Time } from "./look.ts";
import type { Signer } from "./sign.ts";

const COVERS = '("@method" "@path" "@query")';
const tagOf = (source: string): string => `kernel/read/${encodeURIComponent(source)}`;
/** What a read's signature is over: RFC 9421's signature base. Pure. */
export const readBase = (path: string, query: string, params: string): Uint8Array =>
  Buffer.from(`"@method": GET\n"@path": ${path}\n"@query": ${query || "?"}\n"@signature-params": ${params}`);

/** What a read says before anyone checks who signed it. */
export interface Asked { readonly actor: string; readonly created: number; readonly params: string; readonly signature: Uint8Array }
const INPUT = /^([a-z][a-z0-9_.*-]*)=(\("@method" "@path" "@query"\);created=(\d{1,12});keyid="([^"\\]+)";alg="ed25519";tag="([^"\\]+)")$/;
/** The question's two headers, or null when they are not a read signed for this model. */
export const askedIn = (source: string, input: string | null, sig: string | null): Asked | null => {
  const [, label, params, created, keyid, tag] = INPUT.exec(input ?? "") ?? [], [, of, bytes] = /^([a-z][a-z0-9_.*-]*)=:([A-Za-z0-9+/=]+):$/.exec(sig ?? "") ?? [];
  if (!params || !bytes || label !== of || tag !== tagOf(source)) return null;
  try { return { actor: decodeURIComponent(keyid!), created: Number(created), params, signature: Buffer.from(bytes, "base64") }; } catch { return null; }
};
/** The form a door asks for, in RFC 9421's own header. */
export const acceptSignature = (source: string): string => `sig=${COVERS};created;keyid;alg="ed25519";tag="${tagOf(source)}"`;

/** What to read: some kinds or all, now or at a time. */
export interface What extends Time { readonly kinds?: readonly string[] }
/** The path and headers of a signed read, for whatever sends it. */
export const signRead = Effect.fn("kernel/sign-read")(function* ({ actor, key }: Signer, source: string, { kinds = [], ...time }: What = {}) {
  const query = new URLSearchParams([...kinds.map((k): [string, string] => ["kind", k]), ...Object.entries(time)]).toString(), search = query && `?${query}`;
  const params = `${COVERS};created=${Math.floor((yield* Clock.currentTimeMillis) / 1000)};keyid="${encodeURIComponent(actor)}";alg="ed25519";tag="${tagOf(source)}"`;
  const signed = signature(null, readBase("/look", search, params), key).toString("base64");
  return { path: `/look${search}`, headers: { "signature-input": `sig=${params}`, signature: `sig=:${signed}:` } };
});
