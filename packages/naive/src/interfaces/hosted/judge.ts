// What the door decides about one act: it is judged whole against the box as it stands, and lands whole or not at all. This
// is the smallest judgment that lets a person found a box and keep it, and the kernel's door replaces it (README.md).
import { createHash } from "node:crypto";
import { Effect, Option, Schema } from "effect";
import type { Envelope, Outcome } from "../../../../kernel/src/ports/timeline.ts";
import { Refused } from "../../core/effect/errors.ts";
import type { IdentityFacts } from "../../core/identity.ts";
import { ACT_VERSION, ALG, canonical, keyIdOf, type SignedAct } from "../../core/signing.ts";
import { eventBetween, REGISTERED, signingKey, signingKeyAdmission, statusOf } from "../../engine/kinds/signing-key.ts";
import { nowMs } from "../../platform/clock.ts";
import { parseNodeId } from "../../platform/graph/machine.ts";
import { type Change, contentOf, openParts, type Part, partDigest } from "../../platform/graph/payload-parts.ts";
import type { SigningKey } from "../../records/types/signing-key.record.ts";
import { type Json, Validator } from "../../records/validate.ts";
import { Plain } from "./acts.ts";
import { notApproved, notNowApproved, type PasskeyStatement, type Site } from "./approval.ts";
import { keysAuthority, signerOf, Unsigned } from "./authority.ts";
import { type BoxKind, BUSINESS_KEY, type HostedType, personKey } from "./boxes.ts";
import type { World } from "./world.ts";

type Value = Readonly<Record<string, unknown>>;
/** An act that may land, with each part under the key of whom it is about. */
export interface Judgment {
  readonly parts: readonly (Part & { readonly key: string })[];
  readonly outcome: Outcome;
  readonly tableVersions: readonly string[];
  readonly vocabulary: string;
  /** The keys this act is the first to need. No other act may have one made, so a key that does not answer is never replaced. */
  readonly makes: readonly string[];
  readonly kind: BoxKind;
  /** The passkey that let in the device's key this act brings, and the first one its line of passkeys goes back to when the act
   *  founds a box. Null for an act that brings no device's key. */
  readonly passkey: { readonly id: string; readonly first: string } | null;
}

const refuse = (rule: string, message: string) => new Refused({ rule, message });
const readPlain = Schema.decodeUnknownOption(Schema.fromJsonString(Plain));
const readChange = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Struct({ set: Schema.Record(Schema.String, Schema.Unknown), removed: Schema.Array(Schema.String) })));
const sha = (text: string): string => createHash("sha256").update(text).digest("hex");

/** The changes a payload holds, when it is the one that was signed and has one for each event. */
const changesOf = (e: Envelope): { readonly parts: readonly Part[]; readonly changes: readonly Change[] } | null => {
  const parts = Option.getOrNull(readPlain(e.payload))?.parts;
  if (parts?.length !== e.events.length || openParts(e.payloadDigest, parts.map(partDigest), parts.map(() => null))._tag !== "Opened") return null;
  const changes = parts.flatMap((p) => Option.toArray(readChange(p.text)));
  return changes.length === parts.length ? { parts, changes } : null;
};

/** Why this passkey did not approve this device's key as its record says, or null when it did and still does. */
const notLetIn = (site: Site, passkey: SigningKey, { public_key, label, expires, approval }: SigningKey): string | null => {
  if (approval === undefined || expires === undefined || label === undefined) return "a device's key is let in by a touch of your passkey";
  const { from, ...assertion } = approval, statement = { v: 1, approves: "acts", key: public_key, device: label, from, until: expires } as const;
  return notApproved(site, passkey.public_key, statement, assertion) ?? notNowApproved(statement, nowMs());
};

/** Why this passkey did not say that another one is added, or removed, or null when it did. */
const notChanged = (site: Site, by: SigningKey, does: PasskeyStatement["does"], passkey: string, approval: SigningKey["approval"]): string | null => {
  if (approval === undefined) return "it takes a touch of your passkey";
  const { from, ...assertion } = approval;
  return notApproved(site, by.public_key, { v: 1, approves: "passkey", does, passkey, from }, assertion);
};

