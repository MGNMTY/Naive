// Persistence primitives for box release-pin signed snapshots and the release-pin record (B1, EE-391).
// Lives in core beside timeline-port.ts so platform/graph/upcasters.ts performs no direct writes.

import { Effect } from "effect";
import type { IoError } from "./effect/errors.ts";
import { VentureFs } from "./effect/fs.ts";
import { ventureFile } from "./venture-paths.ts";

export const SNAPSHOTS_FILE = ".naive/graph/snapshots.jsonl";
export const RELEASE_PIN_FILE = ".naive/graph/release-pin.json";

/** Reads the raw text of the venture's signed snapshot log, or null when no snapshot has been cut yet. */
export const readSnapshotLog = Effect.fnUntraced(function* (
  dir: string,
): Effect.fn.Return<string | null, IoError, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const path = ventureFile(dir, SNAPSHOTS_FILE);
  if (!(yield* fs.exists(path))) return null;
  return yield* fs.readText(path).pipe(Effect.catchTag("NotFound", () => Effect.succeed("")));
});

/** Appends one canonical JSON line to the venture's signed snapshot log without touching any timeline journal. */
export const appendSnapshotLine = Effect.fnUntraced(function* (
  dir: string,
  line: string,
): Effect.fn.Return<void, IoError, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const path = ventureFile(dir, SNAPSHOTS_FILE);
  const existing = (yield* fs.exists(path))
    ? (yield* fs.readText(path).pipe(Effect.catchTag("NotFound", () => Effect.succeed(""))))
    : "";
  const prefix = existing.length > 0 && !existing.endsWith("\n") ? `${existing}\n` : existing;
  yield* fs.writeText(path, `${prefix}${line}\n`);
});

/** Writes the venture's current release-pin metadata file. */
export const writeReleasePinRecord = Effect.fnUntraced(function* (
  dir: string,
  record: Readonly<Record<string, unknown>>,
): Effect.fn.Return<void, IoError, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  yield* fs.writeText(ventureFile(dir, RELEASE_PIN_FILE), `${JSON.stringify(record, null, 2)}\n`);
});
