// What the door decides about one act: it is judged whole against the box as it stands, and lands whole or not at all. This
// is the smallest judgment that lets a person found a box and keep it, and the kernel's door replaces it (README.md).
import { createHash } from "node:crypto";
import { Effect, Option, Schema } from "effect";
import type { Envelope, Outcome } from "../../../../kernel/src/ports/timeline.ts";
import { Refused } from "../../core/effect/errors.ts";
import type { IdentityFacts } from "../../core/identity.ts";
import { ACT_VERSION, ALG, canonical, type SignedAct } from "../../core/signing.ts";
import { eventBetween, REGISTERED, signingKey, signingKeyAdmission, statusOf } from "../../engine/kinds/signing-key.ts";
import { parseNodeId } from "../../platform/graph/machine.ts";
import { type Change, contentOf, openParts, type Part, partDigest } from "../../platform/graph/payload-parts.ts";
import type { SigningKey } from "../../records/types/signing-key.record.ts";
import { type Json, Validator } from "../../records/validate.ts";
import { Plain } from "./acts.ts";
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

/** The door's judgment over these kinds of box. */
export const judgeOver = (kinds: readonly BoxKind[]) => {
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

    /** Who signed comes before anything is said of what the box holds. A founding act proves itself with the key it brings in. */
    const provenBy = Effect.fnUntraced(function* (keys: readonly SigningKey[]) {
      yield* keysAuthority(keys).proves(e);
      if (!founding && !world.people.includes(e.actor)) return yield* refuse("not-in-this-business", `${e.actor} is not in this business`);
      return signerOf(e, keys)!;
    });
    const known = founding ? null : yield* provenBy(world.keys);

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

    const signer = known ?? (yield* provenBy(events.filter((x) => x.hosted.type.id === "signing-key" && failures(x.hosted, x.after).length === 0).map((x) => x.after as unknown as SigningKey).toReversed()));
    const signed: SignedAct = { act: { v: ACT_VERSION, business: box, route: e.events[0].node, action: "write", input: null, holder: { kind: "person", id: e.actor }, at: e.time, nonce: e.id }, key: signer.id, alg: ALG, sig: e.signature };
    const keys = new Map(world.keys.map((k) => [k.id, k])), held: string[][] = [], makes = new Set<string>(founding ? [BUSINESS_KEY] : []);
    for (const { hosted, id, node, event, before, after } of events) {
      const rootId = kind.root.id(box, e.actor), own = hosted.type.id === kind.root.type.id || (kind.kind === "space" && hosted.about(id) !== null);
      if (after["id"] !== id || (own && id !== rootId)) return yield* refuse("id", own ? `${node} is not this ${kind.kind}'s own record, ${rootId}` : `${node} says its id is ${String(after["id"])}`);
      // The phase has gates of its own (engine/lifecycle.ts), and this door asks none of them.
      if (before !== null && before["phase"] !== after["phase"]) return yield* refuse("phase", "a business's phase does not change through this door yet");
      const wrong = failures(hosted, after);
      if (wrong.length > 0) return yield* refuse("schema", `${node}: ${wrong.join("; ")}`);
      if (hosted.type.id === "signing-key") {
        const guards = keyEvent(id, event, before, after, { business: box, keys: [...keys.values()], people: [...world.people, e.actor], roots: founding ? [e.actor] : world.people }, signed);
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
      vocabulary: vocabulary.get(kind) ?? "", makes: [...makes],
    } satisfies Judgment;
  });
};
export type Judge = ReturnType<typeof judgeOver>;