/** The door's judgment over these kinds of box, for the one site where their people's passkeys are used. */
export const judgeOver = (kinds: readonly BoxKind[], site: Site) => {
  const validator = new Validator(new Map(kinds.flatMap((k) => k.types.map((t) => [t.type.schema, t.schema] as const))));
  const vocabulary = new Map(kinds.map((k) => [k, sha(canonical(k.types.map((t) => [t.type.id, t.schema])))]));
  const failures = ({ type, schema }: HostedType, value: Value): readonly string[] =>
    validator.validate(JSON.parse(JSON.stringify(value)) as Json, schema, type.schema).map((f) => `${f.path}: ${f.message}`);

  /** What one event of a signing key does, by the kind's own table. */
  const keyEvent = (id: string, event: string, before: Value | null, after: Value, identity: IdentityFacts, signed: SignedAct): readonly string[] | Refused => {
    const from = before === null ? "absent" as const : statusOf(before["status"]), to = statusOf(after["status"]);
    const admission = signingKeyAdmission(before, after, { kind: "person", id: signed.act.holder.id, verified: true }, { identity, signed });
    if (admission.then !== "pass") return refuse(admission.rule, admission.why);
    if (from === null || to === null || eventBetween(from, to) !== event) return refuse("no-event", `${event} is not what this change does to signing key ${id}`);
    return signingKey.moves.find((m) => m.on === event && [m.from].flat().includes(from))?.when ?? [];
  };

  return Effect.fnUntraced(function* (box: string, world: World, e: Envelope) {
    if (e.source !== box) return yield* refuse("another-box", `this act was signed for ${e.source}, not for ${box}`);
    if (e.entryclass !== "act" || e.accepts !== null || e.files !== undefined || e.events.some((x) => x.override !== null)) return yield* refuse("authority", "this door takes a person's own acts, and neither drafts, observations, files nor overrides");
    const founding = world.kind === null, touches = (node: string) => e.events.some((x) => x.node === node);
    // An act founds a box when it brings in the box's own record, whoever signs it as the first person there, and their key.
    const kind = world.kind ?? kinds.find((k) => touches(`${k.root.type.id}/${k.root.id(box, e.actor)}`) && touches(`${k.member.id}/${e.actor}`) && e.events.some((x) => x.kind === "signing-key"));
    if (kind === undefined) return yield* refuse("no-such-business", `there is no business ${box}`);
    const opened = changesOf(e);
    if (opened === null) return yield* new Unsigned({ actor: e.actor, why: "the payload is not the one that was signed" });

    // The keys this act brings in, as it says they will be. One is a key only when its record would be.
    const keyType = kind.types.find((t) => t.type.id === "signing-key")!, brought = new Map<string, SigningKey>();
    for (const [i, x] of e.events.entries()) if (x.kind === "signing-key" && x.seen === 0 && !world.keys.some((k) => x.node === `signing-key/${k.id}`)) {
      const value = contentOf([{ set: brought.get(x.node) ?? {}, removed: [] }, opened.changes[i] ?? null]);
      if (failures(keyType, value).length === 0) brought.set(x.node, value as unknown as SigningKey); else brought.delete(x.node);
    }
    const entering = [...brought.values()], theirs = (k: SigningKey) => k.alg === "webauthn" && k.holder.kind === "person" && k.holder.id === e.actor && k.status === "active" && keyIdOf(k.public_key) === k.id;
    const passkeys = entering.filter((k) => k.alg === "webauthn"), alone = refuse("step-up", "adding or removing a passkey, or letting in a device, takes a touch of your passkey for that alone, and nothing else changes with it");

    /** Who signed comes before anything is said of what the box holds. The key is one the box has, or one the act brings in that a
     *  passkey of the same person approved: one the box has, the first passkey when the act founds the box, or one that such a
     *  passkey let in just before, in this act. Each link is checked here, by the passkey's own answer. */
    const own = signerOf(e, entering), first = founding ? passkeys.find((k) => k.activated?.by === "bootstrap" && theirs(k)) : undefined;
    // Somebody with no passkey here is told no more than that nobody here signed it, whatever they bring.
    if (own === null || (!founding && !world.keys.some(theirs))) {
      yield* keysAuthority(founding ? [] : world.keys).proves(e);
      if (!world.people.includes(e.actor)) return yield* refuse("not-in-this-business", `${e.actor} is not in this business`);
    }
    const trusted = new Map((founding ? [first].filter((k) => k !== undefined) : world.keys.filter(theirs)).map((k) => [k.id, k]));
    for (const k of passkeys) if (k !== first) {
      if (k.approval === undefined || !theirs(k)) return yield* alone;
      const by = trusted.get(k.activated?.by ?? ""), no = by === undefined ? "the passkey that is said to have let another one in is none of yours here" : notChanged(site, by, "adds", k.public_key, k.approval);
      if (no !== null) return yield* refuse("approval", no);
      trusted.set(k.id, k);
    }
    const voucher = own === null ? null : trusted.get(own.activated?.by ?? "") ?? null;
    if (own !== null) {
      const no = voucher === null ? "the passkey that is said to have let this device in is none of yours here" : notLetIn(site, voucher, own);
      if (no !== null) return yield* refuse("approval", no);
    }
    const signer = own ?? signerOf(e, world.keys)!;
    // A device's key brings in no other device. What comes in, comes in alone, but for the records of a founding.
    if (entering.some((k) => k.alg !== "webauthn" && k.id !== signer.id) || (founding ? own === null || first === undefined : entering.length > 0 && e.events.length !== 2 * entering.length)) return yield* alone;

    /** What each record this act touches holds after the events so far. */
    const now = new Map<string, Value>();
    const events: { hosted: HostedType; id: string; node: string; event: string; before: Value | null; after: Value }[] = [];
    for (const [i, { node, kind: of, event }] of e.events.entries()) {
      const at = parseNodeId(node), hosted = kind.types.find((t) => t.type.id === at?.kind);
      if (at === null || at.part !== null || of !== at.kind || hosted === undefined) return yield* refuse("not-held-here", `${node} is no record this ${kind.kind} keeps`);
      const before = now.get(node) ?? (yield* world.record(hosted.type, at.key)), after = contentOf([{ set: before ?? {}, removed: [] }, opened.changes[i] ?? null]);
      now.set(node, after);
      events.push({ hosted, id: at.key, node, event, before, after });
    }

    const signed: SignedAct = { act: { v: ACT_VERSION, business: box, route: e.events[0].node, action: "write", input: null, holder: { kind: "person", id: e.actor }, at: e.time, nonce: e.id }, key: signer.id, alg: ALG, sig: e.signature };
    const keys = new Map(world.keys.map((k) => [k.id, k])), held: string[][] = [], makes = new Set<string>(founding ? [BUSINESS_KEY] : []);
    for (const { hosted, id, node, event, before, after } of events) {
      const rootId = kind.root.id(box, e.actor), own = hosted.type.id === kind.root.type.id || (kind.kind === "space" && hosted.about(id) !== null);
      if (after["id"] !== id || (own && id !== rootId)) return yield* refuse("id", own ? `${node} is not this ${kind.kind}'s own record, ${rootId}` : `${node} says its id is ${String(after["id"])}`);
      // The phase has gates of its own (engine/lifecycle.ts), and this door asks none of them.
      if (before !== null && before["phase"] !== after["phase"]) return yield* refuse("phase", "a business's phase does not change through this door yet");
      const wrong = failures(hosted, after);
      if (wrong.length > 0) return yield* refuse("schema", `${node}: ${wrong.join("; ")}`);
      const not = hosted.wrong?.(after) ?? null;
      if (not !== null) return yield* refuse("not-a-fact", not);
      if (hosted.type.id === "signing-key") {
        const key = after as unknown as SigningKey;
        // What vouches for a key is a passkey: the one that let it in, and for one that goes the one that said so.
        let vouches = event === "activate" ? (key.id === first?.id ? first.id : key.activated?.by ?? signer.id) : signer.id;
        if (event === "revoke") {
          if (key.holder.id !== e.actor) return yield* refuse("step-up", "ending another person's key takes a touch of their passkey");
          if (key.alg === "webauthn") {
            const approval = key.revoked?.approval, by = keys.get(key.revoked?.by ?? "");
            if (approval === undefined || e.events.some((x) => x.kind !== "signing-key")) return yield* alone;
            const no = by === undefined || !theirs(by) ? "the passkey that is said to have removed another one is none of yours here" : notChanged(site, by, "removes", key.public_key, approval);
            if (no !== null) return yield* refuse("approval", no);
            // Whoever has no passkey left could never come back in.
            if (![...keys.values()].some((k) => k.id !== id && theirs(k))) return yield* refuse("keep-last", "this is your only passkey, so it stays: add another one first");
            vouches = by!.id;
          }
        }
        const guards = keyEvent(id, event, before, after, { business: box, keys: [...keys.values()], people: [...world.people, e.actor], roots: founding ? [e.actor] : world.people },
          { ...signed, key: vouches });
        if (guards instanceof Refused) return yield* guards;
        held.push([...guards]);
        keys.set(id, after as unknown as SigningKey);
      } else {
        if (event !== "amend") return yield* refuse("no-event", `${hosted.type.id} has no event ${event}`);
        held.push([]);
      }
      const person = hosted.about(id);
      if (person !== null && hosted.introduces && before === null) makes.add(personKey(person));
    }

    return {
      parts: opened.parts.map((p, i) => { const person = events[i]!.hosted.about(events[i]!.id); return { salt: p.salt, text: p.text, key: person === null ? BUSINESS_KEY : personKey(person) }; }),
      outcome: { _tag: "moved", events: held.map((guardsHeld) => ({ guardsHeld, overridden: [], timers: [] })) },
      // Only the signing key has a table of its own here; a record without one changes by `amend` alone.
      tableVersions: events.map((x) => REGISTERED.find((k) => k.id === x.hosted.type.id)?.machine ?? ""),
      vocabulary: vocabulary.get(kind) ?? "", makes: [...makes], kind, passkey: voucher === null ? null : { id: voucher.id, first: first?.id ?? voucher.id },
    } satisfies Judgment;
  });
};
export type Judge = ReturnType<typeof judgeOver>;
