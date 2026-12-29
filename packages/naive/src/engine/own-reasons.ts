// The reasons on a decision that are the person's own (EE-031, EE-269). An approval keeps an agent's reasons on the
// record beside the person's. A reason says who gave it (given_by) only since 2026-12-28; the provenance log says it
// for every one. Code that shows or judges a reason as the person's reads the decision through ownReasons, never off
// the record. Who gave each claim is the pure reasonGivers (reasons.ts); this file reads the versions it judges from.

import { Effect, Option } from "effect";
import { readBlobEffect } from "../core/blobs.ts";
import { ParseError } from "../core/effect/errors.ts";
import { readJson } from "../core/effect/fs.ts";
import type { Entry } from "../core/provenance.ts";
import { ventureFile } from "../core/venture-paths.ts";
import type { DecisionRecord, People } from "../records/types/records.d.ts";
import { draftFile } from "./gate-drafts.ts";
import { reasonGivers } from "./reasons.ts";

/** The activities whose person wrote what the line's version says. A baseline or a move takes the words as they stood. */
const WROTE = new Set(["write", "create", "accept"]);

/** The claims a version of a decision holds, from the bytes a provenance line names, or null when they are gone. */
const claimsAt = Effect.fnUntraced(function* (dir: string, sha256: string) {
  const bytes = yield* Effect.option(readBlobEffect(dir, sha256));
  if (Option.isNone(bytes)) return null;
  const rec = yield* Effect.orElseSucceed(Effect.try({ try: () => JSON.parse(bytes.value.toString("utf8")) as Partial<DecisionRecord>, catch: (cause) => new ParseError({ path: sha256, cause }) }), () => null);
  return rec && (rec.reasons ?? []).map((r) => r.claim);
});

/** A decision with only the reasons the person who decided it gave as their own, on the record and frozen into its approval, as the business's provenance lines tell it. */
export const ownReasons = Effect.fnUntraced(function* (dir: string, file: string, d: Partial<DecisionRecord>, entries: readonly Entry[]) {
  const by = d.provenance?.approved_by;
  if (!by || !(d.reasons?.length || d.provenance?.reasons?.length)) return d;
  const lines = entries.filter((l) => l.entity === file || l.entity.startsWith(draftFile(file)));
  const givers = reasonGivers(yield* Effect.forEach(lines, (l) => Effect.map(claimsAt(dir, l.sha256), (claims) => ({ by: WROTE.has(l.activity) ? l.agent : undefined, claims, given: l.reasons_given }))));
  const people = yield* Effect.orElseSucceed(readJson(ventureFile(dir, "people/people.json")), (): unknown => null) as Effect.Effect<Partial<People> | null>;
  const them = people?.people?.find((p) => p.id === by || p.name === by);
  // A person's line may name no one (a write at the keyboard): it is a person's all the same.
  const names = ["", by, ...(them ? [them.id, them.name] : [])];
  const theirs = <R extends { claim: string }>(reasons: R[] | undefined): R[] | undefined => reasons?.filter((r) => names.some((n) => givers.get(r.claim)?.has(n)));
  return { ...d, reasons: theirs(d.reasons), provenance: { ...d.provenance, reasons: theirs(d.provenance?.reasons) } } as Partial<DecisionRecord>;
});
