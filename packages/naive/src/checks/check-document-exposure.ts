// What a document written for someone outside the business gathers, and whether what it gathers is about a party.
//   node packages/naive/src/checks/check-document-exposure.ts [--json] [--all]
//   node packages/naive/src/checks/check-document-exposure.ts --fix    drop the baseline's lines that no longer gather, never add one
//
// A section reads every record of its type unless it states a `where` (../engine/document-selection.ts). A document
// written for one customer would show every customer's records, so a section of an outside document that reads a
// record type about a party is tied to the document's subject, or states that everyone may see it and why. A render
// refuses a document that does neither. This check holds the catalog to the same rule, over every kind at once:
//
//   - who is outside: an audience whose clearance in packages/naive/src/functions/audiences.json is not `internal`.
//     packages/naive/src/engine/visibility.ts says a `partner` clearance is "an outside party cleared for partner",
//     so the file decides and no list of names is kept here. The board is cleared `internal` and is not outside;
//   - what gathers: a section whose `from` holds a `*`, that is not tied to the subject and not stated as open to
//     everyone with a reason. A path with no `*` is one record per business;
//   - what is about a party: read from the refs of packages/naive/src/records/data-model.json, never from a name.
//     `party` is the master record of every organization or person the business deals with, and `people` holds the
//     business's own people. A record type is about a party when it is one of those two, when one of its refs points
//     at one (a relationship record: account, customer, investor, supplier, partner, contract), or when one of its refs
//     points at a relationship record (an opportunity points at a customer, a raise at an investor).
//
// It fails when a section of an outside document gathers a record type that is about a party and is not in the
// baseline below, which may only shrink (EE-409), when a line of the baseline no longer gathers, and when a section's
// `where`, `everyone` or `because` breaks a rule of its own (`findingsFor`): a field with no column, a subject that is
// no party, an empty list, no reason. The baseline excuses a line here and never at a render: a document in it is
// still refused for a reader outside.
//
// What it does not check. A record type two refs away from a party through a type that is not a relationship record
// is not counted, so the measure is a floor. A field that names a party in prose is invisible to it. Whether a
// gathered record type that is not about a party should still be picked (only the approved articles) is the filter's
// second use and no exposure of a party, so it is counted in the total and never failed.

import { join } from "node:path";
import { Effect } from "effect";
import { readJson, VentureFs } from "../core/effect/fs.ts";
import { runMain } from "../core/effect/run.ts";
import { AUDIENCES, catalog, type Kind } from "../engine/documents.ts";
import { aboutParty, findingsFor, isBound, isOpen, outsideOf, PARTY_ROOTS, recordModel, type AudienceClearance, type Finding, type TypeRefs } from "../engine/document-selection.ts";
import { recordPaths, recordTypesOf, sourceOf, type RecordPaths } from "../engine/document-sources.ts";
import { readDataModel } from "../records/index.ts";

export { aboutParty, outsideOf, PARTY_ROOTS, type AudienceClearance, type TypeRefs };

/**
 * Today's sections of outside documents that gather a record type about a party, as `document#section type`. It may
 * only shrink (EE-409): bind the section to the document's subject, or state that everyone may read it, and run this
 * check with --fix. The one left cannot be tied to its reader, because an opportunity has no field that names the
 * partner who referred it, so the partner program is refused for a partner until a person decides what it shows.
 */
export const BASELINE: readonly string[] = [
  "partner-program#referrals opportunity",
];

/** One gathering section of an outside document, per record type it gathers. */
export type Exposure = {
  readonly document: string;
  readonly section: string;
  /** The outside audiences the document kind is written for. */
  readonly audiences: readonly string[];
  readonly from: string;
  readonly type: string;
  /** The ref that makes the record type about a party (`customer -> customer`), or null when no ref does. */
  readonly about: string | null;
};

const byString = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** Every gathering section of every kind written for someone outside, per record type it gathers. Pure. */
export function exposuresOf(
  kinds: readonly Kind[],
  types: readonly RecordPaths[],
  outside: readonly string[],
  about: (type: string) => string | null,
): readonly Exposure[] {
  return kinds.flatMap((k) => {
    const audiences = k.audience.filter((a) => outside.includes(a));
    if (audiences.length === 0) return [];
    return k.sections.flatMap((s, at) => {
      const src = sourceOf(s, k.id);
      if (src === null || src.passage || !src.gathers || isBound(s) || isOpen(s)) return [];
      const section = typeof s.id === "string" ? s.id : `section ${at + 1}`;
      return recordTypesOf(src.from, types).map((type): Exposure => ({ document: k.id, section, audiences, from: src.from, type, about: about(type) }));
    });
  });
}

