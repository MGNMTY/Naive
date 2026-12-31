// The new version of an artifact a person approved waits beside it (EE-543, EE-597). `naive render` and `naive publish
// build` both make an artifact again, and neither puts the result over what a person approved: the output is written
// under a name of its own, and its record is held as a draft that names the record it was made from.
//
//   holdNewVersion(venture, { ... })     holds the new record as a draft, in the place of one that waits already
//   dropWaiting(venture, file, next)     takes away the version that waits, with its output

import { Effect } from "effect";
import { ParseError } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { recordProvenance } from "../core/effect/provenance.ts";
import { ventureFile } from "../core/venture-paths.ts";
import type { Artifact } from "../records/types/records.d.ts";
import type { programWriter } from "../store/record-write.ts";
import { draftBase, draftFile, settle, writeHeld } from "./gate-drafts.ts";

/** The route a person takes a waiting artifact by, with `naive accept`. */
export const artifactRoute = (id: string): string => `interface/artifact/${id}`;

/** A file's text in the business folder, or null when there is none. */
export const storedText = Effect.fnUntraced(function* (venture: string, rel: string) {
  const fs = yield* VentureFs, at = ventureFile(venture, rel);
  return (yield* fs.exists(at)) ? yield* fs.readText(at) : null;
});
export const parsed = (path: string, text: string) => Effect.try({ try: () => JSON.parse(text) as Artifact, catch: (cause) => new ParseError({ path, cause }) });

/**
 * Takes away the version of `file` that waits, when `next` takes its place or what is made says again what was approved:
 * its draft, and the copy only that draft named. Nobody approved either.
 */
export const dropWaiting = Effect.fnUntraced(function* (venture: string, file: string, next: string | null) {
  const draft = draftFile(file), text = yield* storedText(venture, draft);
  if (text === null) return;
  const live = yield* storedText(venture, file);
  const copy = (yield* parsed(draft, text)).output?.path, inForce = live === null ? undefined : (yield* parsed(file, live)).output?.path;
  const fs = yield* VentureFs;
  if (copy !== undefined && copy !== next && copy !== inForce) yield* fs.remove(ventureFile(venture, copy));
  yield* Effect.sync(() => settle(venture, draft));
});

/** Holds `record` as the draft of `file`, whose stored text is `live`, and returns the draft's path. Its output is written already. */
export const holdNewVersion = Effect.fn("holdNewVersion")(function* (venture: string, { file, live, record, from, agent, note }: {
  readonly file: string; readonly live: string | null; readonly record: Artifact; readonly from: readonly string[]; readonly agent: ReturnType<typeof programWriter>; readonly note: string;
}) {
  const draft = draftFile(file), route = artifactRoute(record.id);
  yield* dropWaiting(venture, file, record.output?.path ?? null);
  yield* Effect.sync(() => writeHeld(venture, { draft, file, text: JSON.stringify(record, null, 2) + "\n", route, agent, verdict: { then: "draft", rule: "approved-document", source: file } }));
  yield* recordProvenance(venture, { entity: draft, route, activity: "draft", agent, derived_from: [...from, draftBase(file, live)], note });
  return draft;
});
