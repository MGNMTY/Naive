// What a person's device sends a hosted box: signed acts, and reads that name who asks. It holds the person's private key,
// so it runs where they are and never on the platform. The box checks everything here again.
import { randomBytes, randomUUID, sign } from "node:crypto";
import { Schema } from "effect";
import { type Envelope, signedBytes } from "../../../../kernel/src/ports/timeline.ts";
import { keyIdOf } from "../../core/signing.ts";
import { type Part, partDigest, payloadDigest } from "../../platform/graph/payload-parts.ts";
import { signApiCall } from "../api/client.ts";
import { ActsStatement, Assertion } from "./approval.ts";
import type { Region } from "./boxes.ts";

/** The payload as it is sent: each event's change as text with its own salt. The box encrypts the parts before it keeps them. */
export const Plain = Schema.Struct({ parts: Schema.Array(Schema.Struct({ salt: Schema.String, text: Schema.String })) });

export interface Signer { readonly person: string; readonly publicKey: string; readonly privateKeyPem: string }
/** One change: the record, its sequence as it was read (0 for a record that is not there), and the fields set and removed. */
export interface Asked { readonly node: string; readonly seen: number; readonly set: Readonly<Record<string, unknown>>; readonly removed?: readonly string[]; readonly event?: string }

/** A box's id, made on the person's device: the region they picked and a random part that names nobody. */
export const newBoxId = (region: Region): string => `${region}-${randomBytes(10).toString("hex")}`;
export const newPersonId = (): string => `p-${randomBytes(6).toString("hex")}`;

/** An act a person signs. Sent again as it is, it is the same act and is answered the same. */
export const signedAct = (box: string, by: Signer, asked: readonly [Asked, ...Asked[]], at: string): Envelope => {
  const event = (a: Asked) => ({ node: a.node, kind: a.node.slice(0, a.node.indexOf("/")), event: a.event ?? "amend", seen: a.seen, override: null });
  const parts: readonly Part[] = asked.map((a) => ({ salt: randomBytes(16).toString("hex"), text: JSON.stringify({ set: a.set, removed: a.removed ?? [] }) }));
  const [first, ...rest] = asked;
  const act: Envelope = {
    id: `act-${randomUUID()}`, source: box, events: [event(first), ...rest.map(event)], time: at, entryclass: "act", actor: by.person,
    accepts: null, payloadDigest: payloadDigest(parts.map(partDigest)), payload: JSON.stringify({ parts } satisfies typeof Plain.Type), traceparent: null, signature: "",
  };
  return { ...act, signature: sign(null, Buffer.from(signedBytes(act)), by.privateKeyPem).toString("base64") };
};

/** What a person's passkey answered when it approved this device's key: the passkey's public half, and what the page showed. */
export const Approved = Schema.Struct({ passkey: Schema.NonEmptyString, statement: ActsStatement, assertion: Assertion });
export type Approved = typeof Approved.Type;

const holderOf = (by: Signer) => ({ kind: "person", id: by.person });
const active = (by: Signer, vouchedBy: string, at: string) => ({ status: "active", activated: { by: vouchedBy, person: by.person, at } });
/** The two changes that bring in the key a device just made. The passkey that approved it is what vouches for it. */
const deviceKey = (by: Signer, { passkey, statement, assertion }: Approved, at: string): readonly [Asked, Asked] => {
  const id = keyIdOf(by.publicKey), node = `signing-key/${id}`;
  return [
    { node, seen: 0, event: "propose", set: { id, holder: holderOf(by), alg: "ed25519", public_key: by.publicKey, label: statement.device, status: "proposed", proposed_at: at, expires: statement.until, approval: { from: statement.from, ...assertion } } },
    { node, seen: 0, event: "activate", set: active(by, keyIdOf(passkey), at) },
  ];
};
/** The first keys of a box: the passkey of whoever founds it, and the device's key it approved. */
const firstKeys = (by: Signer, approved: Approved, at: string): readonly Asked[] => {
  const id = keyIdOf(approved.passkey), node = `signing-key/${id}`;
  return [
    { node, seen: 0, event: "propose", set: { id, holder: holderOf(by), alg: "webauthn", public_key: approved.passkey, label: "passkey", status: "proposed", proposed_at: at } },
    { node, seen: 0, event: "activate", set: active(by, "bootstrap", at) },
    ...deviceKey(by, approved, at),
  ];
};
/** The act that founds a person's own space. It says nothing about them yet: each fact is an act of its own. */
export const foundSpace = (box: string, by: Signer, approved: Approved, at: string): Envelope => signedAct(box, by, [
  { node: `workspace-founder/${by.person}`, seen: 0, set: { id: by.person, handle: by.person, created: at.slice(0, 10) } },
  ...firstKeys(by, approved, at),
], at);
/** The act that founds an organization's box, with its first founder. */
export const foundBusiness = (box: string, by: Signer, approved: Approved, about: { readonly name: string; readonly country: string; readonly founder: string }, at: string): Envelope => signedAct(box, by, [
  { node: `venture/${box}`, seen: 0, set: {
    id: box, name: about.name, parent: null, phase: "discovery", owner: "self", status: "active", location: { country: about.country }, opened: at.slice(0, 10),
    layers: { purpose: false, knowledge: false, operations: false, evidence: false },
  } },
  { node: `founder/${by.person}`, seen: 0, set: { id: by.person, name: about.founder, role: "founder", joined: at.slice(0, 10) } },
  ...firstKeys(by, approved, at),
], at);
/** The act that brings this device's key into a box that is there already. The key signs it, and the approval lets it in. */
export const openBox = (box: string, by: Signer, approved: Approved, at: string): Envelope => signedAct(box, by, deviceKey(by, approved, at), at);
/** The act that ends keys of this person in a box, for signing out. The key that signs goes last, so it still counts. */
export const endKeys = (box: string, by: Signer, keys: readonly { readonly id: string; readonly seen: number }[], why: string, at: string): Envelope | null => {
  const own = keyIdOf(by.publicKey), [first, ...rest] = [...keys].sort((a, b) => Number(a.id === own) - Number(b.id === own))
    .map(({ id, seen }): Asked => ({ node: `signing-key/${id}`, seen, event: "revoke", set: { status: "revoked", revoked: { by: own, person: by.person, at, why } } }));
  return first === undefined ? null : signedAct(box, by, [first, ...rest], at);
};

/** The headers of a read: a statement, signed by whoever asks, that names this box and this path and holds for five minutes. */
export const readHeaders = (box: string, path: string, by: Signer, at: string): Readonly<Record<string, string>> => ({
  "x-naive-signature": signApiCall({ business: box, route: path, action: "read", holder: { kind: "person", id: by.person }, at }, by.privateKeyPem, by.publicKey).headers["x-naive-signature"] ?? "",
});
