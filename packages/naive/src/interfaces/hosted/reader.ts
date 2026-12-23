// Who may read a box. A read names who asks, by a statement their key signed for this box and this path in the last five
// minutes, and is refused for anyone who is not in it. Everyone in a box is a founder today, and a founder sees all of it;
// who sees whose records once a business has employees is the first day's rule (engine/access/may-see.ts), which is not on
// main and not built into this.
import { Refused } from "../../core/effect/errors.ts";
import { judgeSigned } from "../../core/identity.ts";
import { parseSigned } from "../../core/signing.ts";
import { nowMs } from "../../platform/clock.ts";
import type { World } from "./world.ts";

const refuse = (rule: string, message: string) => new Refused({ rule, message });
const decoded = (header: string): unknown => { try { return JSON.parse(Buffer.from(header, "base64").toString("utf8")); } catch { return null; } };

/** Why this reader gets nothing, or null when they may read. */
export const readRefusal = (box: string, world: World, path: string, header: string | null): Refused | null => {
  if (header === null) return refuse("unnamed", "a read names who asks: sign it with a key this business holds");
  const raw = decoded(header), signed = parseSigned(raw);
  if (signed.ok === false) return refuse("identity-malformed", signed.why);
  const { holder } = signed.signed.act;
  const judged = judgeSigned({ business: box, keys: world.keys, people: world.people, roots: world.people }, raw, { route: path, action: "read", input: null, holder }, nowMs());
  if (judged.ok === false) return judged.rule === "identity-unknown-key" ? refuse("not-in-this-business", `${holder.id} is not in this business`) : refuse(judged.rule, judged.why);
  return holder.kind === "person" && world.people.includes(holder.id) ? null : refuse("not-in-this-business", `${holder.id} is not in this business`);
};
