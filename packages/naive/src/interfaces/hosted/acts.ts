// What a person's device sends a hosted box: signed acts, and reads that name who asks. It holds the person's private key,
// so it runs where they are and never on the platform. The box checks everything here again.
import { randomBytes, randomUUID, sign } from "node:crypto";
import { Schema } from "effect";
import { type Envelope, signedBytes } from "../../../../kernel/src/ports/timeline.ts";
import { keyIdOf } from "../../core/signing.ts";
import { type Part, partDigest, payloadDigest } from "../../platform/graph/payload-parts.ts";
import { signApiCall } from "../api/client.ts";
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

/** The two changes that bring a person's own first key into a box they found: proposed, then activated by itself. */
const firstKey = (by: Signer, at: string): readonly [Asked, Asked] => {
  const id = keyIdOf(by.publicKey), node = `signing-key/${id}`;
  return [
    { node, seen: 0, event: "propose", set: { id, holder: { kind: "person", id: by.person }, alg: "ed25519", public_key: by.publicKey, status: "proposed", proposed_at: at } },
    { node, seen: 0, event: "activate", set: { status: "active", activated: { by: "bootstrap", person: by.person, at } } },
  ];
};
/** The act that founds a person's own space, with who they are. */
export const foundSpace = (box: string, by: Signer, about: { readonly handle: string; readonly name: string; readonly country: string; readonly time_zone: string }, at: string): Envelope => signedAct(box, by, [
  { node: `workspace-founder/${by.person}`, seen: 0, set: { id: by.person, handle: about.handle, created: at.slice(0, 10) } },
  { node: `founder-private/${by.person}`, seen: 0, set: { private: true, id: by.person, name: about.name, country: about.country, time_zone: about.time_zone } },
  ...firstKey(by, at),
], at);
/** The act that founds an organization's box, with its first founder. */
export const foundBusiness = (box: string, by: Signer, about: { readonly name: string; readonly country: string; readonly founder: string }, at: string): Envelope => signedAct(box, by, [
  { node: `venture/${box}`, seen: 0, set: {
    id: box, name: about.name, parent: null, phase: "discovery", owner: "self", status: "active", location: { country: about.country }, opened: at.slice(0, 10),
    layers: { purpose: false, knowledge: false, operations: false, evidence: false },
  } },
  { node: `founder/${by.person}`, seen: 0, set: { id: by.person, name: about.founder, role: "founder", joined: at.slice(0, 10) } },
  ...firstKey(by, at),
], at);

/** The headers of a read: a statement, signed by whoever asks, that names this box and this path and holds for five minutes. */
export const readHeaders = (box: string, path: string, by: Signer, at: string): Readonly<Record<string, string>> => ({
  "x-naive-signature": signApiCall({ business: box, route: path, action: "read", holder: { kind: "person", id: by.person }, at }, by.privateKeyPem, by.publicKey).headers["x-naive-signature"] ?? "",
});
