// When Naive approves a passage of a document by itself (EE-542, EE-643): the passage only repeats records that
// somebody who signs for the business approved, and the business left the limit on.
//
//   repeatsOnly(passage, records, approved)   null when the passage only repeats approved records, else why not. Pure
//   approvalsIn(lines, signers)               which version of which record was approved, from the timeline. Pure
//   approveAlone(dir, passage)                Naive's answer for one waiting passage of a business, through its machine
//
// Code decides, never a model. A passage says which pieces it is made of: fixed words from its definition, and fields
// of records. The text is put together again from the records as they stand and must come out the same, so a passage
// with one word of its own goes to a person, and so does one built from a record nobody approved at that exact hash.
//
// Approved means written or accepted by a person who signs for the business (`signers` in ./decisions.ts). A yes to one
// statement of a record (`confirm`) is not a yes to the record. A business that names nobody takes any person's.
//
// The limit is `passages-that-only-repeat` under `limits` in the business's naive.config.json (./kinds/limit.ts), which
// only a person changes. It is in force until they turn it off. Settings that cannot be read let nothing through.
//
// Approving is not publishing: a publish still asks a person (./kinds/publication.ts).
//
// Not built. Nothing calls approveAlone, because the door admits no component write and no document says which pieces
// its passages are made of. Whoever stores the approval has to read the limit and the records under the same lock as
// the write, or a limit turned off in between is passed over (PassageLimitLimitReadBefore.cfg).

import { createHash } from "node:crypto";
import { Effect } from "effect";
import { describe, type Actor, type Effective, type StepCtx } from "../../../statechart/src/machine.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { valuesAt } from "../core/field-path.ts";
import { entriesEffect, type Entry } from "../core/provenance.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { signers } from "./decisions.ts";
import { component, type BuiltFrom, type ComponentData } from "./kinds/component.ts";
import { limit, limitAt, limitNode, type LimitId } from "./kinds/limit.ts";
import { configFor } from "./naive-config.ts";

/** The one limit there is. */
export const LIMIT: LimitId = "passages-that-only-repeat";

/** One piece of a passage: fixed words from its definition, or the values of one field of one record. */
export type Piece = { readonly words: string } | { readonly record: string; readonly field: string };
/** A filled passage: what it is made of, the text a reader sees, and what its machine holds. */
export interface Passage {
  readonly pieces: readonly Piece[];
  readonly text: string;
  readonly data: Pick<ComponentData, "built_from" | "only_a_person" | "taken_back">;
}
/** A record as it stands: the hash of its bytes and what they say. */
export interface Standing { readonly sha256: string; readonly body: unknown }

/** What Naive answers, and under which limit and on which records it answered. */
export type Answer =
  | { readonly then: "approved"; readonly by: "naive"; readonly limit: string; readonly on: readonly BuiltFrom[]; readonly data: ComponentData }
  | { readonly then: "ask-a-person"; readonly why: string };

const version = (record: string, sha256: string): string => `${record}@${sha256}`;

/** The versions of records a person who signs for the business wrote or accepted. */
export function approvalsIn(lines: readonly Entry[], signs: ReadonlySet<string>): ReadonlySet<string> {
  const yes = lines.filter((l) => ["write", "create", "accept"].includes(l.activity) && l.agent?.kind === "person"
    && (signs.size === 0 || signs.has(l.agent.id ?? "")));
  return new Set(yes.map((l) => version(l.entity, l.sha256)));
}

const printed = (v: unknown): string | null => (typeof v === "string" && v.trim() !== "" ? v : typeof v === "number" || typeof v === "boolean" ? String(v) : null);

/** Why a passage does more than repeat approved records, or null when it only repeats them. */
export function repeatsOnly(passage: Passage, records: ReadonlyMap<string, Standing>, approved: ReadonlySet<string>): string | null {
  const from = passage.data.built_from;
  if (!from.length) return "it was made from no record";
  for (const { record, sha256 } of from) {
    if (records.get(record)?.sha256 !== sha256) return `${record} is not as it was when the passage was made`;
    if (!approved.has(version(record, sha256))) return `nobody who signs for the business approved ${record} as it stands`;
  }
  if (!passage.pieces.some((p) => "record" in p)) return "it shows no record";
  let text = "";
  for (const piece of passage.pieces) {
    if ("words" in piece) { text += piece.words; continue; }
    if (!from.some((b) => b.record === piece.record)) return `it shows ${piece.record}, which it was not made from`;
    const values = valuesAt(records.get(piece.record)?.body, piece.field).map(printed);
    if (!values.length || values.includes(null)) return `${piece.field} of ${piece.record} holds nothing that can be printed as it is`;
    text += values.join(", ");
  }
  return text === passage.text ? null : "it says something the records do not";
}

const kind = describe(component);
const DOOR: Actor = { kind: "system", id: "door" };

/** The limit as the passage's machine reads it, from the business's settings as they stand. */
const cited = (dir: string) => Effect.map(Effect.option(Effect.try({ try: () => configFor(dir), catch: () => "the settings cannot be read" })), (read): Effective => {
  const own = limitAt(LIMIT, read._tag === "Some" ? read.value : null);
  return { id: limitNode(LIMIT), own, stage: limit.states[own.s].stage, causes: [], standing: "sound", level: null, capped_by: [] };
});

const recordAt = Effect.fnUntraced(function* (dir: string, record: string) {
  const text = yield* (yield* VentureFs).readText(ventureFile(dir, record));
  const body = yield* Effect.try({ try: (): unknown => JSON.parse(text), catch: () => "it does not parse" });
  return { sha256: createHash("sha256").update(text).digest("hex"), body } satisfies Standing;
});

/** Naive's answer for one waiting passage: approved under the limit, or a person is asked and why. */
export const approveAlone = Effect.fn("passages.approveAlone")(function* (dir: string, passage: Passage) {
  const records = new Map<string, Standing>();
  for (const { record } of passage.data.built_from) {
    const read = yield* Effect.option(recordAt(dir, record));
    if (read._tag === "Some") records.set(record, read.value);
  }
  const why = repeatsOnly(passage, records, approvalsIn(yield* entriesEffect(dir), signers(dir)));
  if (why !== null) return { then: "ask-a-person", why } satisfies Answer;
  const reads = yield* cited(dir);
  const ctx: StepCtx = { actor: DOOR, at: "" as StepCtx["at"], override: null, party: () => false, admitted: false, depends: (edge) => (edge === "naive:cites" ? [reads] : []) };
  const out = kind.stepRaw({ s: "waiting", data: { ...component.initial.data, ...passage.data }, causes: [] }, "approve-within-limit", {}, ctx);
  if (!out.moved) return { then: "ask-a-person", why: reads.own.s === "off" ? "the business turned this limit off" : out.refused?.why ?? "Naive may not approve it" } satisfies Answer;
  return { then: "approved", by: "naive", limit: LIMIT, on: passage.data.built_from, data: out.to.data as ComponentData } satisfies Answer;
});
