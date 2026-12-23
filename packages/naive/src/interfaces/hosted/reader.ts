// Who may read a box. A read names who asks in one of two ways, and is refused for anyone who is not in the box:
//
// - by a statement their device's key signed, for this box and this path in the last five minutes;
// - for an assistant, by what a passkey of the box approved: this assistant, until a day, with the platform's own token
//   beside it, which is minutes old. An assistant reads and never writes, because it holds no key of the person's.
//
// Everyone in a box is a founder today, and a founder sees all of it; who sees whose records once a business has employees is
// the first day's rule (engine/access/may-see.ts), which is not on main and not built into this.
import { createPublicKey, verify } from "node:crypto";
import { Option, Schema } from "effect";
import { Refused } from "../../core/effect/errors.ts";
import { judgeSigned } from "../../core/identity.ts";
import { parseSigned } from "../../core/signing.ts";
import { nowMs } from "../../platform/clock.ts";
import { Assertion, notApproved, notNowApproved, ReadingStatement, type Site } from "./approval.ts";
import { countsNow } from "./authority.ts";
import type { World } from "./world.ts";

/** The two headers a read may name who asks in. Each is JSON in base64. */
export const SIGNED = "x-naive-signature", LET_IN = "x-naive-assistant";

const refuse = (rule: string, message: string) => new Refused({ rule, message });
const decoded = (header: string): unknown => { try { return JSON.parse(Buffer.from(header, "base64").toString("utf8")); } catch { return null; } };

/** What an assistant's read carries: what the person approved, their passkey's answer, and the assistant's token as it came. */
export const LetIn = Schema.Struct({ statement: ReadingStatement, assertion: Assertion, token: Schema.String });
export type LetIn = typeof LetIn.Type;
const readLetIn = Schema.decodeUnknownOption(LetIn);
const readClaims = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Struct({ iss: Schema.String, azp: Schema.String, exp: Schema.Number })));

/** Whether the token is the platform's own, for this assistant, and still good. */
const tokenHolds = (site: Site, { statement, token }: LetIn): boolean => {
  const [head = "", body = "", signature = ""] = token.split("."), claims = Option.getOrNull(readClaims(Buffer.from(body, "base64url").toString("utf8")));
  try {
    const key = createPublicKey({ key: Buffer.from(statement.key, "base64"), format: "der", type: "spki" });
    return key.asymmetricKeyType === "ed25519" && verify(null, Buffer.from(`${head}.${body}`), key, Buffer.from(signature, "base64url"))
      && claims !== null && claims.azp === statement.client && `${claims.iss}/`.startsWith(`${site.origin}/`) && claims.exp * 1000 > nowMs();
  } catch { return false; }
};
const assistantRefusal = (box: string, site: Site, world: World, header: string): Refused | null => {
  const shown = Option.getOrNull(readLetIn(decoded(header)));
  if (shown === null) return refuse("identity-malformed", "an assistant shows what its person approved");
  const passkeys = world.keys.filter((k) => k.alg === "webauthn" && k.status === "active" && world.people.includes(k.holder.id));
  if (!passkeys.some((k) => notApproved(site, k.public_key, shown.statement, shown.assertion) === null)) return refuse("not-in-this-business", `nobody in ${box} let this assistant in`);
  const over = notNowApproved(shown.statement, nowMs());
  if (over !== null) return refuse("identity-expired", over);
  return tokenHolds(site, shown) ? null : refuse("identity-bad-signature", "this is not the assistant that was let in");
};

/** Why this reader gets nothing, or null when they may read. */
export const readRefusal = (box: string, site: Site, world: World, path: string, headers: Headers): Refused | null => {
  const header = headers.get(SIGNED), letIn = headers.get(LET_IN);
  if (header === null) return letIn === null ? refuse("unnamed", "a read names who asks: sign it with a key this business holds") : assistantRefusal(box, site, world, letIn);
  const raw = decoded(header), signed = parseSigned(raw);
  if (signed.ok === false) return refuse("identity-malformed", signed.why);
  const { holder } = signed.signed.act;
  const judged = judgeSigned({ business: box, keys: world.keys, people: world.people, roots: world.people }, raw, { route: path, action: "read", input: null, holder }, nowMs());
  if (judged.ok === false) return judged.rule === "identity-unknown-key" ? refuse("not-in-this-business", `${holder.id} is not in this business`) : refuse(judged.rule, judged.why);
  // The statement's own time is the device's word. The clock here is what ends a key.
  if (!countsNow(judged.key, world.keys)) return refuse("identity-expired", `${judged.key.id} ran out, or its passkey was removed; use your passkey again`);
  return holder.kind === "person" && world.people.includes(holder.id) ? null : refuse("not-in-this-business", `${holder.id} is not in this business`);
};
