// What a person's passkey approves, and the check that it did (WebAuthn level 3, EE-342). A passkey approves three things: a
// key made on a device, which then signs the person's acts for some hours; one assistant, which may then read what they may
// read; and that another passkey of the same person is added or removed. Each is a statement, and the passkey signs the
// statement's hash as its challenge, so an approval is good for the words the page showed and for nothing else.
//
// The page, the Worker, the command line and every box use this one check. A box checks again with the passkey's public
// half that it holds itself, and takes nobody's word for it. Pure.
import { createHash, createPublicKey, type KeyObject, verify } from "node:crypto";
import { Schema } from "effect";
import { canonical } from "../../core/signing.ts";

/** How long a device may act after one touch (B12, 5.5: about 12 hours), and an assistant may read after one. */
export const ACT_HOURS = 12;
export const READ_DAYS = 30;
/** How far a statement's start may lie ahead of the clock that judges it. */
const AHEAD_MS = 5 * 60_000;

/** Where a passkey may be used: the one page it is asked on, and the domain it belongs to. */
export interface Site { readonly origin: string; readonly passkeyDomain: string }

/** A device may act as this person: its public key, what the device is called, and from when until when. */
export const ActsStatement = Schema.Struct({ v: Schema.Literal(1), approves: Schema.Literal("acts"), key: Schema.NonEmptyString, device: Schema.NonEmptyString, from: Schema.String, until: Schema.String });
export type ActsStatement = typeof ActsStatement.Type;
/** An assistant may read as this person: its id at the platform, its own name for itself, and the key its tokens are signed with. */
export const ReadingStatement = Schema.Struct({ v: Schema.Literal(1), approves: Schema.Literal("reading"), client: Schema.NonEmptyString, assistant: Schema.String, key: Schema.NonEmptyString, from: Schema.String, until: Schema.String });
export type ReadingStatement = typeof ReadingStatement.Type;
/** Another passkey of this person counts from now on, or no longer does: its public half, and since when. It has no end, because a
 *  box that could not be reached hears of it later. It cannot be used for a removed passkey again: no key comes back. */
export const PasskeyStatement = Schema.Struct({ v: Schema.Literal(1), approves: Schema.Literal("passkey"), does: Schema.Literals(["adds", "removes"]), passkey: Schema.NonEmptyString, from: Schema.String });
export type PasskeyStatement = typeof PasskeyStatement.Type;
export type Statement = ActsStatement | ReadingStatement | PasskeyStatement;

/** What an authenticator gives back, each part in base64url as a browser gives it. */
export const Assertion = Schema.Struct({ client_data: Schema.NonEmptyString, authenticator_data: Schema.NonEmptyString, signature: Schema.NonEmptyString });
export type Assertion = typeof Assertion.Type;

const HOUR = 3_600_000;
export const actsStatement = (key: string, device: string, now: number): ActsStatement =>
  ({ v: 1, approves: "acts", key, device, from: new Date(now).toISOString(), until: new Date(now + ACT_HOURS * HOUR).toISOString() });
export const readingStatement = (client: string, assistant: string, key: string, now: number): ReadingStatement =>
  ({ v: 1, approves: "reading", client, assistant, key, from: new Date(now).toISOString(), until: new Date(now + READ_DAYS * 24 * HOUR).toISOString() });

export const passkeyStatement = (does: PasskeyStatement["does"], passkey: string, now: number): PasskeyStatement =>
  ({ v: 1, approves: "passkey", does, passkey, from: new Date(now).toISOString() });

/** The challenge a passkey signs for a statement, in base64url. */
export const challengeOf = (statement: Statement): string => createHash("sha256").update(canonical(statement)).digest("base64url");

const parsed = (text: string): Readonly<Record<string, unknown>> => {
  try { const value: unknown = JSON.parse(text); return value !== null && typeof value === "object" ? { ...value } : {}; } catch { return {}; }
};
/** Whether the signature is the passkey's. P-256, Ed25519 and RSA are what passkeys are made with, and nothing else is taken. */
const signs = (key: KeyObject, bytes: Buffer, signature: Buffer): boolean => {
  if (key.asymmetricKeyType === "ed25519") return verify(null, bytes, key, signature);
  if (key.asymmetricKeyType === "rsa" || (key.asymmetricKeyType === "ec" && key.asymmetricKeyDetails?.namedCurve === "prime256v1")) return verify("sha256", bytes, key, signature);
  return false;
};

/** Why this passkey did not approve this statement on this site, or null when it did. When it did says nothing about the time. */
export const notApproved = (site: Site, passkey: string, statement: Statement, { client_data, authenticator_data, signature }: Assertion): string | null => {
  const client = Buffer.from(client_data, "base64url"), said = parsed(client.toString("utf8")), data = Buffer.from(authenticator_data, "base64url");
  if (said["type"] !== "webauthn.get") return "it is not a passkey's answer";
  if (said["challenge"] !== challengeOf(statement)) return "the passkey approved something else";
  if (said["origin"] !== site.origin || said["crossOrigin"] === true) return "the passkey was used on another page";
  if (data.length < 37 || !data.subarray(0, 32).equals(createHash("sha256").update(site.passkeyDomain).digest())) return "the passkey belongs to another domain";
  const flags = data[32] ?? 0;
  if ((flags & 1) === 0 || (flags & 4) === 0) return "the passkey did not check that its person was there";
  try {
    const bytes = Buffer.concat([data, createHash("sha256").update(client).digest()]);
    return signs(createPublicKey({ key: Buffer.from(passkey, "base64"), format: "der", type: "spki" }), bytes, Buffer.from(signature, "base64url")) ? null : "it is not this passkey's signature";
  } catch { return "it is not this passkey's signature"; }
};

/** Why a statement does not hold now, or null when it does. `hours` is the longest it may run. */
export const notNowApproved = (statement: ActsStatement | ReadingStatement, now: number): string | null => {
  const from = Date.parse(statement.from), until = Date.parse(statement.until), most = statement.approves === "acts" ? ACT_HOURS * HOUR : READ_DAYS * 24 * HOUR;
  if (!(until - from <= most) || !(from <= now + AHEAD_MS)) return "the approval runs longer than one touch allows";
  return until <= now ? "the approval ran out; use your passkey again" : null;
};
