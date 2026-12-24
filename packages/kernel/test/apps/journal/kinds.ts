// NTS's kinds: a journal entry, the grant that lets a model read some of a person's entries, and the reading it
// proposes under that grant. They are TypeScript because the machine runs only here (EE-512). The rules are NTS's own,
// from NTS_core/nts/person.py and journal.py.
import { Schema } from "effect";
import { guard, none, producer, type AnyKind, type Audience, type EventSpec, type FieldPath, type GuardCtx, type KindId, type NodeId, type NodeKind, type Product } from "../../../src/index.ts";

const Words = Schema.Struct({ words: Schema.NonEmptyString }), Nothing = Schema.Struct({});
const Given = Schema.Struct({ to: Schema.String, entries: Schema.Array(Schema.NonEmptyString) });
/** What a model read in an entry: an element of the table, how strongly, and the words that show it. */
const Read = Schema.Struct({ owner: Schema.String, entry: Schema.String, grant: Schema.String, element: Schema.NonEmptyString, amplitude: Schema.Number, quote: Schema.NonEmptyString });
type Words = typeof Words.Type; type Nothing = typeof Nothing.Type; type Given = typeof Given.Type; type Read = typeof Read.Type;

const parses = <P,>(schema: Schema.Codec<P>): EventSpec<P>["parse"] => {
  const decode = Schema.decodeUnknownResult(schema, { onExcessProperty: "error" });
  return (raw) => { const got = decode(raw); return got._tag === "Success" ? { ok: true, value: got.success } : { ok: false, why: got.failure.message }; };
};
const starts = <P,>(why: string, schema: Schema.Codec<P>, sets: readonly string[]): EventSpec<P> =>
  ({ class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", sets, why, parse: parses(schema) });
/** Only the person it belongs to. `{owner}` is filled from the node when the door refuses. */
const theirs = <P,>(does: string, schema: Schema.Codec<P>, sets: readonly string[] = []): EventSpec<P> =>
  ({ class: "act", by: { who: "party", field: "owner" as FieldPath }, agent: "refuse", refuse_rule: "wrong-party", sets, why: `only {owner} ${does}`, parse: parses(schema) });

/** The person it belongs to keeps it: nobody else touches what it says or relates anything to it. */
const keepers = "owner" as FieldPath;
/** All of it is about the person it belongs to, a reading that quotes them too, so erasing them takes it all. */
const about = { person: keepers };
/** A journal is read by the person it belongs to. */
const THEIRS: Audience = { who: "party", field: keepers }, visibility = { node: THEIRS, history: THEIRS };
/** An entry is read by a model too, for as long as a grant of its owner's covers it. */
const LENT: Audience = { who: "any", of: [THEIRS, { who: "granted", by: "grant" as KindId, over: "entries[]" as FieldPath, to: "to" as FieldPath }] };

interface Entry { readonly owner?: string; readonly parts?: readonly string[] }
export const entry: NodeKind<"absent" | "open" | "closed", Entry, { start: Words; write: Words; close: Nothing }> = {
  id: "entry" as KindId, source: "events", effects: none("no-outside-world"), keepers, about, visibility: { node: LENT, history: THEIRS },
  states: { absent: { stage: "absent" }, open: { stage: "open" }, closed: { stage: "done", absorbing: true } },
  initial: { s: "absent", data: {} },
  events: {
    start: starts("a person writes their own journal", Words, ["owner", "parts", "words"]),
    write: theirs("writes in this entry", Words, ["parts", "words"]),
    close: theirs("closes this entry", Nothing),
  },
  moves: [{ from: "absent", on: "start", to: "open" }, { from: "open", on: "write", to: "same" }, { from: "open", on: "close", to: "closed" }],
  reduce: (data, e, _, { by }) => (e.kind === "start" ? { owner: by.id, parts: [e.payload.words] } : e.kind === "write" ? { ...data, parts: [...data.parts ?? [], e.payload.words] } : data),
};

interface Grant { readonly owner?: string; readonly to?: string; readonly entries?: readonly string[] }
export const grant: NodeKind<"absent" | "live" | "revoked", Grant, { give: Given; revoke: Nothing }> = {
  id: "grant" as KindId, source: "events", effects: none("no-outside-world"), keepers, about, visibility,
  states: { absent: { stage: "absent" }, live: { stage: "open" }, revoked: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: {} },
  events: { give: starts("a person lets the model read their own entries", Given, ["owner", "to", "entries"]), revoke: theirs("takes this grant back", Nothing) },
  moves: [{ from: "absent", on: "give", to: "live", when: ["own-entries"] }, { from: "live", on: "revoke", to: "revoked" }],
  guards: {
    "own-entries": guard({ kinds: ["entry"] }, (c) => {
      const mine = c.nodes("entry").filter((n) => (n.own.data as Entry).owner === c.actor.id).map((n): string => n.id);
      const other = (c.payload as Given).entries.find((e) => !mine.includes(e));
      return other === undefined ? null : `${other} is not an entry of ${c.actor.id}`;
    }),
  },
  reduce: (data, e, _, { by }) => (e.kind === "give" ? { owner: by.id, to: e.payload.to, entries: e.payload.entries } : data),
  produces: producer(["on"], ({ data }) => (data.entries ?? []).map((e) => ({ kind: "on", on: e as NodeId, at: "entries[]" as FieldPath }))),
};

type Reading = Partial<Read>;
type Reads = "absent" | "proposed" | "confirmed" | "declined" | "kept" | "removed";
/** One spelling for a quote and the entry it is in: NTS compares without case or line breaks. */
const plain = (s: string): string => s.normalize("NFC").split(/\s+/).join(" ").toLowerCase();
const at = <K extends "grant" | "entry">(c: GuardCtx<Reads, Reading, never, K>, kind: K, id: string) => c.nodes(kind).find((n) => n.id === id);
export const reading: NodeKind<Reads, Reading, { propose: Read; confirm: Nothing; decline: Nothing; keep: Nothing; remove: Nothing }> = {
  id: "reading" as KindId, source: "events", effects: none("no-outside-world"), keepers, about, visibility,
  states: {
    absent: { stage: "absent" }, proposed: { stage: "proposed" }, confirmed: { stage: "done" }, declined: { stage: "gone", absorbing: true },
    kept: { stage: "done", absorbing: true }, removed: { stage: "gone", absorbing: true },
  },
  initial: { s: "absent", data: {} },
  events: {
    propose: { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, sets: ["owner", "entry", "grant", "element", "amplitude", "quote"], why: "a model proposes what it reads", parse: parses(Read) },
    confirm: theirs("says whether a reading of their journal is so", Nothing), decline: theirs("says whether a reading of their journal is so", Nothing),
    keep: theirs("keeps what was read under a grant", Nothing), remove: theirs("removes what was read under a grant", Nothing),
  },
  moves: [
    { from: "absent", on: "propose", to: "proposed", when: ["granted", "quoted", "strength"] },
    { from: "proposed", on: "confirm", to: "confirmed", when: ["still-granted"] }, { from: "proposed", on: "decline", to: "declined" },
    { from: "confirmed", on: "keep", to: "kept" }, { from: "confirmed", on: "remove", to: "removed" },
  ],
  guards: {
    // The sender names the grant and the owner. What the grant covers and whose it is are read off the model.
    granted: guard({ kinds: ["grant"] }, (c) => {
      const p = c.payload as Read, by = at(c, "grant", p.grant), said = by?.own.data as Grant | undefined;
      return by?.own.s === "live" && said?.owner === p.owner && said.entries?.includes(p.entry) ? null : `no live grant of ${p.owner}'s covers ${p.entry}`;
    }),
    quoted: guard({ kinds: ["entry"] }, (c) => { const p = c.payload as Read, words = (at(c, "entry", p.entry)?.own.data as Entry | undefined)?.parts ?? []; return plain(words.join("\n\n")).includes(plain(p.quote)) ? null : "the quote is not in the entry"; }),
    strength: guard({}, (c) => { const { amplitude: a } = c.payload as Read; return a >= 0 && a <= 1 ? null : "an amplitude is between 0 and 1"; }),
    "still-granted": guard({ edges: ["derives"] }, (c) => (c.depends("derives").some((d) => d.stage === "gone") ? "its grant was revoked" : null)),
  },
  reduce: (data, e) => (e.kind === "propose" ? e.payload : data),
  // A reading its owner kept is stated in their own name, and one that is over rests on nothing, so neither is reached.
  produces: producer(["derives"], ({ s, data }) => [
    ...(data.entry ? [{ kind: "derives" as const, on: data.entry as NodeId, at: "entry" as FieldPath }] : []),
    ...(data.grant && (s === "proposed" || s === "confirmed") ? [{ kind: "derives" as const, on: data.grant as NodeId, at: "grant" as FieldPath }] : []),
  ]),
};
export const NTS: Product = { product: "nts", words: [], kinds: [entry, grant, reading] as unknown as readonly AnyKind[] };