/** The baseline's name for one exposure. Pure. */
export const keyOf = (e: Pick<Exposure, "document" | "section" | "type">): string => `${e.document}#${e.section} ${e.type}`;

/** What breaks the baseline: an exposure about a party it does not hold, and a line of it that no longer exists. Pure. */
export function over(exposures: readonly Exposure[], baseline: readonly string[] = BASELINE): readonly string[] {
  const now = exposures.filter((e) => e.about !== null).map(keyOf).sort(byString);
  const added = now.filter((k) => !baseline.includes(k)).map((k) =>
    `${k} is new: a document for someone outside the business gathers every record of a type that is about a party. Bind the section to the document's subject, or do not gather it.`);
  const gone = baseline.filter((k) => !now.includes(k)).map((k) =>
    `${k} is in the baseline and no longer gathers a record about a party: remove its line, because the baseline may only shrink`);
  return [...added, ...gone];
}

/** The findings the baseline does not speak for: every rule but the one it counts. Pure. */
export const broken = (findings: readonly Finding[]): readonly string[] =>
  findings.filter((f) => f.rule !== "unbound-outside-section").map((f) => `${f.document}#${f.section} breaks ${f.rule}: ${f.why}`);

/** This file's text with the baseline's lines that no longer gather taken out. It adds none. Pure. */
export const lowered = (source: string, exposures: readonly Exposure[], baseline: readonly string[] = BASELINE): string => {
  const now = new Set(exposures.filter((e) => e.about !== null).map(keyOf));
  return baseline.filter((k) => !now.has(k)).reduce((text, k) => text.replace(`  ${JSON.stringify(k)},\n`, ""), source);
};

/** The whole report, as this check reads the repository. */
export const checkDocumentExposure = Effect.fn("checkDocumentExposure")(function* () {
  const repo = new URL("../../../..", import.meta.url).pathname;
  const audiences = ((yield* readJson(join(repo, AUDIENCES))) as { readonly audiences: readonly AudienceClearance[] }).audiences;
  const model = yield* Effect.sync(() => readDataModel());
  const kinds = yield* Effect.sync(() => catalog().kinds);
  const outside = outsideOf(audiences);
  const about = aboutParty(model.records as readonly TypeRefs[]);
  const exposures = exposuresOf(kinds, recordPaths(model.records), outside, about);
  const findings = yield* Effect.sync(() => findingsFor(kinds, recordModel(), outside, about));
  const aboutAParty = exposures.filter((e) => e.about !== null);
  return {
    outside,
    documents: kinds.filter((k) => k.audience.some((a) => outside.includes(a))).length,
    exposures,
    aboutAParty,
    over: [...over(exposures), ...broken(findings)],
  };
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  runMain(checkDocumentExposure().pipe(Effect.tap((out) => argv.includes("--fix") ? Effect.gen(function* () {
    const fs = yield* VentureFs, file = new URL(import.meta.url).pathname;
    yield* fs.writeText(file, lowered(yield* fs.readText(file), out.exposures));
    console.log("the baseline holds only what still gathers; run the check again");
  }) : Effect.void), Effect.map((out) => {
    if (argv.includes("--json")) console.log(JSON.stringify(out, null, 2));
    else {
      console.log(`outside the business: ${out.outside.join(", ")}`);
      console.log(`${out.documents} document kinds are written for someone outside; ${out.exposures.length} of their sections gather every record of a type`);
      for (const e of argv.includes("--all") ? out.exposures : out.aboutAParty)
        console.log(`${e.about === null ? "  " : "ABOUT A PARTY"} ${e.document}#${e.section} [${e.audiences.join(", ")}] gathers every ${e.type} (${e.from})${e.about === null ? "" : `, about a party by ${e.about}`}`);
      console.log(`${out.aboutAParty.length} gather a record type that is about a party, at the baseline of ${BASELINE.length}, which may only shrink`);
    }
    if (argv.includes("--fix")) return;
    for (const o of out.over) console.log(`FAIL ${o}`);
    if (out.over.length > 0) process.exitCode = 1;
  })));
}
